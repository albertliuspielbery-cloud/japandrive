# [1.9-RAIL] 做給使用者看的對照圖：上＝改前、下＝改後，1080 寬
# 用法：python3 card.py 輸出.jpg 標題 副標 改前.png 改後.png 裁切起點(0～1) [放大倍率 1] [橫向中心 0～1 .5]
import sys
from PIL import Image,ImageDraw,ImageFont
import glob
out,ti,su,b,a,y0=sys.argv[1:7];y0=float(y0);Z=float(sys.argv[7]) if len(sys.argv)>7 else 1;XC=float(sys.argv[8]) if len(sys.argv)>8 else .5
F=[f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'NotoSansCJK' in f and ('Bold' in f or 'Black' in f)] or [f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'CJK' in f or 'wqy' in f]
IX=3 if F[0].endswith('.ttc') and 'CJK' in F[0] else 0   # 3＝繁體中文
f=lambda s:ImageFont.truetype(F[0],s,index=IX)
W,H,T=1080,1920,150;h=(H-T-10)//2;C=Image.new('RGB',(W,H),(18,30,26));d=ImageDraw.Draw(C)
d.text((36,20),ti,font=f(58),fill=(255,255,255));d.text((38,96),su,font=f(32),fill=(196,214,204))
for k,(p,t,c) in enumerate([(b,'改前',(70,78,84)),(a,'改後',(38,122,62))]):
    i=Image.open(p).convert('RGB');w1=round(i.width/Z);h1=round(w1*h/W);x0=max(0,min(i.width-w1,round(i.width*XC-w1/2)));y=min(int(i.height*y0),i.height-h1);Y=T+k*(h+10);C.paste(i.crop((x0,y,x0+w1,y+h1)).resize((W,h),Image.LANCZOS),(0,Y))
    x=24;d.rounded_rectangle((x,Y+22,x+176,Y+106),18,fill=c);d.text((x+88,Y+62),t,font=f(56),fill=(255,255,255),anchor='mm')
C.save(out,quality=90);print(out,C.size)
