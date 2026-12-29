# [1.9-BLD] 改前／改後上下排成一張 1080×1920
# 用法：python3 compose.py <輸出.jpg> <標題> <副標> <改前.png> <改後.png> [裁切上緣 0～1，預設 0.2] [裁切寬度 0～1，預設 1，左右置中]
import sys
from PIL import Image,ImageDraw,ImageFont
out,title,sub,a,b=sys.argv[1:6];top=float(sys.argv[6]) if len(sys.argv)>6 else .2;zw=float(sys.argv[7]) if len(sys.argv)>7 else 1
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';f=lambda s:ImageFont.truetype(F,s,index=3)
W,H=1080,1920;HD=170;PH=(H-HD)//2-4
im=Image.new('RGB',(W,H),(18,24,32));d=ImageDraw.Draw(im)
d.text((W/2,62),title,font=f(60),fill=(255,255,255),anchor='mm');d.text((W/2,128),sub,font=f(34),fill=(190,204,218),anchor='mm')
for i,(p,t,c) in enumerate([(a,'改前',(96,106,120)),(b,'改後',(214,72,46))]):
    g=Image.open(p).convert('RGB');w0,h=g.size;w=int(w0*zw);x=(w0-w)//2;ch=int(w*PH/W);y=int(h*top);g=g.crop((x,y,x+w,y+ch)).resize((W,PH),Image.LANCZOS)
    y0=HD+i*(PH+8);im.paste(g,(0,y0));d.rounded_rectangle((20,y0+20,196,y0+104),16,fill=c,outline=(255,255,255),width=3);d.text((108,y0+60),t,font=f(56),fill=(255,255,255),anchor='mm')
im.save(out,quality=92);print(out,im.size)
