// Original miniature set. Run from the repository root after npm install.
import fs from 'node:fs';
import vm from 'node:vm';

for(const f of ['build/three.min','examples/js/geometries/RoundedBoxGeometry','examples/js/exporters/GLTFExporter'])
  vm.runInThisContext(fs.readFileSync('node_modules/three/'+f+'.js','utf8'));
const T=globalThis.THREE;globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}};
const V=(...p)=>new T.Vector3(...p),pi=Math.PI,sin=Math.sin,cos=Math.cos;
const geometries={
  orb:new T.SphereGeometry(1,16,10),bead:new T.SphereGeometry(1,9,6),
  box:new T.BoxGeometry(),soft:new T.RoundedBoxGeometry(1,1,1,2,.13),
  round:new T.CylinderGeometry(1,1,1,16),cone:new T.CylinderGeometry(.025,1,1,16),
  bell:new T.CylinderGeometry(.54,1,1,16),ring:new T.TorusGeometry(1,.115,8,32)
};
const snow='fffbf4',shade='afc4dc',pine='124336',leaf='266450',red='ba142b',ruby='811128',gold='efa744',lit='ffdc86',wood='975031',dark='492421',coal='28161f',rose='ff9a86',milk='ffefcf';
const mats={};
function group(parent,name,x=0,y=0,z=0,s=1){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);return g;
}
function put(g,type,c,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  if(!mats[c])mats[c]=new T.MeshStandardMaterial({color:new T.Color('#'+c).convertSRGBToLinear(),roughness:c===gold?.26:.76,metalness:c===gold?.55:0});
  mats[c].name='paint_'+c;
  const m=new T.Mesh(geometries[type]||type,mats[c]);
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ');g.add(m);return m;
}
const orb=(g,c,x,y,z,w,h=w,d=w,a=0)=>put(g,w<.16?'bead':'orb',c,x,y,z,w,h,d,a);
const box=(g,c,...v)=>put(g,'box',c,...v),soft=(g,c,...v)=>put(g,'soft',c,...v);
const ring=(g,c,x,y,z,r,flat=false)=>put(g,'ring',c,x,y,z,r,r,r,0,0,flat?pi/2:0);
function stick(g,c,a,b,r){
  const vec=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5);
  const m=put(g,'round',c,...mid.toArray(),r,vec.length(),r);
  m.quaternion.setFromUnitVectors(V(0,1,0),vec.normalize());return m;
}
function line(g,c,r,pts,steps=18){
  const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
  return put(g,new T.TubeGeometry(curve,steps,r,7,false),c,0,0,0,1,1,1);
}
function bow(g,x,y,z,s,c=red){
  const p=group(g,'Ribbon',x,y,z,s);
  for(const a of [-1,1]){
    orb(p,c,a*.48,.08,0,.55,.32,.19,a*.3);
    orb(p,c===red?ruby:wood,a*.55,.02,.135,.34,.15,.08,a*.26);
    soft(p,c,a*.37,-.46,-.07,.36,1,.13,a*.52);
    box(p,gold,a*.37+a*.136,-.39,.003,.032,1,.02,a*.52);
  }
  orb(p,c===gold?red:gold,0,0,.13,.245,.26,.2);
}
function gift(g,x,y,z,s,c=red,band=gold){
  const p=group(g,'Present',x,y,z,s);
  soft(p,c,0,.43,0,1,.86,1);soft(p,c,0,.83,0,1.06,.18,1.06);
  box(p,band,0,.47,0,.15,.92,1.08);box(p,band,0,.47,0,1.08,.92,.15);
  for(const a of [-1,1])orb(p,band,a*.14,1.02,0,.2,.1,.105,a*.4);
}
function fir(g,x,y,z,s){
  const p=group(g,'FrostFir',x,y,z,s);
  put(p,'round',wood,0,.35,0,.15,.7,.15);
  for(let i=0;i<4;i++){
    const r=1-i*.19,k=.48+.63*i;
    put(p,'cone',i%2?pine:leaf,0,k+.69,0,r,1.55,r);
    put(p,'cone',snow,0,k+.94,0,r*.86,1.21,r*.86);
    for(let j=0;j<6;j++){
      const a=j*pi/3+i;
      put(p,'bead',snow,sin(a)*r*.61,k+.36,cos(a)*r*.61,r*.26,.145,r*.32,0,a);
    }
  }
}
function windowPane(g,x,y,z,s){
  const p=group(g,'WarmWindow',x,y,z,s);
  soft(p,dark,0,0,0,1.15,1.24,.17);
  soft(p,lit,0,0,.099,.91,1.03,.07);
  box(p,wood,0,0,.15,.08,1.03,.05);box(p,wood,0,0,.15,.94,.08,.05);
  soft(p,snow,0,-.61,.1,1.29,.14,.33);
}
function cottage(g,x,y,z,s,angle=0){
  const p=group(g,'GingerbreadLodge',x,y,z,s);p.rotation.y=angle;
  soft(p,wood,0,1.13,0,3.8,2.26,2.5);
  for(let j=0;j<9;j++)box(p,j%2?'a35a38':'b16b42',0,.14+j*.245,0,3.83,.229,2.51);
  for(let i=0;i<8;i++)box(p,wood,0,2.34+i*.204,0,3.8-i*.46,.21,2.45);
  for(const a of [-1,1]){
    box(p,dark,1.78*a,1.13,1.26,.15,2.26,.14);
    if(s>.55)windowPane(p,1.2*a,1.24,1.28,.76);
    const r=-a*.755;
    soft(p,dark,1.12*a,2.98,0,3.26,.28,3.16,r);
    soft(p,snow,1.12*a,3.18,0,3.4,.36,3.35,r);
    if(s>.55)for(let i=0;i<10;i++)orb(p,snow,a*(.13+.236*i),4.2-i*.222,1.55,.245,.20+.09*sin(i*4),.22);
    const side=group(p,'Side',1.92*a,1.12,0);side.rotation.y=a*pi/2;
    windowPane(side,0,0,0,.85);
  }
  windowPane(p,0,2.85,1.25,.82);
  soft(p,dark,0,.81,1.3,1.08,1.7,.19);
  soft(p,'873321',0,.8,1.4,.82,1.55,.12);
  ring(p,pine,0,1.11,1.5,.29).scale.z=.55;
  bow(p,0,1.41,1.56,.18);
  orb(p,gold,.29,.64,1.5,.064);
  if(s>.55){
    for(let i=0;i<13;i++){const a=i/12;orb(p,lit,3.3*a-1.65,2.16-.25*sin(a*pi),1.48,.063)}
  }
  box(p,wood,-1.29,3.6,-.48,.62,1.54,.63);
  soft(p,snow,-1.29,4.38,-.48,.79,.23,.84);
  for(let i=0;i<3;i++)soft(p,i%2?shade:snow,0,.28-.12*i,1.6+i*.32,1.39,.17,.37);
}
function town(g){
  // The bowl is rounded so even the underside stays within the glass.
  orb(g,shade,0,-4.24,0,4.65,1.54,4.65);
  orb(g,snow,0,-3.92,0,4.48,.9,4.48);
  orb(g,shade,.9,-2.64,-2.36,3.88,2.72,2.7);
  orb(g,snow,1.34,-2.26,-2.71,3.42,2.66,2.1);
  cottage(g,1.83,.09,-2.87,.39,-.26);
  cottage(g,3.19,-.98,-2.04,.32,-.48);
  cottage(g,-.65,-3.11,.13,1.08,.14);
  for(const p of [[-3.27,-3.38,0,1.38],[3.52,-3.46,.45,1.16],[2.34,-3.3,-.08,.87],[-4.03,-3.35,1,.74],[-2.46,-1.7,-2.69,1.1],[.42,-.07,-3.41,.62],[2.91,-.41,-2.8,.73],[4.1,-1.5,-1.88,.77]])fir(g,...p);
  for(let i=0;i<26;i++){
    const a=i*2.4,r=3.72+.32*cos(9*i);
    if(!(r*cos(a)>2.5&&r*sin(a)>-.06&&r*sin(a)<1.99))orb(g,snow,r*sin(a),-3.53+.12*sin(i),r*cos(a),.68,.31,.59);
  }
  orb(g,'6293b8',1.05,-3.36,3.15,1.11,.207,1.31);
  for(let i=0;i<9;i++){
    const x=i*.305-.18,h=-2.94+.36*sin(i*pi/8);
    box(g,wood,x,h,3.22,.30,.17,1.13,.42*cos(i*pi/8));
    if(i%2===0)for(const z of [2.68,3.76]){
      put(g,'round',dark,x,h+.27,z,.079,.68,.079);
      orb(g,snow,x,h+.62,z,.12,.085,.115);
    }
  }
  for(const z of [2.68,3.76])line(g,wood,.061,[[-.18,-2.45,z],[1.04,-2.09,z],[2.26,-2.45,z]]);
  // Snowman with a knitted hat and scarf.
  const p=group(g,'Snowman',-2.25,-3.24,2.31,.82);
  orb(p,snow,0,.72,0,.76,.84,.74);orb(p,snow,0,1.77,0,.67);
  orb(p,red,0,2.22,0,.65,.43,.64);ring(p,ruby,0,2.11,0,.65,true);
  orb(p,snow,.24,2.63,0,.16);ring(p,red,0,1.25,0,.59,true).scale.y=1.27;
  soft(p,red,.28,.95,.61,.23,.72,.16,.27);
  for(const a of [-1,1]){
    orb(p,coal,a*.24,1.82,.62,.06);
    orb(p,rose,a*.38,1.67,.55,.104,.07,.037);
    stick(p,wood,[a*.59,.94,0],[a*1.04,1.38,0],.046);
  }
  put(p,'cone','fa772b',0,1.69,.78,.092,.36,.092,0,.45,pi/2);
  for(let i=0;i<2;i++)orb(p,coal,0,.46+i*.4,.73,.072);
  gift(g,-1.13,-3.34,3.06,.62);gift(g,-.63,-3.3,2.8,.42,pine);
  for(const x of [1.83,-3.7]){
    const y=-3.3,z=1.92;
    put(g,'round',dark,x,y+.91,z,.067,1.82,.067);
    put(g,'bell',lit,x,y+2,z,.237,.45,.237);
    put(g,'cone',dark,x,y+2.37,z,.37,.34,.37);
    put(g,'round',gold,x,y+1.76,z,.24,.08,.24);
    orb(g,snow,x,y+2.45,z,.19,.112,.19);
  }
}
function tree(g){
  orb(g,snow,0,-5.07,0,4.67,.44,4.25);
  put(g,'round',wood,0,-4.15,0,.62,2,.62);
  for(let k=0;k<7;k++){
    const r=4.15-k*.51,y=-3.24+k*1.27;
    put(g,'cone',pine,0,y+(k===6?.49:1.12),0,r*.91,k===6?1.63:3.6,r*.91);
    const count=14-k;
    for(let j=0;j<count;j++){
      const a=j*2*pi/count+k*.64,reach=r*.68;
      const m=put(g,'orb',k%2?'175336':'1b603e',sin(a)*reach,y+.2+.12*cos(j*4),cos(a)*reach,r*.252,.71,r*.42,0,a,.56);
      if((j+k)%3!==0)put(g,'orb',snow,sin(a)*r*.81,m.position.y+.38,cos(a)*r*.81,r*.225,.142,r*.29,0,a,.52);
    }
    if(k>5)continue;
    if(k%2===0)for(let i=0;i<76;i++){
      const a=i*pi/38,y1=.54*cos(3*a)-.21,r1=r*1.07-.27*y1;
      orb(g,milk,sin(a)*r1,y+y1,cos(a)*r1,.087);
    }
    const chain=[];
    for(let j=0;j<=48;j++){
      const a=j*pi/24,dy=.38*cos(4*a+k),rho=r*1.02-.31*dy;
      const p=[rho*sin(a),y+dy-.04,rho*cos(a)];
      chain.push(p);
      if(j%3===0&&j<48)orb(g,lit,...p,.116);
      if(j%6===1){
        stick(g,gold,p,[p[0],p[1]-.23,p[2]],.024);
        orb(g,j%12===1?red:gold,p[0],p[1]-.38,p[2],.24,.3,.24);
        orb(g,gold,p[0],p[1]-.116,p[2],.091);
      }
    }
    line(g,gold,.034,chain,64);
  }
  for(const a of [0,pi]){
    const p=group(g,'CrownBow',0,4.8,cos(a)*1.02);
    p.rotation.y=a;bow(p,0,0,0,1.4);
  }
  // Faceted gold topper with raised front and back.
  const pts=[];
  for(let i=0;i<10;i++){
    const v=k=>[sin(k*pi/5)*(k%2?.51:1),cos(k*pi/5)*(k%2?.51:1),0];
    pts.push(0,0,.36,...v(i+1),...v(i),0,0,-.36,...v(i),...v(i+1));
  }
  const star=new T.BufferGeometry();star.setAttribute('position',new T.Float32BufferAttribute(pts,3));star.computeVertexNormals();
  put(g,star,gold,0,6.27,0,1.12,1.12,1).name='StarTop';
  for(const [x,z,s,c] of [[-1.91,3.24,1.42,red],[-.48,3.82,1.06,milk],[1.68,3.04,1.18,pine],[2.8,2.82,.75,red],[.96,-3.55,1.45,red],[-.55,-3.63,1,milk]])gift(g,x,-4.99,z,s,c,c===milk?red:gold);
}
function sleigh(g){
  orb(g,snow,0,-5.16,0,6.53,.52,3.15);
  orb(g,shade,-3.32,-4.683,1.16,1.78,.07,.83);orb(g,shade,2,-4.72,.43,3.58,.077,1.3);
  // Curved runners and the sleigh's lacquered body.
  for(const z of [-.96,.96]){
    line(g,gold,.126,[[-1.24,-3.89,z],[-1.86,-4.05,z],[-1.68,-4.66,z],[.2,-4.72,z],[4.65,-4.72,z],[5.56,-4.55,z],[5.9,-4.04,z]]);
    for(const x of [.21,3.68])stick(g,gold,[x,-4.72,z],[x+.41,-3.59,z],.128);
    const shape=new T.Shape();shape.moveTo(-1,-2.11);shape.quadraticCurveTo(.34,-2.72,2,-2.38);
    shape.bezierCurveTo(3.4,-2.11,3.9,-.6,5.86,-1.43);
    shape.quadraticCurveTo(5.19,-1.87,5.06,-3.22);
    shape.quadraticCurveTo(4.82,-3.89,4.06,-3.89);shape.lineTo(.26,-3.89);shape.quadraticCurveTo(-.79,-3.56,-1,-2.11);
    put(g,new T.ExtrudeGeometry(shape,{depth:.1,bevelSize:.09,bevelThickness:.09,bevelSegments:2,curveSegments:9}),red,0,0,z,1,1,1);
    for(const dz of [-.14,.24])line(g,gold,.106,[[-1,-2.1,z+dz],[.45,-2.42,z+dz],[2,-2.38,z+dz],[4.4,-1.22,z+dz],[5.85,-1.43,z+dz]]);
    stick(g,gold,[.21,-3.9,z],[4.41,-3.9,z],.1);
  }
  soft(g,ruby,2.32,-3.01,0,5.5,1.4,2);
  gift(g,4.24,-2.28,-.13,1.8,pine);gift(g,4.91,-1.22,-.1,1.1,'f07c81');gift(g,3.68,-.8,0,.94,milk,red);
  bow(g,3.88,-2.54,1.31,.8,gold);
  const s=group(g,'FatherChristmas',1.35,-2.34,0);
  orb(s,red,0,1.11,0,1.67,1.78,1.19);
  orb(s,coal,0,.73,0,1.69,.31,1.22);
  soft(s,gold,0,.73,1.24,.62,.52,.095);box(s,coal,0,.73,1.31,.39,.28,.06);
  for(const a of [-1,1]){
    orb(s,coal,a*.71,.03,1.33,.51,.53,.56);
    orb(s,snow,a*.65,.31,1.28,.53,.24,.46);
  }
  const h=group(s,'SantaHead',0,3.26,0);
  orb(h,snow,0,-.43,0,1.68,1.56,1.26);
  orb(h,'ffca9d',0,.05,.4,1.47,1.26,1.12);
  orb(h,red,0,1.02,0,1.61,1.12,1.24);
  orb(h,red,.95,1.52,0,1.23,.55,.68,-.21);
  orb(h,snow,2.18,1.28,0,.57);
  for(let i=0;i<22;i++){
    const a=i*pi/11;
    orb(h,snow,1.51*sin(a),.79+.06*cos(3*a),1.19*cos(a),.36,.34,.34);
  }
  for(const a of [-1,1]){
    orb(h,coal,a*.63,.14,1.411,.115,.153,.096);
    orb(h,snow,a*.63-.03,.213,1.49,.039);
    orb(h,rose,a*.96,-.16,1.28,.25,.14,.067);
    orb(h,snow,a*.62,.45,1.43,.295,.104,.093,-a*.18);
    orb(h,snow,a*1.45,-.021,.61,.33,.51,.44);
    for(let i=0;i<5;i++){
      const t=i*.34;
      orb(h,snow,a*1.32*cos(t),-.58-1.03*sin(t),.92+.23*sin(t),.437,.48,.51);
    }
    orb(h,snow,a*.47,-.47,1.6,.58,.246,.26,a*.18);
  }
  orb(h,coal,0,-.695,1.51,.29,.25,.141);orb(h,rose,0,-.82,1.62,.17,.079,.056);
  orb(h,'ff986c',0,-.19,1.62,.315,.207,.219);
  const hand=group(s,'WavingMitten',-1.23,1.67,.2);
  orb(hand,red,-.52,.48,.1,.48,1.04,.49,.67);
  orb(hand,snow,-1.01,1.04,.16,.53,.24,.46,.53);
  orb(hand,dark,-1.26,1.52,.22,.45,.61,.44,.45);
  orb(hand,dark,-.89,1.56,.38,.202,.3,.2,-.56);
  orb(s,red,1.43,1.28,.19,.55,1.05,.56,.28);
  orb(s,snow,1.56,.87,.65,.54,.25,.57);
  orb(s,dark,1.6,.47,.91,.46,.5,.44);
  // Reindeer, harness, velvet red nose and paired branching antlers.
  const d=group(g,'Reindeer',-3.48,-4.88,1.15);d.rotation.y=.26;
  orb(d,'bb6735',.18,1.63,0,1.57,1.09,.91);
  orb(d,milk,-.31,1.42,.494,.87,.78,.48);
  for(const x of [-.82,1.07])for(const z of [-.5,.5]){
    orb(d,'bb6735',x+z*.23,.77,z,.343,.88,.364);
    orb(d,dark,x+z*.23,.26,z,.37,.352,.408);
  }
  const face=group(d,'Rudolph',-.76,3.07,.36);
  face.rotation.y=-.19;
  orb(face,'ca7943',0,0,0,1.46,1.4,1.14);
  for(const a of [-1,1]){
    orb(face,'a6532e',a*1.35,.42,0,.39,.62,.29,-a*1.11);
    orb(face,rose,a*1.43,.45,.19,.23,.37,.15,-a*1.11);
    orb(face,coal,a*.61,.078,1.017,.13,.194,.136);
    orb(face,snow,a*.61-.03,.155,1.126,.047);
    orb(face,rose,a*.97,-.23,.858,.26,.168,.101);
    for(const [x,y,u,v] of [[.59,.92,.84,1.94],[.76,1.53,1.37,1.91],[.83,1.76,.53,2.23],[1.26,1.84,1.27,2.18]]){
      stick(face,'804124',[a*x,y,-.1],[a*u,v,-.1],.135);orb(face,'804124',a*u,v,-.1,.142);
    }
  }
  orb(face,milk,0,-.5,.77,.99,.694,.686);
  orb(face,'e21b28',0,-.216,1.48,.375,.31,.33).name='RedNose';
  orb(face,snow,-.095,-.12,1.766,.076,.05,.035);
  line(face,dark,.036,[[-.25,-.659,1.407],[0,-.78,1.41],[.25,-.659,1.407]]);
  orb(d,red,-.63,1.96,.11,1.05,.226,.97);
  orb(d,gold,-.57,1.69,1.08,.256);
  line(g,red,.098,[[-3.08,-2.79,2.03],[-1.89,-3.42,2.19],[-.64,-2.41,1.54],[.6,-1.79,1.35]]);
  for(const x of [-5.76,5.76]){
    put(g,'round',gold,x,.51,-1.66,.079,11.05,.079);
    orb(g,gold,x,6.06,-1.66,.26);bow(g,x,5.09,-1.52,.54);
  }
  line(g,gold,.034,[[-5.75,5.97,-1.66],[0,5.44,-1.66],[5.75,5.97,-1.66]]);
  for(let i=-5;i<=5;i++)orb(g,lit,i,5.35+.016*i*i,-1.63,.12);
}
fs.mkdirSync('assets/models',{recursive:true});
for(const [name,fn] of Object.entries({globe:town,tree,santa:sleigh})){
  const scene=new T.Scene();scene.name=name;fn(scene);
  let count=0,tris=0;
  scene.traverse(o=>{if(o.isMesh){count++;tris+=(o.geometry.index||o.geometry.attributes.position).count/3}});
  const bytes=await new T.GLTFExporter().parseAsync(scene,{binary:true});
  fs.writeFileSync('assets/models/'+name+'.glb',Buffer.from(bytes));
  console.log(name,count,'parts',tris,'triangles',bytes.byteLength,'bytes');
}
