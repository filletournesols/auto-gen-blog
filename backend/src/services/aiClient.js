const fetch = require('node-fetch');
const HF_KEY = process.env.HUGGINGFACE_API_KEY || null;
const MODEL = process.env.HF_MODEL || 'gpt2';

async function generateText(prompt) {
  if (HF_KEY) {
    const res = await fetch(`https://api-inference.huggingface.co/models/${MODEL}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${HF_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs: prompt, options: { wait_for_model: true, use_cache: false } })
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error('HF API error: ' + txt);
    }
    const json = await res.json();
    if (Array.isArray(json) && json[0] && json[0].generated_text) return json[0].generated_text;
    if (json.generated_text) return json.generated_text;
    if (typeof json === 'string') return json;
    return JSON.stringify(json);
  } else {
    const subjects = ['Enriqueta', 'Margaret', 'Primrose', 'Elizabeth', 'Taylor'];
    const verbs = ['sings', 'reads', 'considers', 'illustrates', 'discusses'];
    const objects = ['lyrics.', 'books.', 'art.', 'life.', 'Cats.'];
    const pieces = [];
    for (let i = 0; i < 6; i++) {
      pieces.push(
        `${subjects[Math.floor(Math.random() * subjects.length)]} ${verbs[Math.floor(Math.random() * verbs.length)]} ${objects[Math.floor(Math.random() * objects.length)]}`
      );
    }
    return pieces.join(' ');
  }
}

module.exports = { generateText };
