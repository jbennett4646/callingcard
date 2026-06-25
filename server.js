// Calling Card — zero-dependency local server (host-agnostic).
// Storage is flat JSON files; swap data.js later for KV/D1/Supabase.
const http = require('http');
const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT  = __dirname;
const PUB   = path.join(ROOT, 'public');
const CARDS = path.join(ROOT, 'data', 'cards');
const TOK   = path.join(ROOT, 'data', 'tokens');
const PORT  = Number(process.env.PORT) || 8787;

for (const d of [PUB, CARDS, TOK]) fs.mkdirSync(d, { recursive: true });

const MIME = {
  '.html':'text/html;charset=utf-8', '.js':'text/javascript;charset=utf-8',
  '.css':'text/css;charset=utf-8', '.json':'application/json;charset=utf-8',
  '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon',
};
const slugOk = s => /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s);

const send = (res, code, body, type) => {
  res.writeHead(code, { 'Content-Type': type || 'text/plain;charset=utf-8' });
  res.end(body);
};
const json = (res, code, obj) => send(res, code, JSON.stringify(obj), MIME['.json']);
const readBody = (req, cb) => {
  let d = '', n = 0;
  req.on('data', c => { n += c.length; if (n > 4000000) { req.destroy(); } else d += c; });
  req.on('end', () => cb(d));
};

const server = http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;

  // --- health ---
  if (p === '/api/health') {
    let c = 0; try { c = fs.readdirSync(CARDS).filter(f => f.endsWith('.json')).length; } catch {}
    return json(res, 200, { ok: true, cards: c });
  }

  // --- publish (claim + edit-token) ---
  if (p === '/api/publish' && req.method === 'POST') {
    return readBody(req, raw => {
      let b; try { b = JSON.parse(raw); } catch { return json(res, 400, { error: 'bad json' }); }
      const slug = String(b.slug || '').toLowerCase();
      if (!slugOk(slug)) return json(res, 400, { error: 'Username must be 3–40 chars: a–z, 0–9, hyphens.' });
      if (!b.template || typeof b.data !== 'object') return json(res, 400, { error: 'Missing template or data.' });
      const tokFile = path.join(TOK, slug + '.json');
      let token;
      if (fs.existsSync(tokFile)) {
        token = JSON.parse(fs.readFileSync(tokFile, 'utf8')).token;
        if (b.editToken !== token) return json(res, 409, { error: 'That username is taken.' });
      } else {
        token = crypto.randomBytes(16).toString('hex');
        fs.writeFileSync(tokFile, JSON.stringify({ token, created: new Date().toISOString() }));
      }
      const card = { slug, template: b.template, data: b.data, updated: new Date().toISOString() };
      fs.writeFileSync(path.join(CARDS, slug + '.json'), JSON.stringify(card));
      return json(res, 200, { ok: true, url: '/u/' + slug, slug, editToken: token });
    });
  }

  // --- public card data (no token) ---
  if (p.startsWith('/api/card/')) {
    const slug = p.slice('/api/card/'.length).toLowerCase();
    const f = path.join(CARDS, slug + '.json');
    if (!slugOk(slug) || !fs.existsSync(f)) return json(res, 404, { error: 'not found' });
    return send(res, 200, fs.readFileSync(f), MIME['.json']);
  }

  // --- public viewer route /u/:slug ---
  if (p.startsWith('/u/')) {
    const vf = path.join(PUB, 'viewer.html');
    if (fs.existsSync(vf)) return send(res, 200, fs.readFileSync(vf), MIME['.html']);
    return send(res, 404, 'viewer missing');
  }

  // --- static files from /public ---
  const rel = p === '/' ? 'index.html' : decodeURIComponent(p).replace(/^\/+/, '');
  const fp = path.normalize(path.join(PUB, rel));
  if (!fp.startsWith(PUB)) return send(res, 403, 'forbidden');
  if (fs.existsSync(fp) && fs.statSync(fp).isFile())
    return send(res, 200, fs.readFileSync(fp), MIME[path.extname(fp)] || 'application/octet-stream');

  send(res, 404, 'not found');
});

server.listen(PORT, '127.0.0.1', () =>
  console.log('Calling Card running at http://127.0.0.1:' + PORT));
