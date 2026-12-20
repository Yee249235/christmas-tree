import numpy as np,cv2,os,glob
from PIL import Image,ImageDraw
from scipy import ndimage
for f in glob.glob('build/stk/items/*'):os.remove(f)
out=[]
def comps(rgba,mask,prefix,dil=5,minar=2500):
    md=cv2.dilate(mask.astype(np.uint8),np.ones((dil,dil),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(md)
    k=0
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar<minar: continue
        sub=rgba[y:y+h,x:x+w].copy();mm=(lab[y:y+h,x:x+w]==i)
        sub[:,:,3]=np.where(mm,sub[:,:,3],0)
        nm=f'{prefix}_{k:02d}';k+=1;Image.fromarray(sub).save(f'build/stk/items/{nm}.png');out.append(nm)
# sheets 0 and 2 from rembg
for s in (0,2):
    im=np.array(Image.open(f'build/stk/sheet{s}.png'));comps(im,im[:,:,3]>40,f's{s}',dil=3)
# sheet 1: white background threshold
src=np.array(Image.open('assets/source/sticker-sheet-2.jpg').convert('RGB')).astype(np.int16)
d=np.abs(src-255).max(axis=2)
fg=d>18
fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
fg=ndimage.binary_fill_holes(fg)
fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
alpha=cv2.GaussianBlur((fg*255).astype(np.uint8),(3,3),0)
rgba=np.dstack([src.astype(np.uint8),alpha])
comps(rgba,fg>0,'s1',dil=3)
print(len(out))
ims=[Image.open(f'build/stk/items/{n}.png') for n in out]
cols=10;sz=120;rows=(len(ims)+cols-1)//cols
W=Image.new('RGB',(cols*sz,rows*(sz+16)),(60,60,70));dr=ImageDraw.Draw(W)
for j,(nm,im) in enumerate(zip(out,ims)):
    t=im.copy();t.thumbnail((sz-6,sz-6));x=(j%cols)*sz;y=(j//cols)*(sz+16);W.paste(t,(x+3,y+3),t);dr.text((x+4,y+sz),nm,fill=(255,255,0))
W.save('build/contact.png')
