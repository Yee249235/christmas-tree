/* ===== particle formations: tree / globe village / santa & reindeer ===== */
const FORM=(function(){
let _s=1;
function seed(n){_s=n;}
function R(){_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const rr=(a,b)=>a+R()*(b-a);
const L=new THREE.Vector3(-.45,.6,.68).normalize();
const tmpC=new THREE.Color();
function F(){return{P:[],C:[],S:[],G:[],T:[],glow:null,glowCol:'#ffe48a',top:0};}
function add(f,x,y,z,c,size,grp,ty){f.P.push(x,y,z);f.C.push(c.r,c.g,c.b);f.S.push(size);f.G.push(grp||0);f.T.push(ty||0);}
function shadeC(hex,nx,ny,nz,k){const d=Math.max(0,nx*L.x+ny*L.y+nz*L.z);tmpC.set(hex).multiplyScalar((k||1)*(.42+.62*d));return tmpC;}
// surface of ellipsoid; fn(x,y,z,nx,ny,nz) -> hex|null
function ellip(f,cx,cy,cz,rx,ry,rz,n,fn,size,grp,ty){
  let k=0,tries=0;while(k<n&&tries<n*8){tries++;
    const u=rr(-1,1),a=R()*6.2832,s=Math.sqrt(1-u*u),dx=s*Math.cos(a),dy=u,dz=s*Math.sin(a);
    const x=cx+dx*rx,y=cy+dy*ry,z=cz+dz*rz;let nx=dx/rx,ny=dy/ry,nz=dz/rz;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
    const h=fn(x,y,z,nx,ny,nz);if(h==null)continue;
    add(f,x+nx*rr(-.02,.02),y,z+nz*rr(-.02,.02),shadeC(h,nx,ny,nz),size*rr(.7,1.2),grp,ty);k++;}
}
function cyl(f,p0,p1,r0,r1,n,fn,size,grp,ty){
  const ax=new THREE.Vector3().subVectors(p1,p0),len=ax.length();ax.normalize();
  const t1=new THREE.Vector3(1,0,0);if(Math.abs(ax.x)>.9)t1.set(0,0,1);const u=new THREE.Vector3().crossVectors(ax,t1).normalize(),v=new THREE.Vector3().crossVectors(ax,u);
  for(let i=0;i<n;i++){const t=R(),a=R()*6.2832,r=r0+(r1-r0)*t,ca=Math.cos(a),sa=Math.sin(a);
    const nx=u.x*ca+v.x*sa,ny=u.y*ca+v.y*sa,nz=u.z*ca+v.z*sa;
    const x=p0.x+ax.x*len*t+nx*r,y=p0.y+ax.y*len*t+ny*r,z=p0.z+ax.z*len*t+nz*r;
    const h=fn?fn(x,y,z,t,nx,ny,nz):'#fff';if(h==null)continue;add(f,x,y,z,shadeC(h,nx,ny,nz),size*rr(.7,1.2),grp,ty);}
}
function line(f,p0,p1,n,hex,size,j,grp,ty){for(let i=0;i<n;i++){const t=R();tmpC.set(hex).multiplyScalar(rr(.8,1.1));
  add(f,p0.x+(p1.x-p0.x)*t+rr(-j,j),p0.y+(p1.y-p0.y)*t+rr(-j,j),p0.z+(p1.z-p0.z)*t+rr(-j,j),tmpC,size*rr(.7,1.2),grp,ty);}}
function box(f,cx,cy,cz,sx,sy,sz,n,fn,size,ty){
  const A=[sy*sz,sy*sz,sx*sz,sx*sz,sx*sy,sx*sy],tot=A.reduce((a,b)=>a+b);
  for(let i=0;i<n;i++){let r=R()*tot,fi=0;while(r>A[fi]){r-=A[fi];fi++;}
    let x=rr(-.5,.5),y=rr(-.5,.5),z=rr(-.5,.5),nx=0,ny=0,nz=0;
    if(fi<2){x=fi?.5:-.5;nx=fi?1:-1;}else if(fi<4){y=fi===3?.5:-.5;ny=fi===3?1:-1;}else{z=fi===5?.5:-.5;nz=fi===5?1:-1;}
    const h=fn(x,y,z,nx,ny,nz);if(h==null)continue;add(f,cx+x*sx,cy+y*sy,cz+z*sz,shadeC(h,nx,ny,nz),size*rr(.7,1.2),0,ty);}
}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function xform(f,from,fn){for(let i=from*3;i<f.P.length;i+=3){const o=fn(f.P[i],f.P[i+1],f.P[i+2]);f.P[i]=o[0];f.P[i+1]=o[1];f.P[i+2]=o[2];}}
function topper(f,kind,cx,cy,cz,sc,hex,n){
  for(let i=0;i<n;i++){let x,y,q=R();
    if(kind==='star'){const k=Math.floor(R()*10),A=i=>Math.PI/2+i*Math.PI/5,Rr=i=>i%2?.42:1;x=Math.cos(A(k))*Rr(k)*(1-q)+Math.cos(A(k+1))*Rr(k+1)*q;y=Math.sin(A(k))*Rr(k)*(1-q)+Math.sin(A(k+1))*Rr(k+1)*q;}
    else if(kind==='heart'){const t=R()*6.283;x=16*Math.pow(Math.sin(t),3)/16;y=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16+.1;if(R()<.25){const s=R()*.85;x*=s;y=(y-.1)*s+.1;}}
    else if(kind==='flake'){const arm=Math.floor(R()*6),a=arm*Math.PI/3+Math.PI/2;let px,py;if(R()<.55){px=0;py=q*1.1;}else{const b=R()<.5?.5:.8,s=R()<.5?1:-1,l=rr(0,.32);px=s*l*.8;py=b+l*.6;}x=Math.cos(a)*py-Math.sin(a)*px;y=Math.sin(a)*py+Math.cos(a)*px;}
    else{const t=R()*6.283;if(R()<.55){x=Math.cos(t);y=Math.sin(t);if(Math.hypot(x-.42,y-.18)<.82){i--;continue;}}else{x=.42+Math.cos(t)*.82;y=.18+Math.sin(t)*.82;if(Math.hypot(x,y)>1){i--;continue;}}}
    tmpC.set(hex).offsetHSL(0,0,rr(-.05,.1));add(f,x*sc*1.05+cx,y*sc*1.05+cy,cz+rr(-.04,.04),tmpC,rr(.9,1.6)*Math.max(.6,sc),0,4);}
}

/* ---------------- TREE ---------------- */
function tree(th,topKind,N){
  seed(11);const f=F(),k=N/15000,H=11,BASE=-5,Rd=4.3;
  for(let arm=0;arm<3;arm++)for(let i=0,n=1500*k;i<n;i++){const t=Math.pow(R(),.85),y=BASE+t*H,r=(1-t)*Rd+.05,an=t*6.2*Math.PI*2+arm*Math.PI*2/3,j=.12;
    tmpC.set(th.str[arm]).offsetHSL(rr(-.02,.02),0,rr(-.08,.12));add(f,Math.cos(an)*r+rr(-j,j),y+rr(-j,j),Math.sin(an)*r+rr(-j,j),tmpC,rr(.6,1.3),0,0);}
  for(let i=0,n=6000*k;i<n;i++){const t=Math.pow(R(),.7),y=BASE+t*H,layer=(t*7)%1,mr=(1-t)*Rd*(.78+.28*layer),r=mr*Math.sqrt(R()),a=R()*6.283,fo=th.fol;
    const h=fo.grad?fo.grad[0]+(fo.grad[1]-fo.grad[0])*t+rr(0,.04):rr(fo.h[0],fo.h[1]);tmpC.setHSL(h,rr(fo.s[0],fo.s[1]),rr(fo.l[0],fo.l[1]));add(f,Math.cos(a)*r,y,Math.sin(a)*r,tmpC,rr(.5,1),0,1);}
  for(let i=0,n=230*k;i<n;i++){const t=Math.pow(R(),.8)*.92,y=BASE+t*H,r=(1-t)*Rd*.95,a=R()*6.283;tmpC.set(th.orn[i%th.orn.length]);add(f,Math.cos(a)*r,y,Math.sin(a)*r,tmpC,rr(2.2,3.6),0,2);}
  for(let i=0,n=1700*k;i<n;i++){const a=R()*6.283,r=Rd*rr(.9,2.1);tmpC.set(th.gr[R()<.5?0:1]).multiplyScalar(rr(.4,.9));add(f,Math.cos(a)*r,BASE-.25+rr(-.05,.05),Math.sin(a)*r,tmpC,rr(.3,.8),0,3);}
  const TOP=BASE+H+.55;topper(f,topKind,0,TOP,0,1,th.top,700*k);
  f.glow=[0,TOP,0];f.glowCol=th.top;f.spin=1;return f;
}

/* ---------- inflated point clouds from 3D artwork (Fluent Emoji, MIT, Microsoft) ---------- */
const CL={};function cl(name){if(!CL[name]){const s=atob(ASSETS[name]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);CL[name]=a;}return CL[name];}
const DEP={santa:30,deer:18,sled:10,gift:22,house:22,tree:22,snowman:26};
function place(f,name,o){(f.meshes=f.meshes||[]).push({name,D:DEP[name],o:{x:o.x,y:o.y,z:o.z||0,S:o.S,ry:o.ry||0,flip:!!o.flip,pivot:name==='santa'}});const a=cl(name),n=a.length/6,S=o.S,keep=o.frac||1,br=o.br||.62,c=Math.cos(o.ry||0),sn=Math.sin(o.ry||0),fx=o.flip?-1:1;
  for(let i=0;i<n;i++){if(keep<1&&R()>keep)continue;const px=a[i*6],py=a[i*6+1],pz=a[i*6+2]-128;
    let x=(px-128)/256*S*fx,y=(255-py)/256*S,z=pz/256*S;const X=x*c+z*sn,Z=-x*sn+z*c;
    tmpC.setRGB(a[i*6+3]/255*br,a[i*6+4]/255*br,a[i*6+5]/255*br);
    const g=o.grp?o.grp(px,py):0;add(f,o.x+X,o.y+y,(o.z||0)+Z,tmpC,rr(o.s0||.5,o.s1||.78),g,o.ty||6);}}
function worldOf(o,px,py){const S=o.S,c=Math.cos(o.ry||0),sn=Math.sin(o.ry||0),x=(px-128)/256*S*(o.flip?-1:1);return[o.x+x*c,o.y+(255-py)/256*S,(o.z||0)-x*sn];}

/* ---------------- SNOW GLOBE VILLAGE ---------------- */
function village(th,topKind,N){
  seed(23);const f=F(),k=N/15000;
  for(let i=0,n=2600*k;i<n;i++){const r=4.3*Math.sqrt(R()),a=R()*6.283,y=-4.55+.55*(1-(r/4.3)**2)+rr(-.04,.04);tmpC.set(R()<.7?'#eaf4ff':'#cfe3ff').multiplyScalar(rr(.4,.75));add(f,Math.cos(a)*r,y,Math.sin(a)*r,tmpC,rr(.4,.9),0,3);}
  const fr_=Math.min(1,N/15000*1.05);
  place(f,'house',{x:-.5,y:-4.3,z:-.4,S:4.4,frac:fr_,br:.66});
  const T={x:2.35,y:-4.25,z:-1.0,S:3.8,frac:fr_,br:.66};place(f,'tree',T);
  place(f,'snowman',{x:-2.7,y:-4.3,z:1.2,S:2.9,frac:fr_,br:.64,ry:.25});
  while(f.S.length<N){const r=5.7*Math.cbrt(R()),a=R()*6.283,c=Math.acos(rr(-1,1)),y=r*Math.cos(c);if(y<-3.8)continue;tmpC.set(R()<.6?'#ffffff':th.str[0]).multiplyScalar(rr(.25,.6));
    add(f,r*Math.sin(c)*Math.cos(a),y,r*Math.sin(c)*Math.sin(a),tmpC,rr(.25,.6),0,5);}
  f.glow=worldOf(T,128,28);f.glowCol='#ffe48a';f.glowScale=.45;f.spin=0;f.sway=.45;return f;
}

/* ---------------- SANTA ON A SLEIGH WITH RUDOLPH ---------------- */
function santa(th,topKind,N){
  seed(37);const f=F(),k=N/15000,fr_=Math.min(1,N/15000*1.08);
  const D={x:-4.0,y:-5.15,z:.3,S:5.4,frac:fr_,br:.64,ry:-.12,grp:(x,y)=>Math.hypot(x-ASSETS.nose[0],y-ASSETS.nose[1])<10?3:0};place(f,'deer',D);
  const SL={x:1.6,y:-5.05,z:.2,S:6.0,frac:fr_,br:.6};
  const SA={x:1.85,y:-2.05,z:-.55,S:4.6,frac:fr_,br:.66,grp:()=>1};place(f,'santa',SA);
  place(f,'sled',SL);
  place(f,'gift',{x:-.25,y:-2.35,z:.75,S:2.0,frac:fr_,br:.62,ry:.3});
  place(f,'gift',{x:3.85,y:-2.35,z:.55,S:1.7,frac:fr_*.8,br:.6,ry:-.3});
  // golden reins with bells
  const a=V(-2.65,-2.9,.35),b=V(-1.0,-3.55,.3);for(let i=0;i<220*k;i++){const t=R(),p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*.35;tmpC.set('#ffd98a').multiplyScalar(rr(.6,1));add(f,p.x+rr(-.03,.03),p.y+rr(-.03,.03),p.z,tmpC,rr(.45,.75),0,0);}
  [.25,.5,.75].forEach(t=>{const p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*.35+.12;ellip(f,p.x,p.y,p.z,.1,.1,.1,25,()=>'#ffd24a',.8);});
  for(let i=0,n=1500*k;i<n;i++){const an=R()*6.283,r=Math.sqrt(R()),x=Math.cos(an)*r*7.6,z=Math.sin(an)*r*3.4;tmpC.set('#e8f2ff').multiplyScalar(rr(.3,.65));add(f,x,-5.1+rr(-.04,.04),z+.3,tmpC,rr(.3,.8),0,3);}
  while(f.S.length<N){const x=rr(-12,12),y=rr(-2,9),z=rr(-10,-2);tmpC.set(R()<.7?'#ffffff':th.str[0]).multiplyScalar(rr(.2,.5));add(f,x,y,z,tmpC,rr(.2,.55),0,5);}
  f.pivot=worldOf(SA,128,250);f.armAmp=.07;
  f.glow=worldOf(D,ASSETS.nose[0],ASSETS.nose[1]);f.glowCol='#ff3a3a';f.glowScale=.42;f.spin=0;f.sway=.38;return f;
}
function fit(f,N){ // trim/pad to exactly N
  const n=f.S.length;
  if(n>N){const idx=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
    const keep=idx.slice(0,N).sort((a,b)=>a-b),g={P:[],C:[],S:[],G:[],T:[]};
    keep.forEach(i=>{g.P.push(f.P[i*3],f.P[i*3+1],f.P[i*3+2]);g.C.push(f.C[i*3],f.C[i*3+1],f.C[i*3+2]);g.S.push(f.S[i]);g.G.push(f.G[i]);g.T.push(f.T[i]);});
    Object.assign(f,g);}
  while(f.S.length<N){add(f,rr(-10,10),rr(-5,10),rr(-12,-4),tmpC.set('#ffffff').multiplyScalar(rr(.15,.4)),rr(.2,.5),0,5);}
  return f;
}
return {build(kind,th,topKind,N){const f=kind==='globe'?village(th,topKind,N):kind==='santa'?santa(th,topKind,N):tree(th,topKind,N);return fit(f,N);}};
})();
