// Short, combed fibres attached in local space so the nap follows the animated parts.
function addNap(targets,parent,mat,color){
  if(!targets.has(parent))targets.set(parent,{pos:[],rgb:[]});
  const {pos,rgb}=targets.get(parent);
  const axis=V(0,0,0).setFromMatrixScale(mat);
  const count=Math.min(isMobile?970:1800,Math.floor((axis.x*axis.y+axis.x*axis.z+axis.y*axis.z)*(isMobile?225:450)));
  const normal=new THREE.Matrix3().getNormalMatrix(mat);
  const a=V(0,0,0),b=V(0,0,0);
  for(let i=0;i<count;i++){
    const y=1-2*(i+.5)/count,r=Math.sqrt(1-y*y),phi=i*2.399963;
    a.set(Math.cos(phi)*r,y,Math.sin(phi)*r);
    b.copy(a).applyNormalMatrix(normal);
    const tone=.69+.22*b.y+.18*b.z+.17*Math.sin(i*47.3);
    a.multiplyScalar(.978).applyMatrix4(mat);
    b.multiplyScalar(.039+.014*Math.cos(phi*7));b.y-=.022;b.x+=.013*Math.sin(i*8);b.add(a);
    pos.push(a.x,a.y,a.z,b.x,b.y,b.z);
    rgb.push(color.r*tone,color.g*tone,color.b*tone,color.r*tone+.12,color.g*tone+.095,color.b*tone+.08);
  }
}
function furLayers(targets){
  const fur=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.35,depthWrite:false});
  for(const [parent,data] of targets){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(data.rgb,3));
    parent.add(new THREE.LineSegments(g,fur));
  }
  return fur;
}
let lampMode=0,magicStart=-20;
function magicLabel(){
  $('magic').textContent=S.kind==='globe'?(lampMode?'☀ 点亮小镇':'☾ 看月光雪夜'):S.kind==='tree'?'✦ 点亮许愿树':'✦ 收一份小礼物';
}
$('magic').onclick=()=>{
  if(mode!=='done')return;
  magicStart=clock.elapsedTime;
  if(S.kind==='globe'){lampMode=1-lampMode;shake(.8);magicLabel()}
  else if(S.kind==='tree'){wave=-6;burstAt(V(0,6.4,0),140,4)}
  else {
    armBoost=1.4;
    const ribbon=$('tinyGift');
    ribbon.querySelector('span').textContent=RAND[Math.floor(Math.random()*RAND.length)];
    ribbon.classList.remove('unwrap');void ribbon.offsetWidth;ribbon.classList.add('unwrap');
    clearTimeout(ribbon._t);ribbon._t=setTimeout(()=>ribbon.classList.remove('unwrap'),3500);
  }
  if(S.music)chime();
};
