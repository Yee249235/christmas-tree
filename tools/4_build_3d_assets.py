import numpy as np,cv2,base64,json
from PIL import Image
rng=np.random.default_rng(7)
def load(f):return np.array(Image.open(f).convert('RGBA')).astype(np.float32)
def cloud(im,n,D=26,back=.3,edge=.18):
    a=im[:,:,3];m=(a>140).astype(np.uint8)
    dist=cv2.distanceTransform(m,cv2.DIST_L2,5);dm=dist.max()
    ys,xs=np.where(m>0);w=np.ones(len(xs))
    edgepix=dist[ys,xs]<2.5;w[edgepix]*=1+edge*20
    w/=w.sum();idx=rng.choice(len(xs),n,p=w)
    x=xs[idx]+rng.uniform(-.5,.5,n);y=ys[idx]+rng.uniform(-.5,.5,n)
    dep=np.sqrt(np.clip(dist[ys[idx],xs[idx]]/dm,0,1))*D
    side=np.where(rng.random(n)<back,-1,1)
    z=dep*side
    col=im[ys[idx],xs[idx],:3]
    col=np.where(side[:,None]<0,col*.55,col)
    out=np.stack([np.clip(x,0,255),np.clip(y,0,255),np.clip(z+128,0,255),col[:,0],col[:,1],col[:,2]],1).astype(np.uint8)
    return base64.b64encode(out.tobytes()).decode()
A={}
santa=load('assets/source/fluent/santa_claus_3d_light.png')
deer=load('assets/source/fluent/deer_3d.png')
# rudolph nose: leftmost opaque pixel in head band
band=deer[40:120,:,3]>140;ys,xs=np.where(band);i=np.argmin(xs);nx,ny=xs[i]+5,ys[i]+40
cv2.circle(deer,(int(nx),int(ny)),7,(235,30,40,255),-1)
cv2.circle(deer,(int(nx-2),int(ny-2)),2,(255,190,190,255),-1)
house=load('assets/source/fluent/house_3d.png')
r,g,b,a=[house[:,:,k] for k in range(4)]
grass=(g>r+25)&(g>b)&(a>100);house[grass,:3]=[235,243,255]
win=(b>r+60)&(b>g+10)&(a>100);house[win,:3]=[255,210,110]
roof=(r>g+60)&(r>b+60)&(a>100)
above=np.zeros_like(roof)
for k in range(1,9):above|=np.roll(a,k,axis=0)<60
house[roof&above,:3]=[245,248,255]
A['santa']=cloud(santa,5200,D=30);A['deer']=cloud(deer,3600,D=18)
A['sled']=cloud(load('assets/source/fluent/sled_3d.png'),1500,D=10);A['gift']=cloud(load('assets/source/fluent/wrapped_gift_3d.png'),900,D=22)
A['house']=cloud(house,3600,D=22);A['tree']=cloud(load('assets/source/fluent/christmas_tree_3d.png'),2400,D=22);A['snowman']=cloud(load('assets/source/fluent/snowman_3d.png'),2000,D=26)
A['nose']=[int(nx),int(ny)]
open('assets/assets.json','w').write(json.dumps(A))
print({k:len(v) if isinstance(v,str) else v for k,v in A.items()})
# ---- color + depth maps for smooth puffy meshes ----
import io
def png64(arr,mode):
    b=io.BytesIO();Image.fromarray(arr.astype(np.uint8),mode).save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def depthmap(im):
    m=(im[:,:,3]>140).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5);d=np.sqrt(np.clip(d/d.max(),0,1))
    d=cv2.GaussianBlur(d,(0,0),2.2)*m;return (d/d.max()*255)
M={}
for name,im in [('santa',santa),('deer',deer),('sled',load('assets/source/fluent/sled_3d.png')),('gift',load('assets/source/fluent/wrapped_gift_3d.png')),('house',house),('tree',load('assets/source/fluent/christmas_tree_3d.png')),('snowman',load('assets/source/fluent/snowman_3d.png'))]:
    M[name]={'c':png64(im,'RGBA'),'d':png64(depthmap(im),'L')}
A['maps']=M
open('assets/assets.json','w').write(json.dumps(A))
print(sum(len(v['c'])+len(v['d']) for v in M.values())//1024,'KB maps')
