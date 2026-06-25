const { kvGet, kvSet, slugOk, CARD, TOK } = require('./_kv.js');
// POST /api/publish { slug, template, data, editToken? }
// Claim a username + secret edit token; 409 if taken without the matching token.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { return res.status(400).json({ error: 'bad json' }); } }
  b = b || {};
  const slug = String(b.slug || '').toLowerCase();
  if (!slugOk(slug)) return res.status(400).json({ error: 'Username must be 3–40 chars: a–z, 0–9, hyphens.' });
  if (!b.template || typeof b.data !== 'object') return res.status(400).json({ error: 'Missing template or data.' });

  let token = await kvGet(TOK(slug));
  if (token) {
    if (b.editToken !== token) return res.status(409).json({ error: 'That username is taken.' });
  } else {
    token = crypto.randomUUID().replace(/-/g, '');
    await kvSet(TOK(slug), token);
  }
  const card = { slug, template: b.template, data: b.data, updated: new Date().toISOString() };
  await kvSet(CARD(slug), JSON.stringify(card));
  res.status(200).json({ ok: true, url: '/u/' + slug, slug, editToken: token });
};
