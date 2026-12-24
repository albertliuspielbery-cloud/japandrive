# [1.8-FIX] 修前修後對照圖（shots.js 拍的 before_*／after_*）→ /home/claude/out18/fix/，1080 寬、直式
import os
from PIL import Image,ImageDraw,ImageFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','fix18');O='/home/claude/out18/fix';os.makedirs(O,exist_ok=True)
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';ix=next(i for i in range(10) if ImageFont.truetype(F,20,index=i).getname()[0].endswith('TC'));f=lambda n:ImageFont.truetype(F,n,index=ix)
L=lambda n:Image.open(os.path.join(D,n+'.png')).convert('RGB')
def page(name,title,sub,cells,h):
    S=Image.new('RGB',(1080,h),(15,21,28));d=ImageDraw.Draw(S);d.rectangle((0,0,14,150),fill=(255,210,31));d.text((44,14),title,font=f(54),fill=(255,255,255));d.text((46,92),sub,font=f(32),fill=(255,210,31))
    for im,x,y,w,hh,t,c in cells:
        S.paste(im.resize((w,hh),Image.LANCZOS),(x,y));d.rectangle((x,y,x+30+len(t)*34,y+52),fill=c);d.text((x+14,y+4),t,font=f(32),fill=(255,255,255))
    S.save(os.path.join(O,name+'.png'));print(name,S.size)
R,G=(190,50,40),(24,130,80);n=lambda t:L(t+'_wheel_city_near');q=lambda t:L(t+'_wheel_city_far')
page('1_遠處輪子_修前修後','遠處車子的輪子','高畫質、市區關，同一刻同一台車',[(n('before'),20,170,1040,640,'修前',R),(n('after'),20,830,1040,640,'修後',G),(q('before'),20,1490,510,410,'修前：開車時看到的',R),(q('after'),550,1490,510,410,'修後',G)],1920)
c=lambda t,l:(lambda im:im.crop((0,int(im.height*.02),im.width,int(im.height*.88))))(L(t+'_card_'+l))
for l,nm in(('zh','中文'),('en','英文')):
    a=c('before',l);w=510;hh=round(a.height*w/a.width);page('2_講評_'+nm+'_修前修後','講評的「違規：違規：」',nm+'；路口規則關，沒有靠左',[(a,20,170,w,hh,'修前',R),(c('after',l),550,170,w,hh,'修後',G)],190+hh)
