// Storage for Vercel functions: Upstash Redis via its REST API.
// No npm dependency — uses global fetch. Env vars come from the Vercel
// Upstash / KV integration (either KV_* or UPSTASH_REDIS_REST_* names).
// Files prefixed with "_" in /api are NOT deployed as functions.
const restUrl   = () => process.env.KV_REST_API_URL   || process.env.UPSTASH_REDIS_REST_URL;
const restToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function cmd(args) {
  const r = await fetch(restUrl(), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + restToken(), 'content-type': 'application/json' },
    body: JSON.stringify(args),
  });
  const j = await r.json();
  if (j && j.error) throw new Error(j.error);
  return j ? j.result : null;
}

module.exports = {
  kvGet:  k => cmd(['GET', k]),
  kvSet:  (k, v) => cmd(['SET', k, v]),
  kvKeys: p => cmd(['KEYS', p]),
  slugOk: s => /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s),
  CARD: s => 'card:' + s,   // key: published card JSON (string)
  TOK:  s => 'tok:'  + s,   // key: secret edit token (string)
};
