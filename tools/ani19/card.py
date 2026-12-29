# [1.9-ANI] 做給使用者看的對照圖：上＝改前、下＝改後；1080×1920
# 用法：python3 card.py 輸出.png 標題 副標 改前.png 改後.png　（只給一張＝整張放）
import sys
from PIL import Image,ImageDraw,ImageFont
out,ti,su,*P=sys.argv[1:];F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';f=lambda s:ImageFont.truetype(F,s,index=3)
W,H,T=1080,1920,150;C=Image.new('RGB',(W,H),(16,26,34));d=ImageDraw.Draw(C);d.text((36,18),ti,font=f(60),fill=(255,255,255));d.text((38,96),su,font=f(33),fill=(255,214,64))
n=len(P);h=(H-T-10*(n-1))//n
for k,p in enumerate(P):
    i=Image.open(p).convert('RGB');s=max(W/i.width,h/i.height);i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS);x=(i.width-W)//2;y=(i.height-h)//2;Y=T+k*(h+10);C.paste(i.crop((x,y,x+W,y+h)),(0,Y))
    if n==2:
        t,c=(('改前',(84,92,98)),('改後',(30,128,66)))[k];d.rounded_rectangle((24,Y+22,206,Y+112),18,fill=c);d.text((115,Y+65),t,font=f(60),fill=(255,255,255),anchor='mm')
C.save(out);print(out,C.size)
