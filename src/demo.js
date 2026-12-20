pickKind('globe');
const demoURLs=/*DEMO*/;
let savedPhotos=null;
const demoNames=['咖啡馆里的她','窗边的他','公园合照','和猫咪在家','海边旅行'];
const sayings=['愿你的冬天，像热拿铁一样暖。','下一杯咖啡，还想和你一起喝。','从夏天走到冬天，又一起过了四季。','我们和猫，刚好凑成一个家。','还记得那片海吗？明年一起再去吧。'];
let demoReady;function loadDemo(){return demoReady??=Promise.all(demoURLs.map(async(url,i)=>{
const im=new Image();im.src=url;await im.decode();
const c=document.createElement('canvas');c.width=c.height=im.width;
c.getContext('2d').drawImage(im,0,[60,36,38,107,56][i],im.width,im.width,0,0,im.width,im.width);
return {orig:c,dec:c,filter:'none',stk:[],frame:'none',date:false};
}));
}
function demoError(){$('tryIt').textContent='示例加载失败，仍可直接制作';$('tryIt').disabled=true}
$('tryIt').onclick=async()=>{
pickKind(S.kind,true);$('tryIt').disabled=true;$('start').disabled=true;
try{
const samples=await loadDemo();savedPhotos=S.photos;S.photos=samples;rebuildPhotos();
$('faces').replaceChildren();
samples.forEach((ph,i)=>{
const b=document.createElement('button');b.setAttribute('aria-label','翻开'+demoNames[i]);b.style.backgroundImage='url('+ph.orig.toDataURL()+')';
b.onclick=()=>{
for(const q of $('faces').children)q.setAttribute('aria-pressed',String(q===b));
openCard(i,sayings[i]);$('cTo').textContent='To You';$('cNm').textContent=demoNames[i];$('cFrom').textContent='— AI 生成示例';
$('guideHint').textContent='换一张看不同的祝福，或换成自己的照片';
};$('faces').append(b);
});
document.body.classList.add('testing');$('learn').hidden=false;
document.querySelector('.hh h1').textContent={globe:'把回忆装进水晶球',tree:'把回忆挂上圣诞树',santa:'把照片挂上圣诞灯串'}[S.kind];
document.querySelector('.hh p').textContent='制作时可换成自己的照片，最多 5 张';
camTargets();
}catch{endTry();demoError()}finally{if(!$('tryIt').textContent.includes('失败'))$('tryIt').disabled=false;$('start').disabled=false}
};
function endTry(){if(!savedPhotos)return;S.photos=savedPhotos;savedPhotos=null;rebuildPhotos();$('learn').hidden=true;document.body.classList.remove('testing');document.querySelector('.hh h1').textContent='做一份会动的圣诞礼物';document.querySelector('.hh p').textContent='写下名字，放进照片，生成一张能玩的贺卡';camTargets()}
$('leave').onclick=endTry;$('makeMine').onclick=()=>{endTry();$('start').click()};
for(const [id,label] of Object.entries({bMusic:'音乐',bWish:'许愿',bWall:'翻照片',bRec:'送给 TA',bAgain:'重播',bSet:'修改',gcBtn:'读信'}))$(id).append(label);
