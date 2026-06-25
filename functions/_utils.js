// Shared helpers for Cloudflare Pages Functions (production storage = KV binding `CARDS`).
// Files beginning with "_" are ignored by Pages routing.
export const slugOk = s => /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s);
export const json = (code, obj) =>
  new Response(JSON.stringify(obj), { status: code, headers: { 'content-type': 'application/json;charset=utf-8' } });
export const CARD = s => 'card:' + s;   // KV key: published card JSON
export const TOK  = s => 'tok:'  + s;   // KV key: secret edit token
