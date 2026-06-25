const { kvKeys } = require('./_kv.js');
// GET /api/health -> { ok, cards }
module.exports = async function handler(req, res) {
  let cards = 0;
  try { const keys = await kvKeys('card:*'); cards = (keys || []).length; } catch (e) {}
  res.status(200).json({ ok: true, cards });
};
