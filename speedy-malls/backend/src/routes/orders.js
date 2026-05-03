const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Create order
router.post('/', async (req, res) => {
  try {
    const { user_id, items, region, currency, shipping_address, payment_method } = req.body;

    const orderNumber = 'SM' + Date.now().toString(36).toUpperCase();

    // Calculate totals
    let totalAmount = 0;
    for (const item of items) {
      const priceResult = await pool.query(
        'SELECT price FROM product_prices WHERE product_id = $1 AND region = $2',
        [item.product_id, region]
      );
      const price = priceResult.rows[0]?.price || 0;
      totalAmount += price * item.quantity;
    }

    // Get user discount
    const userResult = await pool.query(
      'SELECT discount_rate FROM users WHERE id = $1',
      [user_id]
    );
    const discountRate = userResult.rows[0]?.discount_rate || 0;
    const discountAmount = totalAmount * discountRate;
    const finalAmount = totalAmount - discountAmount;

    // Create order
    const orderResult = await pool.query(
      `INSERT INTO orders (order_number, user_id, region, currency, total_amount, discount_amount, final_amount, payment_method, shipping_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [orderNumber, user_id, region, currency, totalAmount, discountAmount, finalAmount, payment_method, shipping_address]
    );

    const orderId = orderResult.rows[0].id;

    // Create order items
    for (const item of items) {
      const priceResult = await pool.query(
        'SELECT price FROM product_prices WHERE product_id = $1 AND region = $2',
        [item.product_id, region]
      );
      const unitPrice = priceResult.rows[0]?.price || 0;
      await pool.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderId, item.product_id, item.product_name, item.quantity, unitPrice, unitPrice * item.quantity]
      );
    }

    res.json({ success: true, order: orderResult.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user orders
router.get('/user/:userId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, 
        json_agg(json_build_object(
          'id', oi.id,
          'product_name', oi.product_name,
          'quantity', oi.quantity,
          'unit_price', oi.unit_price
        )) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.params.userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status (Admin)
router.put('/:id/status', async (req, res) => {
  try {
    const { status, tracking_number, tracking_url } = req.body;
    const result = await pool.query(
      `UPDATE orders SET order_status = $1, tracking_number = $2, tracking_url = $3, updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [status, tracking_number, tracking_url, req.params.id]
    );
    res.json({ success: true, order: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
