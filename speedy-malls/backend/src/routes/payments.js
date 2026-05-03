const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// USDT TRC-20 Payment
router.post('/usdt', async (req, res) => {
  try {
    const { order_id, amount, currency } = req.body;

    // Generate unique payment address/ID
    const transactionId = 'USDT_' + Date.now();

    await pool.query(
      `INSERT INTO payments (order_id, payment_method, amount, currency, transaction_id, status, payment_data)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [order_id, 'USDT_TRC20', amount, currency, transactionId, 'pending', 
       JSON.stringify({ network: 'TRC-20', expires_at: new Date(Date.now() + 30*60000) })]
    );

    res.json({
      success: true,
      payment_method: 'USDT_TRC20',
      transaction_id: transactionId,
      amount: amount,
      currency: currency,
      network: 'TRC-20',
      // In production, this would be a real wallet address
      payment_address: process.env.USDT_WALLET_ADDRESS || 'TXxxxxxxxxxxxxxxxx',
      expires_in: 1800 // 30 minutes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PayPal Payment
router.post('/paypal', async (req, res) => {
  try {
    const { order_id, amount, currency } = req.body;

    const transactionId = 'PP_' + Date.now();

    await pool.query(
      `INSERT INTO payments (order_id, payment_method, amount, currency, transaction_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [order_id, 'PayPal', amount, currency, transactionId, 'pending']
    );

    res.json({
      success: true,
      payment_method: 'PayPal',
      transaction_id: transactionId,
      // In production, redirect to PayPal checkout
      redirect_url: `https://www.paypal.com/checkoutnow?amount=${amount}&currency=${currency}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WeChat Pay HK
router.post('/wechatpay', async (req, res) => {
  try {
    const { order_id, amount, currency } = req.body;

    const transactionId = 'WCP_' + Date.now();

    await pool.query(
      `INSERT INTO payments (order_id, payment_method, amount, currency, transaction_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [order_id, 'WeChatPay_HK', amount, currency, transactionId, 'pending']
    );

    res.json({
      success: true,
      payment_method: 'WeChatPay_HK',
      transaction_id: transactionId,
      // In production, generate QR code or deep link
      qr_code_url: '/api/payments/wechatpay/qr/' + transactionId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify payment status
router.get('/status/:transactionId', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM payments WHERE transaction_id = $1',
      [req.params.transactionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
