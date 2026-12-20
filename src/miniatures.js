// One GLB per scene, stored in the HTML. Collapse repeated primitives by geometry,
// keeping independently animated groups in their own local coordinate system.
const kits=/*MODELS*/, kitCache=new Map();
let currentKit=null;
const toyPaint=new THREE.ShaderMaterial({
  uniforms:{moon:{value:0},pulse:{value:-10},fade:{value:1},time:{value:0},tint:{value:new THREE.Color(1,1,1)}},
  vertexShader:`
  varying vec3 n;varying vec3 c;varying float groove;varying vec3 nap;varying float height;
  void main(){
    mat3 m=mat3(instanceMatrix);
    vec3 corrected=normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    n=normalize(normalMatrix*m*corrected);
    c=instanceColor;
    groove=position.y;nap=position*115.;height=instanceMatrix[3].y;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec3 n;varying vec3 c;varying float groove;varying vec3 nap;varying float height;
  uniform float fade,time,moon,pulse;uniform vec3 tint;
  void main(){
    if(fade<.995 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;
    vec3 N=normalize(n);
    float day=max(dot(N,normalize(vec3(-.51,.82,.58))),0.);
    float bounce=max(dot(N,normalize(vec3(.75,-.25,.4))),0.);
    float edge=pow(1.-abs(N.z),2.);
    bool brass=distance(c,vec3(.937,.655,.267))<.01;
    bool lamp=distance(c,vec3(1.,.863,.525))<.01;
    vec3 albedo=c;
    if(c.g>c.r*1.6 && c.g>c.b)albedo=mix(c,tint*.55,.31);
    vec3 color=albedo*(vec3(.49,.515,.61)+day*vec3(.57,.535,.46)+bounce*vec3(.125,.085,.075));
    color*=.957+.043*clamp(groove,-1.,1.);
    color+=edge*vec3(.22,.19,.18)+vec3(.12,.145,.19)*max(0.,-N.z+.16);
    float gloss=pow(max(0.,dot(N,normalize(vec3(-.38,.55,.83)))),26.);
    color+=vec3(1.,.84,.61)*gloss*(brass?.86:.18);
    if(brass)color+=vec3(1.,.84,.54)*(.34*pow(abs(sin(N.y*5.+.28)),14.)+.13*edge);
    if(c.r>.97&&c.g>.92)color=min(color,vec3(.994,.974,.95));
    if(lamp)color=vec3(1.,.822+.047*sin(time*2.),.46)+.22*max(N.z,0.);
    bool plush=(c.r>.64 && c.g<.55 && c.b<.32 && !brass) || (c.g>c.r*1.55 && c.g>c.b) || (c.b>.94&&c.r>.94);
    if(plush){
      vec3 p=fract(nap*.731);p+=dot(p,p.yzx+31.32);
      float fleece=fract((p.x+p.y)*p.z)-.5;
      float fuzz=pow(1.-abs(N.z),1.75);
      color=color*(.955+.155*fleece)+(.16+.085*fleece)*fuzz*vec3(1.,.94,.88);
    }
    if(lamp){
      float wave=exp(-abs(height+5.-pulse*5.)*1.2);
      color=mix(color+wave*vec3(.7,.9,.9),vec3(.28,.37,.55),moon);
    }else color=mix(color,color*vec3(.49,.64,.86)+.07*edge,moon);
    gl_FragColor=vec4(color,1.);
  }`
});
function packKit(source,kind){
  const fibres=new Map();
  const stage=new THREE.Group(),batches=new Map(),moving={},lights=[],smoke=[];
  source.updateMatrixWorld(true);

  source.traverse(node=>{
    if(!node.isMesh)return;
    let parent=stage,anchor=node;
    for(;anchor;anchor=anchor.parent){
      if(['WavingMitten','SantaHead','RedNose','StarTop'].includes(anchor.name))break;
    }
    if(anchor){
      if(!moving[anchor.name]){
        const pivot=new THREE.Group();
        pivot.position.setFromMatrixPosition(anchor.matrixWorld);
        stage.add(pivot);moving[anchor.name]=pivot;
      }
      parent=moving[anchor.name];
    }
    const key=parent.id+'/'+node.geometry.uuid;
    if(!batches.has(key))batches.set(key,{parent,geo:node.geometry,instances:[]});
    const mat=node.matrixWorld.clone();
    mat.elements[12]-=parent.position.x;mat.elements[13]-=parent.position.y;mat.elements[14]-=parent.position.z;
    const color=node.material.color.clone().convertLinearToSRGB();
    const plush=kind==='santa'?['fffbf4','ba142b','ca7943','bb6735','ffefcf','a6532e']:
      kind==='tree'?['175336','1b603e','ba142b']:['fffbf4','ba142b'];
    if(node.geometry.attributes.position.count===187&&plush.includes(node.material.name.slice(6))&&node.scale.x>.19&&node.scale.x<2)
      addNap(fibres,parent,mat,color);
    batches.get(key).instances.push({mat,color});
    if(node.material.name==='paint_ffdc86'||anchor?.name==='RedNose'){
      const pos=V(0,0,0).setFromMatrixPosition(node.matrixWorld);
      if(kind!=='tree'||lights.length<44)lights.push(pos);
    }
  });
  for(const {parent,geo,instances} of batches.values()){
    const inst=new THREE.InstancedMesh(geo,toyPaint,instances.length);
    instances.forEach(({mat,color},i)=>{inst.setMatrixAt(i,mat);inst.setColorAt(i,color)});
    inst.frustumCulled=false;parent.add(inst);
  }
  // One transparent draw for the warm halos.
  const halos=new THREE.BufferGeometry().setFromPoints(lights);
  const bulbs=new THREE.Points(halos,new THREE.PointsMaterial({map:glowTex,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,size:kind==='globe'?1.46:1.41,color:0xff9c43}));
  bulbs.position.z=.19;stage.add(bulbs);
  if(kind==='globe')for(let j=0;j<7;j++){
    const wisp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,color:0xf4d6c9}));
    stage.add(wisp);smoke.push(wisp);
  }
  return {stage,moving,bulbs,smoke,fur:furLayers(fibres)};
}
function chooseKit(f){
  if(currentKit)root.remove(currentKit.stage);
  currentKit=null;
  const kind=S.kind;
  if(!kitCache.has(kind)){
    const bytes=Uint8Array.from(atob(kits[kind]),v=>v.charCodeAt(0));
    kitCache.set(kind,new THREE.GLTFLoader().parseAsync(bytes.buffer,'').then(g=>packKit(g.scene,kind)));
  }
  kitCache.get(kind).then(kit=>{
    if(f!==FCUR)return;
    currentKit=kit;root.add(kit.stage);kit.stage.visible=false;
    if(kit.moving.StarTop)kit.moving.StarTop.visible=S.top==='star';
    toyPaint.uniforms.tint.value.set(S.theme.card[2]);
  }).catch(e=>console.error('3D model unavailable, using the particle formation',e));
}
function presentKit(t,dt){
  if(!currentKit)return;
  const {stage,moving,smoke,bulbs,fur}=currentKit;
  const showModel=(mode==='idle'||mode==='done'||(mode==='tree'&&tPhase>2.36));
  const target=showModel?THREE.MathUtils.smoothstep(U.uM.value,.32,.88):0;
  const u=U.uSolid;
  u.value+=(target-u.value)*(1-Math.exp(-dt*(showModel?7:14)));
  stage.visible=u.value>.018;
  if(!stage.visible)return;
  toyPaint.uniforms.time.value=t;toyPaint.uniforms.fade.value=u.value;
  const uni=toyPaint.uniforms;
  uni.moon.value+=((S.kind==='globe'?lampMode:0)-uni.moon.value)*(1-Math.exp(-dt*3));
  uni.pulse.value=S.kind==='tree'?t-magicStart:-20;
  fur.opacity=u.value*.42*(1-.62*uni.moon.value);
  const flash=S.kind==='tree'?Math.max(0,1-(t-magicStart)/3.4):0;
  bulbs.material.opacity=(.74+.16*Math.sin(2*t))*u.value*(1-uni.moon.value);
  bulbs.material.size=(S.kind==='globe'?1.46:1.41)+flash*(1.45+.7*Math.sin(t*12));
  if(S.kind==='tree')glow.scale.multiplyScalar(1+flash*.75);
  if(moving.StarTop){const s=moving.StarTop;if(s.userData.r0==null)s.userData.r0=s.rotation.y;s.rotation.y=s.userData.r0-root.rotation.y;}
  if(moving.SantaHead){
    moving.SantaHead.rotation.z=.055*Math.sin(2*t);
    moving.WavingMitten.rotation.z=Math.sin(t*3)*(.14+armBoost*.44);
    moving.RedNose.scale.setScalar(1+.08*Math.sin(4*t)+.25*armBoost);
  }
  smoke.forEach((p,i)=>{
    const a=(i/7+t*.26)%1;
    p.position.set(-2.1+.75*a+.22*Math.sin(a*6+t)*a,1.54+2.57*a,-.26);
    p.scale.setScalar(.85+1.22*a);p.material.opacity=.37*(1-a)*u.value;
  });
}

