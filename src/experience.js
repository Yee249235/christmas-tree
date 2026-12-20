let focusPhoto=0,cardIndex=0;
function quickTools(){
  const n=S.photos.length;
  focusPhoto=Math.max(0,Math.min(n-1,focusPhoto));
  $('quickTools').hidden=!n;
  $('thumbs').parentElement.classList.toggle('hasPhotos',!!n);
  $('photoHint').textContent=n?'选中第 '+(focusPhoto+1)+' 张 · 点其他照片可装扮 · 首张入贺卡':'可加圣诞贴纸、套相框、换 6 款滤镜';
  if(!n)return;
  [...$('thumbs').children].forEach((b,i)=>b.classList.toggle('active',i===focusPhoto));
  const c=S.photos[focusPhoto].orig;
  const filtered=applyFilter(c,'warm',70);
  const framed=sqCrop(c,70);drawFrame(framed.getContext('2d'),70,1.3,'lights');
  $('toolFilter').replaceChildren(filtered,'换滤镜');
  $('toolFrame').replaceChildren(framed,'选相框');
  $('toolGift').querySelector('img').src=STICKERS.find(s=>s.c==='礼物').d;
  $('toolCard').querySelector('img').src=S.photos[focusPhoto].dec.toDataURL('image/jpeg',.75);
}
function editTab(tab){
  if(tab==='gift'){curCat='礼物';tab='stk'}
  else if(tab==='stk')curCat='圣诞';
  renderCats();
  document.querySelector('.etabs [data-t="'+tab+'"]').click();
}
$('quickTools').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='toolCard')openCard(focusPhoto);
  else openEditor(focusPhoto,b.dataset.edit);
};
$('pact').onclick=e=>{
  const b=e.target.closest('[data-edit]');
  if(b)keepShot(b.dataset.edit);
};
function syncFinish(){
  [...$('cardFinish').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.foil===S.holo)));
  card.className='c3 h-'+S.holo;$('miniH').className='mini c3m h-'+S.holo;
  [...$('oHolo').children].forEach((b,i)=>b.classList.toggle('on',HOLO[i].id===S.holo));
}
$('cardFinish').onclick=e=>{
  const b=e.target.closest('[data-foil]');if(!b)return;
  S.holo=b.dataset.foil;syncFinish();tx=.94;ty=.14;cx=.13;cy=.9;
};
function stepCard(direction){
  const i=(cardIndex+direction+S.photos.length)%S.photos.length;
  if(document.body.classList.contains('testing'))$('faces').children[i].click();
  else openCard(i);
}
$('cardPrev').onclick=()=>stepCard(-1);
$('cardNext').onclick=()=>stepCard(1);
addEventListener('keydown',e=>{
  if(!layer.classList.contains('show'))return;
  if(e.key==='Escape')show(layer,false);
  if(!dialog.open&&!$('cardNav').hidden&&['ArrowRight','ArrowLeft'].includes(e.key))stepCard(e.key==='ArrowRight'?1:-1);
});
card.onpointercancel=()=>touching=false;
card.onpointermove=e=>{if(e.pointerType==='mouse'&&!touching){setFromPt(e);cx=tx;cy=ty}};
