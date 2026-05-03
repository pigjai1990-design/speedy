const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Get all products with filters
router.get('/', async (req, res) => {
  try {
    const { region, category, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name_zh as category_name, c.slug as category_slug,
             pp.price, pp.vip_price, pp.svip_price, pp.currency
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_prices pp ON p.id = pp.product_id AND pp.region = $1
      WHERE p.is_active = true
    `;

    const params = [region || 'CN'];
    let paramCount = 1;

    if (category) {
      paramCount++;
      query += ` AND c.slug = $${paramCount}`;
      params.push(category);
    }

    if (search) {
      paramCount++;
      query += ` AND (p.name_zh ILIKE $${paramCount} OR p.name_en ILIKE $${paramCount} OR p.brand ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY p.created_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = true';
    const countResult = await pool.query(countQuery);

    res.json({
      products: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].count)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product
router.get('/:slug', async (req, res) => {
  try {
    const { region } = req.query;

    const result = await pool.query(`
      SELECT p.*, c.name_zh as category_name,
             pp.price, pp.vip_price, pp.svip_price, pp.currency
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_prices pp ON p.id = pp.product_id AND pp.region = $1
      WHERE p.slug = $2 AND p.is_active = true
    `, [region || 'CN', req.params.slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get categories
router.get('/categories/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories WHERE is_active = true ORDER BY sort_order');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
