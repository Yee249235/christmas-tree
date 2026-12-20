// Inlines everything into one self-contained HTML: docs/index.html (served by GitHub Pages)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const r = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const b64 = p => readFileSync(new URL(p, import.meta.url)).toString('base64');
let html = r('./src/index.template.html');
const photos=['01-woman','02-man','03-couple','04-couple-cat','05-travel'];
const parts = {
  '/*PANELS*/':r('./src/share.html'),
  '/*FINISH*/':r('./src/experience.css'),
  '/*BOOT*/':r('./src/bootstrap.js'),
  '/*AUTHOR*/':JSON.stringify(JSON.parse(r('./author.json'))).replaceAll('<','\\u003c'),
  '/*SEND*/':r('./src/share.js'),
  '/*EXPERIENCE*/':r('./src/experience.js'),
  '/*LOADER*/': r('./node_modules/three/examples/js/loaders/GLTFLoader.js'),
  '/*MINIATURES*/':r('./src/miniatures.js')+'\n'+r('./src/fabric.js'),
  '/*MODELS*/':JSON.stringify(Object.fromEntries(['tree','globe','santa'].map(name=>[name,b64('./assets/models/'+name+'.glb')]))),
  '/*GREETING*/': r('./src/greeting.js'),
  '/*LETTER_CSS*/': r('./src/greeting.css'),
  '/*LONG*/': b64('./assets/fonts/LongCang.woff2'),
  '/*INK*/': JSON.stringify(JSON.parse(r('./assets/ink.json')), (key,v)=>key==='strokes'?undefined:v),
  '/*INTRO*/': r('./src/demo.js'),
  '/*DEMO*/': JSON.stringify(photos.map(f=>'data:image/jpeg;base64,'+b64('./assets/demo-photos/'+f+'.jpg'))),

  '/*ZMX*/': r('./assets/zmx.css'),
  '/*GV*/': b64('./assets/fonts/great-vibes-latin-400-normal.woff2'),
  '/*THREE*/': r('./node_modules/three/build/three.min.js'),
  '/*ASSETS*/': 'const ASSETS=' + JSON.stringify(JSON.parse(r('./assets/assets.json')),(k,v)=>k==='maps'?undefined:v) + ';',
  '/*FORM*/': r('./src/formations.js'),
  '/*STK*/': r('./assets/stickers.json'),
};
for (const [k, v] of Object.entries(parts)) { if (!html.includes(k)) throw new Error('placeholder missing: ' + k); html = html.split(k).join(v); }
html=html.replace('<!--LICENSES-->',()=>'<a hidden download="LongCang-OFL.txt" href="data:text/plain;base64,'+b64('./assets/fonts/LongCang-OFL.txt')+'">Long Cang · SIL Open Font License</a><!--LICENSES-->');
html=html.replace('<!--LICENSES-->',()=>'<a hidden id="arphic-license" download="ARPHICPL.TXT" href="data:text/plain;base64,'+b64('./assets/ARPHICPL.TXT')+'">ARPHIC PUBLIC LICENSE</a>');
mkdirSync(new URL('./docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('./docs/index.html', import.meta.url), html);
console.log('built docs/index.html', Math.round(html.length / 1024), 'KB');
