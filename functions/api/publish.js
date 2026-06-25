import { slugOk, json, CARD, TOK } from '../_utils.js';
// POST /api/publish  { slug, template, data, editToken? }
// Claim a username + secret edit token; 409 if taken without the matching token.
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json(400, { error: 'bad json' }); }
  const slug = String(b.slug || '').toLowerCase();
  if (!slugOk(slug)) return json(400, { error: 'Username must be 3–40 chars: a–z, 0–9, hyphens.' });
  if (!b.template || typeof b.data !== 'object') return json(400, { error: 'Missing template or data.' });

  let token = await env.CARDS.get(TOK(slug));
  if (token) {
    if (b.editToken !== token) return json(409, { error: 'That username is taken.' });
  } else {
    token = crypto.randomUUID().replace(/-/g, '');
    await env.CARDS.put(TOK(slug), token);
  }
  const card = { slug, template: b.template, data: b.data, updated: new Date().toISOString() };
  await env.CARDS.put(CARD(slug), JSON.stringify(card));
  return json(200, { ok: true, url: '/u/' + slug, slug, editToken: token });
}
