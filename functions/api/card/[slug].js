import { slugOk, json, CARD } from '../../_utils.js';
// GET /api/card/:slug -> the published card JSON (no token required)
export async function onRequestGet({ params, env }) {
  const slug = String(params.slug || '').toLowerCase();
  if (!slugOk(slug)) return json(404, { error: 'not found' });
  const card = await env.CARDS.get(CARD(slug));
  if (!card) return json(404, { error: 'not found' });
  return new Response(card, { headers: { 'content-type': 'application/json;charset=utf-8' } });
}
