// All lines share one clock. Line breaks only affect layout, never writing order.
document.fonts.load('96px LongCang').catch(()=>{});
const gcw=$('gcw'), glyphs=/*INK*/.data;
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
const splitText=s=>segmenter?Array.from(segmenter.segment(s),v=>v.segment):Array.from(s);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
$('paperChoices').onclick=e=>{
  const option=e.target.closest('button');
  if(!option)return;
  gcw.dataset.paper=option.dataset.paper;
  for(const b of $('paperChoices').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===option));
};
let sheet=[],duration=0,frame=0,timers=[];
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function stopWriting(){
  timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(frame);
}
function fillCard(){
  const to=$('iTo').value.trim(),from=$('iFrom').value.trim();
  $('gTo').textContent='致 '+(to||'你')+'：';
  $('gBody').textContent=S.bless;
  $('gSign').textContent=from?'— '+from:'— 想你的人';
  $('gfTo').textContent=to?'To '+to:'To You';
  $('gEnd').textContent=S.bless.includes('圣诞快乐')?'':'圣诞快乐！';
  const photo=$('gbPhoto'),ph=S.photos[0];
  photo.replaceChildren();
  if(ph){const im=new Image();im.src=ph.dec.toDataURL('image/jpeg',.85);im.alt='第一张照片';photo.append(im)}
  photo.hidden=!ph;
  $('paperTree').style.display=ph?'none':'block';
  sheet=[];duration=0;
  for(const line of gcw.querySelectorAll('.ln')){
    const text=line.textContent,color=getComputedStyle(line).color;
    line.setAttribute('aria-label',text);
    line.replaceChildren();
    for(const ch of splitText(text)){
      const node=document.createElement('span'),data=glyphs[ch];
      node.className='letter';node.textContent=ch;node.setAttribute('aria-hidden','true');
      const item={node,start:duration,ms:90};
      if(data){
        const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
        node.classList.add('ink');node.append(canvas);
        item.ctx=canvas.getContext('2d');item.color=color;
        item.ch=ch;
        item.points=data.medians;
        item.ms=130+Math.min(14,item.points.length)*29;
      }
      line.append(node);sheet.push(item);
      if(line.id==='gBody'&&ch==='，'&&BLESS.includes(text))line.append(document.createElement('br'));
      duration+=item.ms+(/[，。！？：]/.test(ch)?180:12);
    }
    if(text)duration+=180;
  }
}
// The handwritten font supplies every ink pixel. Medians determine timing only.
// Remap each skeleton to the true glyph bounds, then project ink onto nearby strokes.
function mapInk(item){
  const g=item.ctx;
  g.clearRect(0,0,96,96);
  g.fillStyle=item.color;g.font='94px LongCang,ZMX,cursive';
  const m=g.measureText(item.ch);
  g.fillText(item.ch,48+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
    48+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  const raster=g.getImageData(0,0,96,96), pixels=[];
  let l=96,t=96,r=0,b=0;
  for(let i=3;i<raster.data.length;i+=4){
    if(!raster.data[i])continue;
    const x=(i>>2)%96,y=i/384|0;
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
    pixels.push({x,y,i,alpha:raster.data[i]});
  }
  const all=item.points.flat(),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const minX=Math.min(...xs),maxY=Math.max(...ys);
  const sx=(r-l)*.9/(Math.max(...xs)-minX||1),sy=(b-t)*.9/(maxY-Math.min(...ys)||1);
  const segments=[];
  item.points.forEach((pts,n)=>{
    const path=pts.map(([x,y])=>[l+(r-l)*.05+(x-minX)*sx,t+(b-t)*.05+(maxY-y)*sy]);
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],dx=path[j][0]-x,dy=path[j][1]-y;
      segments.push({x,y,dx,dy,len:dx*dx+dy*dy||1,n,j,count:path.length-1});
    }
  });
  for(const p of pixels){
    let best=Infinity;p.time=0;
    for(const v of segments){
      const x=p.x-v.x,y=p.y-v.y,u=Math.max(0,Math.min(1,(x*v.dx+y*v.dy)/v.len));
      const d=(x-u*v.dx)**2+(y-u*v.dy)**2;
      if(d<best){best=d;p.time=(v.n+(v.j-1+u)/v.count)/item.points.length}
    }
  }
  item.raster=raster;item.pixels=pixels;
}
function paint(item,k){
  item.node.style.opacity=1;
  if(!item.ctx)return;
  if(!item.raster)mapInk(item);
  for(const pixel of item.pixels){
    item.raster.data[pixel.i]=pixel.alpha*Math.min(1,Math.max(0,(k-pixel.time)*35+1));
  }
  item.ctx.putImageData(item.raster,0,0);
}
function fitLetter(){
  const panel=gcw.querySelector('.gc-in');
  panel.style.fontSize='';
  let size=parseFloat(getComputedStyle(panel).fontSize);
  while(panel.scrollHeight>panel.clientHeight+1&&size>7){
    size-=.5;panel.style.fontSize=size+'px';
  }
}
function finishWriting(){
  stopWriting();sheet.forEach(i=>paint(i,1));gcw.classList.add('complete');
  $('inkAction').textContent='再写一次';
}
function writeCard(){
  stopWriting();gcw.classList.remove('complete');gcw.classList.add('open','write');
  for(const {node} of sheet)node.style.opacity=0;
  $('inkAction').textContent='直接看全文';
  if(reduceMotion.matches){finishWriting();return}
  const start=performance.now(),recording=document.body.classList.contains('rec');
  const speed=recording?Math.max(1,duration/7000):1;
  let index=0;
  function tick(now){
    const t=(now-start)*speed;
    while(index<sheet.length){
      const item=sheet[index],k=(t-item.start)/item.ms;
      if(k<0)break;
      paint(item,Math.min(1,k));
      if(k<1)break;
      index++;
    }
    if(index<sheet.length)frame=requestAnimationFrame(tick);
    else {gcw.classList.add('complete');$('inkAction').textContent='再写一次'}
  }
  frame=requestAnimationFrame(tick);
}
function showCard(isPreview=false,automatic=false){
  stopWriting();const preview=isPreview;fillCard();
  $('gcBtn').classList.remove('show');
  gcw.classList.remove('open','write','complete');
  gcw.classList.add('show');gcw.inert=false;
  $('gcClose').textContent=preview?'继续编辑':'收起贺卡';
  $('inkAction').textContent='直接看全文';
  fitLetter();
  const rec=document.body.classList.contains('rec');
  function start(){
    writeCard();
    if(rec)later(()=>hideCard(),9300);
    else if(automatic)later(()=>hideCard(),(reduceMotion.matches?0:duration)+4800);
  }
  if(reduceMotion.matches)start();
  else {
    later(()=>{gcw.classList.add('open');if(S.music)chime()},preview?420:1000);
    later(start,preview?1650:2400);
  }
}
function hideCard(silent=false){
  stopWriting();gcw.inert=true;
  gcw.classList.remove('show','open','write','complete');
  if(!silent&&mode==='done'){
    $('gcBtn').classList.add('show');
    setHint(S.photos.length?'点「翻照片」，选一张照片看彩光和祝福':defaultHint());
  }
}
gcw.inert=true;
$('inkAction').onclick=()=>{
  if(gcw.classList.contains('complete'))writeCard();
  else {gcw.classList.add('open','write');finishWriting()}
};
$('gcClose').onclick=()=>hideCard();
gcw.onclick=e=>{if(e.target===gcw&&!document.body.classList.contains('rec'))hideCard()};
$('gcBtn').onclick=()=>showCard();
$('previewCard').onclick=()=>showCard(true);
addEventListener('resize',()=>{if(gcw.classList.contains('show'))fitLetter()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&gcw.classList.contains('show'))hideCard()});
