const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Get all articles with filters
router.get('/', async (req, res) => {
  try {
    const { category, tag, page = 1, limit = 10, lang = 'zh' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT id, slug, featured_image, author, is_published, published_at, view_count, created_at,
             CASE WHEN $1 = 'zh' THEN title_zh ELSE title_en END as title,
             CASE WHEN $1 = 'zh' THEN summary_zh ELSE summary_en END as summary,
             CASE WHEN $1 = 'zh-hant' THEN title_zh_hant ELSE title_zh END as title,
             CASE WHEN $1 = 'zh-hant' THEN content_zh_hant ELSE content_zh END as content
      FROM articles
      WHERE is_published = true
    `;

    const params = [lang];
    let paramCount = 1;

    if (category) {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }

    if (tag) {
      paramCount++;
      query += ` AND $${paramCount} = ANY(tags)`;
      params.push(tag);
    }

    query += ` ORDER BY published_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM articles WHERE is_published = true' + 
      (category ? ' AND category = $1' : ''),
      category ? [category] : []
    );

    res.json({
      articles: result.rows,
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

// Get single article
router.get('/:slug', async (req, res) => {
  try {
    const { lang = 'zh' } = req.query;

    const result = await pool.query(`
      SELECT id, slug, category, tags, meta_keywords, meta_description, featured_image, author,
             is_published, published_at, view_count, created_at, updated_at,
             CASE WHEN $1 = 'en' THEN title_en ELSE title_zh END as title,
             CASE WHEN $1 = 'en' THEN content_en ELSE content_zh END as content,
             CASE WHEN $1 = 'zh-hant' THEN title_zh_hant ELSE title_zh END as title,
             CASE WHEN $1 = 'zh-hant' THEN content_zh_hant ELSE content_zh END as content
      FROM articles
      WHERE slug = $2 AND is_published = true
    `, [lang, req.params.slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    // Increment view count
    await pool.query('UPDATE articles SET view_count = view_count + 1 WHERE slug = $1', [req.params.slug]);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get related articles
router.get('/:slug/related', async (req, res) => {
  try {
    const { lang = 'zh' } = req.query;

    const articleResult = await pool.query('SELECT category, tags FROM articles WHERE slug = $1', [req.params.slug]);
    if (articleResult.rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const { category, tags } = articleResult.rows[0];

    const result = await pool.query(`
      SELECT id, slug, featured_image, published_at,
             CASE WHEN $1 = 'en' THEN title_en ELSE title_zh END as title
      FROM articles
      WHERE is_published = true AND slug != $2 AND (category = $3 OR tags && $4)
      ORDER BY published_at DESC LIMIT 5
    `, [lang, req.params.slug, category, tags]);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get article categories
router.get('/categories/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM article_categories ORDER BY sort_order');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Create article
router.post('/', async (req, res) => {
  try {
    const {
      title_zh, title_en, title_zh_hant, slug, summary_zh, summary_en,
      content_zh, content_en, content_zh_hant, featured_image,
      category, tags, meta_keywords, meta_description, author
    } = req.body;

    const result = await pool.query(`
      INSERT INTO articles (title_zh, title_en, title_zh_hant, slug, summary_zh, summary_en,
        content_zh, content_en, content_zh_hant, featured_image, category, tags,
        meta_keywords, meta_description, author, is_published, published_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, true, NOW())
      RETURNING *
    `, [title_zh, title_en, title_zh_hant, slug, summary_zh, summary_en,
        content_zh, content_en, content_zh_hant, featured_image,
        category, tags, meta_keywords, meta_description, author]);

    res.json({ success: true, article: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Slug already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Admin: Update article
router.put('/:id', async (req, res) => {
  try {
    const {
      title_zh, title_en, title_zh_hant, summary_zh, summary_en,
      content_zh, content_en, content_zh_hant, featured_image,
      category, tags, meta_keywords, meta_description, is_published
    } = req.body;

    const result = await pool.query(`
      UPDATE articles SET
        title_zh = $1, title_en = $2, title_zh_hant = $3,
        summary_zh = $4, summary_en = $5,
        content_zh = $6, content_en = $7, content_zh_hant = $8,
        featured_image = $9, category = $10, tags = $11,
        meta_keywords = $12, meta_description = $13,
        is_published = $14, updated_at = NOW()
      WHERE id = $15 RETURNING *
    `, [title_zh, title_en, title_zh_hant, summary_zh, summary_en,
        content_zh, content_en, content_zh_hant, featured_image,
        category, tags, meta_keywords, meta_description, is_published, req.params.id]);

    res.json({ success: true, article: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Delete article
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM articles WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
