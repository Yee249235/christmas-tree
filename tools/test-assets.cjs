const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('docs/index.html','utf8');
for(const name of ['globe','santa','tree']){
  const glb=fs.readFileSync('assets/models/'+name+'.glb');
  assert.equal(glb.toString('ascii',0,4),'glTF');
  assert.equal(glb.readUInt32LE(4),2);
  assert.equal(glb.readUInt32LE(8),glb.length);
  const json=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  assert.ok(json.nodes.length>100);
  assert(!json.buffers.some(b=>b.uri));
  assert(html.includes(glb.toString('base64')));
  console.log(name,json.nodes.length,'nodes embedded');
}
assert(html.includes(fs.readFileSync('assets/fonts/LongCang.woff2').toString('base64')));
assert(!html.includes('https://cdn.jsdelivr.net'));
console.log('Offline font and GLB checks passed');
