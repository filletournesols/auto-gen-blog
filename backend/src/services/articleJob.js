const { generateText } = require('./aiClient');
const { v4: uuidv4 } = require('uuid');
const cron = require('node-cron');

async function generateAndSaveArticle(pool) {
  const prompt = 'Write a short blog article (title and 5-6 sentences)';
  const text = await generateText(prompt);
  const title = text.split('. ')[0].replace(/\n/g, ' ').slice(0, 120) || 'Untitled';
  // unique id for each article
  const id = uuidv4();
  const created_at = new Date().toISOString();
  await pool.query(
    'INSERT INTO articles (id, title, content, created_at) VALUES ($1, $2, $3, $4)',
    [id, title, text, created_at]
  );
  return { id, title, content: text, created_at };
}

function startDailyJob(pool) {
  (async () => {
    try {
      const { rows } = await pool.query('SELECT COUNT(*)::int AS c FROM articles');
      const count = rows[0].c;
      // min amount of articles
      const needed = Math.max(0, 3 - count);
      for (let i = 0; i < needed; i++) {
        await generateAndSaveArticle(pool);
      }
    } catch (e) {
      console.error('Min amount articles failed!', e);
    }
  })();

  // schedule daily at 00:15 UTC
  cron.schedule('15 0 * * *', () => {
    generateAndSaveArticle(pool).catch(console.error);
  });
}

module.exports = { generateAndSaveArticle, startDailyJob };
