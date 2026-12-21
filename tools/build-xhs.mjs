// 小红书小工具打包：把 docs/index.html 拆成 index.html + 外链 js（平台禁止内联 <script>），输出 zip。
// 用法：node build.mjs && node tools/build-xhs.mjs   → build/xhs/christmas-gift-xhs.zip
// 规则来源：小红书「小工具容器能力清单」——根目录唯一 index.html；脚本必须 <script src>；禁止内联脚本/内联事件、a[download]、外网请求。
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url), out = new URL('build/xhs/pkg/', root);
let html = readFileSync(new URL('docs/index.html', root), 'utf8');
rmSync(out, { recursive: true, force: true }); mkdirSync(new URL('js/', out), { recursive: true });
// 1) received-gift slot is a data <script>; the 小红书 build never receives gifts (bootstrap.js tolerates its absence)
html = html.replace('<script id="parcelData" type="application/json">null</script>', '');
// 2) license links use a[download] + data: URIs → ship the texts as package files and link nothing
const lic = [];
html = html.replace(/<a hidden(?: id="[^"]*")? download="([^"]+)" href="data:text\/plain;base64,([^"]+)">([^<]*)<\/a>/g, (m, name, b64, label) => {
  lic.push({ file: name, label, text: Buffer.from(b64, 'base64').toString('utf8') }); return ''; });
writeFileSync(new URL('licenses.json', out), JSON.stringify(lic));
// 3) every inline executable <script> → ./js/NN.js, in the same order (sync external scripts run exactly like inline ones)
let n = 0;
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => {
  const f = `js/${String(++n).padStart(2, '0')}.js`; writeFileSync(new URL(f, out), code); return `<script src="./${f}"></script>`; });
// 4) sanity checks against the platform rules
const bad = [[/<script(?![^>]*\bsrc=)[^>]*>/, 'inline <script>'], [/\son[a-z]+="/, 'inline event handler'], [/javascript:/i, 'javascript: URI'], [/\sdownload="/, 'a[download]']];
for (const [re, what] of bad) if (re.test(html)) throw new Error('小红书规则不允许：' + what);
for (let i = 1; i <= n; i++) { const js = readFileSync(new URL(`js/${String(i).padStart(2, '0')}.js`, out), 'utf8'); if (/\bnew Function\s*\(|\beval\s*\(/.test(js)) throw new Error(`js/${i}: eval/new Function`); }
writeFileSync(new URL('index.html', out), html);
const zip = fileURLToPath(new URL('build/xhs/christmas-gift-xhs.zip', root)), dir = fileURLToPath(out);
rmSync(zip, { force: true });
if (process.platform === 'win32') // Windows has no zip CLI; PowerShell's Compress-Archive keeps index.html at the zip root
  execFileSync('powershell.exe', ['-NoProfile', '-Command', `Compress-Archive -Path '${dir}*' -DestinationPath '${zip}' -Force`], { stdio: 'inherit' });
else execFileSync('zip', ['-qr9', zip, '.'], { cwd: dir });
console.log('built', zip, `(${n} scripts, ${lic.length} licenses)`);
