const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'speedy-malls-admin-secret';

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query('SELECT * FROM admin_users WHERE username = $1 AND is_active = true', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];
    const validPassword = await bcrypt.compare(password, admin.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await pool.query('UPDATE admin_users SET last_login = NOW() WHERE id = $1', [admin.id]);

    // Log operation
    await pool.query(
      `INSERT INTO operation_logs (admin_id, action, entity_type, ip_address)
       VALUES ($1, $2, $3, $4)`,
      [admin.id, 'ADMIN_LOGIN', 'admin_users', req.ip]
    );

    const token = jwt.sign({ adminId: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '1d' });

    res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard stats
router.get('/dashboard', authenticateAdmin, async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM orders) as total_orders,
        (SELECT COUNT(*) FROM orders WHERE order_status = 'pending') as pending_orders,
        (SELECT COUNT(*) FROM products) as total_products,
        (SELECT COUNT(*) FROM articles) as total_articles,
        (SELECT COUNT(*) FROM contact_messages WHERE status = 'unread') as unread_messages,
        (SELECT COALESCE(SUM(final_amount), 0) FROM orders WHERE payment_status = 'paid') as total_revenue
    `);

    res.json(stats.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      `SELECT id, username, email, region, currency, language, user_level, telegram, whatsapp, is_active, created_at, last_login
       FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user
router.put('/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const { user_level, discount_rate, is_active } = req.body;

    const oldData = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);

    const result = await pool.query(
      'UPDATE users SET user_level = $1, discount_rate = $2, is_active = $3 WHERE id = $4 RETURNING *',
      [user_level, discount_rate, is_active, req.params.id]
    );

    // Log operation
    await pool.query(
      `INSERT INTO operation_logs (admin_id, action, entity_type, entity_id, old_values, new_values)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.adminId, 'UPDATE_USER', 'users', req.params.id, JSON.stringify(oldData.rows[0]), JSON.stringify(result.rows[0])]
    );

    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders
router.get('/orders', authenticateAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = `SELECT o.*, u.username, u.email FROM orders o LEFT JOIN users u ON o.user_id = u.id`;
    const params = [];

    if (status) {
      query += ` WHERE o.order_status = $1`;
      params.push(status);
    }

    query += ` ORDER BY o.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all products (admin)
router.get('/products', authenticateAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name_zh as category_name,
             json_agg(json_build_object('region', pp.region, 'price', pp.price, 'currency', pp.currency)) as prices
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_prices pp ON p.id = pp.product_id
      GROUP BY p.id, c.name_zh
      ORDER BY p.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create product
router.post('/products', authenticateAdmin, async (req, res) => {
  try {
    const { name_zh, name_en, name_zh_hant, slug, category_id, brand, origin, tar_content, 
            description_zh, description_en, image_url, prices } = req.body;

    const productResult = await pool.query(`
      INSERT INTO products (name_zh, name_en, name_zh_hant, slug, category_id, brand, origin, tar_content, description_zh, description_en, image_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *
    `, [name_zh, name_en, name_zh_hant, slug, category_id, brand, origin, tar_content, description_zh, description_en, image_url]);

    const productId = productResult.rows[0].id;

    // Insert prices for each region
    for (const price of prices) {
      await pool.query(
        `INSERT INTO product_prices (product_id, region, currency, price, vip_price, svip_price)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [productId, price.region, price.currency, price.price, price.vip_price, price.svip_price]
      );
    }

    // Log operation
    await pool.query(
      `INSERT INTO operation_logs (admin_id, action, entity_type, entity_id, new_values)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.adminId, 'CREATE_PRODUCT', 'products', productId, JSON.stringify(productResult.rows[0])]
    );

    res.json({ success: true, product: productResult.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product
router.put('/products/:id', authenticateAdmin, async (req, res) => {
  try {
    const { name_zh, name_en, name_zh_hant, category_id, brand, origin, tar_content,
            description_zh, description_en, image_url, is_active, prices } = req.body;

    const oldData = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);

    const result = await pool.query(`
      UPDATE products SET
        name_zh = $1, name_en = $2, name_zh_hant = $3, category_id = $4,
        brand = $5, origin = $6, tar_content = $7,
        description_zh = $8, description_en = $9, image_url = $10, is_active = $11
      WHERE id = $12 RETURNING *
    `, [name_zh, name_en, name_zh_hant, category_id, brand, origin, tar_content,
        description_zh, description_en, image_url, is_active, req.params.id]);

    // Update prices
    if (prices) {
      for (const price of prices) {
        await pool.query(`
          INSERT INTO product_prices (product_id, region, currency, price, vip_price, svip_price)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (product_id, region) DO UPDATE SET
            currency = EXCLUDED.currency,
            price = EXCLUDED.price,
            vip_price = EXCLUDED.vip_price,
            svip_price = EXCLUDED.svip_price
        `, [req.params.id, price.region, price.currency, price.price, price.vip_price, price.svip_price]);
      }
    }

    // Log operation
    await pool.query(
      `INSERT INTO operation_logs (admin_id, action, entity_type, entity_id, old_values, new_values)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.adminId, 'UPDATE_PRODUCT', 'products', req.params.id, JSON.stringify(oldData.rows[0]), JSON.stringify(result.rows[0])]
    );

    res.json({ success: true, product: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get operation logs
router.get('/logs', authenticateAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const offset = (page - 1) * limit;

    const result = await pool.query(`
      SELECT l.*, a.username as admin_username
      FROM operation_logs l
      LEFT JOIN admin_users a ON l.admin_id = a.id
      ORDER BY l.created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Middleware
function authenticateAdmin(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.adminId = decoded.adminId;
    req.adminRole = decoded.role;
    next();
  });
}

module.exports = router;
