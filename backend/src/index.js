require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
// postgreSQL client
const { Pool } = require('pg');
const { generateAndSaveArticle, startDailyJob } = require('./services/articleJob');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PG_HOST = process.env.PG_HOST || 'localhost';
const PG_PORT = process.env.PG_PORT || 5432;
const PG_DATABASE = process.env.PG_DATABASE || 'autoblog';
const PG_USER = process.env.PG_USER || 'postgres';
const PG_PASSWORD = process.env.PG_PASSWORD || 'postgres';

// connection to DB
const pool = new Pool({
  host: PG_HOST,
  port: PG_PORT,
  database: PG_DATABASE,
  user: PG_USER,
  password: PG_PASSWORD,
});

async function tableCreationIfNotExists() {
  const create = `
  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    title TEXT,
    content TEXT,
    created_at TIMESTAMP WITH TIME ZONE
  );`;
  await pool.query(create);
  console.log('Articles table created complete');
}

// check if it's running
app.get('/imaliveeee', (req, res) => res.json({ ok: true }));

// GET all articles
app.get('/articles', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, title, created_at FROM articles ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'db error' });
  }
});

// GET an article by id
app.get('/articles/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM articles WHERE id = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'db error' });
  }
});

// POST an article
app.post('/generate', async (req, res) => {
  try {
    const art = await generateAndSaveArticle(pool);
    res.json(art);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'generation failed', details: e.message });
  }
});

// DELETE an article by id
app.delete('/articles/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM articles WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'db error' });
  }
});

const PORT = process.env.PORT || 4000;

// startup
(async () => {
  try {
    await tableCreationIfNotExists();
    startDailyJob(pool);
    app.listen(PORT, () => console.log(`Backend on ${PORT}`));
  } catch (e) {
    console.error('Failed to start', e);
    process.exit(1);
  }
})();
