# [1.9-BLD] 縮圖總表：左改前、右改後。用法：python3 overview.py <改前資料夾> <改後資料夾> <輸出.jpg> <每列幾組> 名稱=標題,…
import sys,os
from PIL import Image,ImageDraw,ImageFont
b,n,out,cols,items=sys.argv[1:6];cols=int(cols);F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';f=ImageFont.truetype(F,24,index=3)
W,H=300,330;C=[]
for it in items.split(','):
    k,t=it.split('=');c=Image.new('RGB',(2*W+4,H+36),(18,24,32));d=ImageDraw.Draw(c);d.text((8,4),t,font=f,fill=(255,255,255))
    for i,p in enumerate((b,n)):
        q=f'{p}/{k}.png'
        if not os.path.exists(q):continue
        g=Image.open(q).convert('RGB');w,h=g.size;ch=int(w*H/W);y=int(h*.19);c.paste(g.crop((0,y,w,y+ch)).resize((W,H),Image.LANCZOS),(i*(W+4),36))
    C.append(c)
R=(len(C)+cols-1)//cols;S=Image.new('RGB',(cols*(2*W+16),R*(H+46)),(40,48,58))
for i,c in enumerate(C):S.paste(c,((i%cols)*(2*W+16)+6,(i//cols)*(H+46)+5))
S.save(out,quality=90);print(out,S.size)
