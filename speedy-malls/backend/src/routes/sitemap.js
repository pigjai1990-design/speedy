const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { SitemapStream, streamToPromise } = require('sitemap');
const { Readable } = require('stream');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Generate XML sitemap
router.get('/xml', async (req, res) => {
  try {
    const baseUrl = process.env.SITE_URL || 'https://speedy-mallss.com';

    const links = [
      { url: '/', changefreq: 'daily', priority: 1.0 },
      { url: '/products', changefreq: 'daily', priority: 0.9 },
      { url: '/articles', changefreq: 'daily', priority: 0.9 },
      { url: '/login', changefreq: 'monthly', priority: 0.5 },
      { url: '/register', changefreq: 'monthly', priority: 0.5 },
      { url: '/contact', changefreq: 'monthly', priority: 0.5 },
    ];

    // Add product pages
    const productsResult = await pool.query(
      'SELECT slug, updated_at FROM products WHERE is_active = true'
    );
    productsResult.rows.forEach(product => {
      links.push({
        url: `/product/${product.slug}`,
        changefreq: 'weekly',
        priority: 0.8,
        lastmod: product.updated_at
      });
    });

    // Add article pages
    const articlesResult = await pool.query(
      'SELECT slug, updated_at FROM articles WHERE is_published = true'
    );
    articlesResult.rows.forEach(article => {
      links.push({
        url: `/article/${article.slug}`,
        changefreq: 'weekly',
        priority: 0.8,
        lastmod: article.updated_at
      });
    });

    // Add category pages
    const categoriesResult = await pool.query(
      'SELECT slug FROM categories WHERE is_active = true'
    );
    categoriesResult.rows.forEach(cat => {
      links.push({
        url: `/category/${cat.slug}`,
        changefreq: 'weekly',
        priority: 0.7
      });
    });

    const stream = new SitemapStream({ hostname: baseUrl });
    const data = await streamToPromise(Readable.from(links).pipe(stream));

    res.header('Content-Type', 'application/xml');
    res.send(data.toString());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Robots.txt
router.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.SITE_URL || 'https://speedy-mallss.com';
  res.header('Content-Type', 'text/plain');
  res.send(`User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Sitemap: ${baseUrl}/api/sitemap/xml
`);
});

module.exports = router;
