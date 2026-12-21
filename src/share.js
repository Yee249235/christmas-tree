const dialog=$('studioDialog');
function panel(id,title){
  for(const section of dialog.querySelectorAll('section'))section.hidden=section.id!==id;
  $('panelTitle').textContent=title;
  if(!dialog.open)dialog.showModal();
}
$('closePanel').onclick=$('filmOk').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()};
function sendMenu(){panel('sendMenu','把礼物送给 TA')}
document.querySelectorAll('.returnMenu').forEach(el=>el.onclick=sendMenu);
$('bRec').onclick=sendMenu;
$('chooseFilm').onclick=()=>panel('sendFilm','如何录下来');
$('chooseFile').onclick=()=>{
  $('parcelSummary').textContent='送给 '+($('iTo').value.trim()||'你')+' · 祝福与场景设置 · '+S.photos.length+' 张成品照';
  $('wishOption').hidden=XHS||!wishes.length;$('packStars').checked=false;
  $('instructions').hidden=true;$('downloadStatus').textContent='';
  $('copyInstructions').textContent='复制发给朋友的打开说明';
  panel('sendFile','保存一份能玩的礼物');
};
const instructions='送你一份可以玩的圣诞礼物！请先下载 HTML 文件，用支持网页脚本的浏览器打开，点「拆开礼物」。聊天或网盘预览可能打不开，如果手机不支持，请用电脑浏览器打开，或找我要录屏版。';
$('copyInstructions').onclick=async()=>{
  try{await navigator.clipboard.writeText(instructions);$('copyInstructions').textContent='已复制，粘贴到聊天框即可'}
  catch{$('instructions').hidden=false;$('instructions').value=instructions;$('instructions').select()}
};
function saveGift(){
  const gift={cardIds,to:$('iTo').value.trim(),from:$('iFrom').value.trim(),theme:THEMES.indexOf(S.theme),
    kind:S.kind,top:S.top,fx:S.fx,bless:S.bless,holo:S.holo,paper:gcw.dataset.paper||'red',
    name:S.name,snow:S.snow,music:playing,
    stars:$('packStars').checked?wishes.map(w=>w.text):[],
    photos:S.photos.map(ph=>ph.dec.toDataURL('image/jpeg',.93))};
  const data=JSON.stringify(gift).replaceAll('<','\\u003c');
  const marker='<script id="parcelData" type="application/json">null';
  if(!cleanPage.includes(marker))throw Error('Missing parcel slot');
  const output=cleanPage.replace(marker,()=>marker.slice(0,-4)+data);
  const link=document.createElement('a');
  link.download='圣诞礼物'+(gift.to?' · 给'+gift.to.replace(/[\\/:*?"<>|]/g,''):'')+'.html';
  link.href=URL.createObjectURL(new Blob([output],{type:'text/html;charset=utf-8'}));
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
// ---- 小红书小工具版: no downloads / clipboard / fullscreen there; save a poster to the album or post a note instead
function giftPoster(){ // 1080×1440 (3:4) picture of the live scene + title + names + blessing
  renderer.render(scene,camera);const W=1080,H=1440,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),th=S.theme;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,th.bg[2]);gr.addColorStop(.55,th.bg[1]);gr.addColorStop(1,th.bg[0]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  const src=renderer.domElement,sw=src.width,sh=src.height,k=Math.max(W/sw,(H*.86)/sh),dw=sw*k,dh=sh*k;g.drawImage(src,(W-dw)/2,H*.07+(H*.86-dh)/2,dw,dh);
  g.textAlign='center';g.fillStyle='#ffe6b0';g.shadowColor='rgba(255,200,120,.55)';g.shadowBlur=24;g.font='120px GV, cursive';g.fillText('Merry Christmas',W/2,170);
  g.shadowBlur=0;const to=$('iTo').value.trim(),from=$('iFrom').value.trim(),line=(to?'送给 '+to:'')+(to&&from?' · ':'')+(from?'来自 '+from:'');
  const fade=g.createLinearGradient(0,H-260,0,H);fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=fade;g.fillRect(0,H-260,W,260);
  g.fillStyle='#fff3dc';g.font='600 46px "PingFang SC","Noto Sans SC",sans-serif';if(S.bless)g.fillText(S.bless.slice(0,22),W/2,H-120);
  g.fillStyle='#ffd99a';g.font='36px "PingFang SC","Noto Sans SC",sans-serif';if(line)g.fillText(line,W/2,H-60);
  return c;}
async function xhsFile(canvas){const r=await window.xhs.miniTool.writeTempFile({data:canvas.toDataURL('image/jpeg',.9)});return r.filePath;}
if(XHS){
  $('downloadGift').hidden=$('copyInstructions').hidden=$('wishOption').hidden=true;$('xhsSend').hidden=false;
  $('fileNote').textContent='把礼物画面存进相册，或直接发成小红书笔记。发出去之前，请确认照片适合公开。';
  $('chooseFile').querySelector('div').innerHTML='保存或发笔记<small>把礼物画面存进相册，或直接发小红书</small>';
  $('bFull').hidden=true;$('authorLink').hidden=true;
  $('xhsSave').onclick=async()=>{const st=$('downloadStatus');st.textContent='正在保存…';
    try{await window.xhs.miniTool.saveImageToPhotosAlbum({filePath:giftPoster().toDataURL('image/jpeg',.92)});st.textContent='已保存到相册 ✓';}
    catch(e){st.textContent='没能保存：'+((e&&e.errMsg)||'请检查相册权限后重试');}};
  $('xhsPost').onclick=async()=>{const st=$('downloadStatus');st.textContent='正在准备笔记…';
    try{const imgs=[await xhsFile(giftPoster())];for(const ph of S.photos.slice(0,8))imgs.push(await xhsFile(ph.dec));
      const to=$('iTo').value.trim();
      await window.xhs.miniTool.postNote({title:('送'+(to||'你')+'一份圣诞礼物🎄').slice(0,20),content:(S.bless||'圣诞快乐')+'\n\n用小工具做的互动圣诞礼物，点下面的小工具也能做一份～ #圣诞礼物 #圣诞树',mediaInfo:{image_resources:imgs.map(url=>({url}))}});
      st.textContent='';}
    catch(e){st.textContent='没能打开发笔记：'+((e&&e.errMsg)||'请重试');}};
}
$('downloadGift').onclick=()=>{
  try{saveGift();$('downloadStatus').textContent='已请求下载。请在下载列表中确认，再发送新保存的文件。若浏览器不支持下载，可改用录屏。'}
  catch{$('downloadStatus').textContent='这次没能生成文件，请重试或选择录屏。'}
};
function setupAuthor(){
  const hasLink=/^https:\/\//i.test(author.homepage);
  if(!hasLink&&!author.contact)return;
  $('about').hidden=$('aboutSend').hidden=false;
  $('authorName').textContent=author.name||'圣诞礼物制作器';
  $('contactValue').textContent=author.contact;
  $('copyContact').hidden=!author.contact;
  if(hasLink){$('authorLink').hidden=false;$('authorLink').href=author.homepage}
  $('about').onclick=$('aboutSend').onclick=()=>panel('authorPanel','联系作者');
  $('copyContact').onclick=async()=>{
    try{await navigator.clipboard.writeText(author.contact);$('copyContact').textContent='已复制'}
    catch{$('copyContact').textContent='请长按上方文字复制'}
  };
}
setupAuthor();
async function receiveGift(gift){
  gift.to=clean(gift.to);gift.from=clean(gift.from);gift.bless=clean(gift.bless);gift.stars=(gift.stars||[]).map(clean);
  clearTimeout(tourT);autoTour=false;
  document.body.classList.add('receiving');$('parcel').hidden=false;
  $('recipient').textContent='致 '+(gift.to||'特别的你');
  $('sender').textContent=(gift.from||'有人')+' 为你准备了一份圣诞礼物';
  $('iTo').value=gift.to;$('iFrom').value=gift.from;$('iBless').value=gift.bless;
  S.theme=THEMES[gift.theme];S.bless=gift.bless;
  for(const key of ['top','fx','holo','name','snow','music'])S[key]=gift[key];
  gcw.dataset.paper=gift.paper;applyTheme();pickKind(gift.kind,true);setFormation(S.kind,false);drawPlaque();
  $('bSet').textContent='我也做';$('bSet').setAttribute('aria-label','新建自己的礼物');
  $('bSet').onclick=()=>{
    if(!confirm('打开空白制作页？原礼物仍保存在收到的文件里。'))return;
    if(playing)stopSong();
    location.replace(URL.createObjectURL(new Blob([cleanPage],{type:'text/html;charset=utf-8'})));
  };
  const photos=await Promise.all(gift.photos.map(async src=>{
    try{
      const im=new Image();im.src=src;await im.decode();
      const c=document.createElement('canvas');c.width=c.height=720;c.getContext('2d').drawImage(im,0,0);
      return {orig:c,dec:c,filter:'none',frame:'none',stk:[],date:false};
    }catch{return null}
  }));
  S.photos=photos.filter(Boolean);rebuildPhotos();
  if(S.photos.length!==photos.length)$('parcelHelp').textContent='有照片未能加载，仍可拆开阅读祝福';
  $('unwrap').disabled=false;$('unwrap').textContent='拆开礼物';
  $('unwrap').onclick=()=>{
    $('parcel').hidden=true;document.body.classList.remove('receiving');
    begin();for(const text of gift.stars)makeWish(text,true);
  };
}
let filmTimers=[],lp;
function cue(ms,fn){filmTimers.push(setTimeout(()=>{if(document.body.classList.contains('rec'))fn()},ms))}
function endFilm(){
  for(const id of filmTimers)clearTimeout(id);
  filmTimers=[];clearTimeout(lp);$('countdown').hidden=true;
  document.body.classList.remove('rec');camTargets();hideCard(true);show(layer,false);setWall(false);
  if(mode==='done')$('gcBtn').classList.add('show');
  fsOff();panel('filmDone','演示已结束');
}
// Fullscreen hides the address bar / phone status bar so a screen recording shows only the gift.
// Not available on iPhone Safari (no element fullscreen) -> the button stays hidden there.
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const fsCan=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
function fsOn(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!fsCan||fsEl()||!f)return;
  try{const r=f.call(d,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{});}catch(e){}}
function fsOff(){const f=document.exitFullscreen||document.webkitExitFullscreen;if(fsEl()&&f){try{const r=f.call(document);if(r&&r.catch)r.catch(()=>{});}catch(e){}}}
const fsSync=()=>document.body.classList.toggle('fs',!!fsEl());
document.addEventListener('fullscreenchange',fsSync);document.addEventListener('webkitfullscreenchange',fsSync);
$('bFull').hidden=XHS||!fsCan;
$('bFull').onclick=e=>{e.stopPropagation();fsOn();toast('已全屏，可以开始录屏了；按返回键退出全屏',2400);};
$('startFilm').onclick=()=>{
  fsOn();dialog.close();document.body.classList.add('rec');camTargets();
  $('countdown').hidden=false;$('countdown').textContent='3';
  cue(1000,()=>$('countdown').textContent='2');cue(2000,()=>$('countdown').textContent='1');
  cue(3000,()=>{$('countdown').hidden=true;begin()});
};
addEventListener('pointerdown',()=>{if(document.body.classList.contains('rec'))lp=setTimeout(endFilm,1000)});
for(const event of ['pointerup','pointercancel'])addEventListener(event,()=>clearTimeout(lp));
function autoShow(){
  const rec=document.body.classList.contains('rec');
  const surpriseScene=()=>{if(S.kind==='globe')shake(1.1);if(S.kind==='santa')armBoost=1};
  if(!rec){surpriseScene();return}
  cue(13800,surpriseScene);
  if(pols.length){
    cue(15800,()=>setWall(true));cue(18700,()=>openCard(0));
    cue(21500,()=>flipT=180);cue(24900,()=>{show(layer,false);setWall(false)});
  }
  cue(pols.length?26500:15500,()=>{firework();chime()});
  cue(pols.length?30400:19500,endFilm);
}
