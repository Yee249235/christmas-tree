import sys
from rembg import remove,new_session
from PIL import Image
s=new_session('isnet-general-use')
for i,f in enumerate(['assets/source/sticker-sheet-1.jpg','assets/source/sticker-sheet-2.jpg','assets/source/sticker-sheet-3.jpg']):
    im=Image.open(f).convert('RGB')
    out=remove(im,session=s)
    out.save(f'build/stk/sheet{i}.png')
    print(i,im.size)
