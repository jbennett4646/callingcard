const { kvGet, slugOk, CARD } = require('../_kv.js');
// GET /api/card/:slug -> the published card JSON (no token required)
module.exports = async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || '').toLowerCase();
  if (!slugOk(slug)) return res.status(404).json({ error: 'not found' });
  const raw = await kvGet(CARD(slug));
  if (!raw) return res.status(404).json({ error: 'not found' });
  res.status(200).json(typeof raw === 'string' ? JSON.parse(raw) : raw);
};
