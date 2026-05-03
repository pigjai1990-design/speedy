const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Submit contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, telegram, whatsapp, subject, message, user_id } = req.body;

    const result = await pool.query(
      `INSERT INTO contact_messages (user_id, name, email, telegram, whatsapp, subject, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [user_id, name, email, telegram, whatsapp, subject, message]
    );

    res.json({ success: true, message: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages (Admin)
router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM contact_messages';
    const params = [];

    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reply to message
router.put('/:id/reply', async (req, res) => {
  try {
    const { reply } = req.body;

    const result = await pool.query(
      `UPDATE contact_messages SET reply = $1, status = 'replied', replied_at = NOW()
       WHERE id = $2 RETURNING *`,
      [reply, req.params.id]
    );

    res.json({ success: true, message: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
