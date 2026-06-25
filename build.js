// Build step: split the canonical builder into a shared render engine + a slim builder page.
// Source of truth: ./callingcard-builder.html
// Outputs: public/engine.js (shared by builder + viewer) and public/index.html (builder).
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'callingcard-builder.html');
const OUT = path.join(__dirname, 'public');
const html = fs.readFileSync(SRC, 'utf8');

// Shared region = from the first helper (`const esc=`) through the `const accentOf=` line.
const startTok = '\nconst esc=';
const s0 = html.indexOf(startTok);
if (s0 < 0) throw new Error('start marker not found');
const start = s0 + 1; // position of "const esc="
const aIdx = html.indexOf('const accentOf=');
if (aIdx < 0) throw new Error('accentOf not found');
const aEnd = html.indexOf('\n', aIdx);

const shared = html.slice(start, aEnd + 1);
fs.writeFileSync(path.join(OUT, 'engine.js'), shared);

// Builder page = original minus the shared region, with engine.js loaded first.
let idx = html.slice(0, start) + html.slice(aEnd + 1);
idx = idx.replace('<script>\n', '<script src="/engine.js"></script>\n<script>\n');
fs.writeFileSync(path.join(OUT, 'index.html'), idx);

console.log('engine.js  : ' + shared.length + ' bytes');
console.log('index.html : ' + idx.length + ' bytes');
console.log('BUILD_OK');
