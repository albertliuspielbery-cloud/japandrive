# shots.js 拍的圖排成兩張（直式、≤1080 寬）→ python3 tools/load20/compose.py <拍的資料夾> <輸出資料夾>
import sys,os
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1],sys.argv[2];os.makedirs(O,exist_ok=True);F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';ft=lambda s:ImageFont.truetype(F,s,index=3 if s else 0)
def rnd(im,r):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).rounded_rectangle((0,0,im.width-1,im.height-1),r,fill=255);return m
def phone(n,w):
    im=Image.open(f'{S}/{n}.png').convert('RGB');return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def page(title,sub,items,out,strip=None):
    W=1080;pw=505;ims=[phone(n,pw) for n,_ in items];ph=ims[0].height;H=230+80+ph+40+(strip and 175 or 0);o=Image.new('RGB',(W,H),'#e9edf1');d=ImageDraw.Draw(o)
    d.text((W/2,72),title,font=ft(56),fill='#101820',anchor='mm');d.text((W/2,160),sub,font=ft(34),fill='#4a5866',anchor='mm')
    for k,(im,(n,cap)) in enumerate(zip(ims,items)):
        x=25+k*(pw+20);d.text((x+pw/2,262),cap,font=ft(38),fill='#101820',anchor='mm');o.paste(im,(x,310),rnd(im,28))
    if strip:
        n,cap,box=strip;im=Image.open(f'{S}/{n}.png').convert('RGB').crop(box);w=660;im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);y=310+ph+36
        d.text((40,y+im.height/2),cap,font=ft(38),fill='#101820',anchor='lm');o.paste(im,(W-w-25,y),rnd(im,20))
    o.save(out,quality=92);print(out,o.size)
page('點關卡：簡介馬上出來','進度條跑完，下面就變成黃色的開始鈕',[('a1','剛點下去'),('a3','準備好了')],O+'/1_簡介頁準備中.jpg',('a2','先按了也會記住',(0,1538,780,1688)))
page('按「下一關」：準備好直接開','玩過的關不用再看簡介',[('b1','載入卡片'),('b2','好了就開車')],O+'/2_載入卡片.jpg')
