import { json } from '../_utils.js';
// GET /api/health -> { ok, cards }  (cards = approx count of published cards in KV)
export async function onRequestGet({ env }) {
  let cards = 0;
  try { const list = await env.CARDS.list({ prefix: 'card:' }); cards = list.keys.length; } catch (e) {}
  return json(200, { ok: true, cards });
}
