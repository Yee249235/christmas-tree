import numpy as np,cv2,io,base64,json,glob,os
from PIL import Image
skip={'s1_03','s1_09','s1_11','s2_00','s2_04'}
cats={'s0':'圣诞','s1':'礼物','s2':'甜品'}
res=[];tot=0
for f in sorted(glob.glob('build/stk/items/*.png')):
    nm=os.path.basename(f)[:-4]
    if nm in skip:continue
    im=np.array(Image.open(f).convert('RGBA'))
    a=im[:,:,3]
    if nm.startswith('s1'):a=cv2.erode(a,np.ones((3,3),np.uint8),iterations=2)
    a=cv2.GaussianBlur(a,(3,3),0);im[:,:,3]=a
    ys,xs=np.where(a>10);im=im[ys.min():ys.max()+1,xs.min():xs.max()+1]
    p=Image.fromarray(im);p.thumbnail((228,228),Image.LANCZOS);im=np.array(p)
    pad=14;H,W=im.shape[:2];can=np.zeros((H+pad*2,W+pad*2,4),np.uint8);can[pad:pad+H,pad:pad+W]=im
    al=can[:,:,3];m=(al>60).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    border=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))
    bf=cv2.GaussianBlur(border.astype(np.float32),(0,0),1.1)
    shadow=cv2.GaussianBlur(np.roll(border,3,axis=0).astype(np.float32),(0,0),3)*.35
    out=np.zeros_like(can,dtype=np.float32)
    # shadow
    out[:,:,3]=shadow*255
    # white border
    wa=bf;out[:,:,:3]=out[:,:,:3]*(1-wa[:,:,None])+255*wa[:,:,None];out[:,:,3]=np.maximum(out[:,:,3],wa*255)
    sa=al.astype(np.float32)/255;out[:,:,:3]=out[:,:,:3]*(1-sa[:,:,None])+can[:,:,:3]*sa[:,:,None];out[:,:,3]=np.maximum(out[:,:,3],al)
    o=Image.fromarray(np.clip(out,0,255).astype(np.uint8))
    b=io.BytesIO();o.save(b,'WEBP',quality=82);d=base64.b64encode(b.getvalue()).decode();tot+=len(d)
    res.append({'c':cats[nm[:2]],'w':o.width,'h':o.height,'d':'data:image/webp;base64,'+d})
open('assets/stickers.json','w').write(json.dumps(res,separators=(',',':')))
print(len(res),tot//1024,'KB')
# preview
ims=[Image.open(io.BytesIO(base64.b64decode(r['d'].split(',')[1]))) for r in res[:20]]
W=Image.new('RGB',(10*130,2*130),(70,60,90))
for j,im in enumerate(ims):t=im.copy();t.thumbnail((124,124));W.paste(t,((j%10)*130+3,(j//10)*130+3),t)
W.save('build/stkprev.png')
