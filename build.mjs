// Inlines everything into one self-contained HTML: docs/index.html (served by GitHub Pages)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const r = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const b64 = p => readFileSync(new URL(p, import.meta.url)).toString('base64');
let html = r('./src/index.template.html');
const parts = {
  '/*ZMX*/': r('./assets/zmx.css'),
  '/*GV*/': b64('./assets/fonts/great-vibes-latin-400-normal.woff2'),
  '/*THREE*/': r('./node_modules/three/build/three.min.js'),
  '/*ASSETS*/': 'const ASSETS=' + r('./assets/assets.json') + ';',
  '/*FORM*/': r('./src/formations.js'),
  '/*STK*/': r('./assets/stickers.json'),
};
for (const [k, v] of Object.entries(parts)) { if (!html.includes(k)) throw new Error('placeholder missing: ' + k); html = html.split(k).join(v); }
mkdirSync(new URL('./docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('./docs/index.html', import.meta.url), html);
console.log('built docs/index.html', Math.round(html.length / 1024), 'KB');
