# 第二輪對照圖合成：raw/base_x.png（proto-HQ 高畫質）＋ raw/new_x.png（第二輪）→ compare_x.png；全部 → overview_car2.png（手機直看）
import os,json
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','hq2_shots');RAW=os.path.join(W,'raw')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz):
    for f in ['NotoSansCJK-Bold.ttc','NotoSansCJK-Regular.ttc']:
        p=os.path.join(FD,f)
        if os.path.exists(p):return ImageFont.truetype(p,sz,index=3)
    return ImageFont.load_default()
NAMES={'b':'側面近看：輪框・車燈・車漆反射','d':'車內白天：方向盤・儀表板・中控','r':'車內雨天：雨刷刮過的水珠','c':'雪天車頂：積雪（第二輪：高速吹掉一半）','f':'市區車流（放大框看輪子）','x':'反射特寫：車門與引擎蓋'}
NEWLBL=os.environ.get('NEWLBL','第二輪（極高）')
INS={'f':(170,400,430,560),'d':(60,620,330,900),'r':(0,240,300,520),'x':(60,300,380,560)}
pairs=[]
for k in NAMES:
    pa,pb=os.path.join(RAW,'base_'+k+'.png'),os.path.join(RAW,'new_'+k+'.png')
    if not(os.path.exists(pa) and os.path.exists(pb)):continue
    a=Image.open(pa).convert('RGB');b=Image.open(pb).convert('RGB')
    if k in INS:
        x0,y0,x1,y1=INS[k];sc=min(410/(x1-x0),2.0)
        for im in(a,b):
            c=im.crop((x0,y0,x1,y1));c=c.resize((int((x1-x0)*sc),int((y1-y0)*sc)),Image.LANCZOS);py=10 if y0>350 else im.height-c.height-10
            im.paste(c,(10,py));d0=ImageDraw.Draw(im);d0.rectangle((10,py,10+c.width,py+c.height),outline=(255,214,64),width=3);d0.rectangle((x0,y0,x1,y1),outline=(255,214,64),width=2)
            d0.text((18,py+4),'放大',font=font(22),fill=(255,214,64))
    w,h=a.size;T=86;g=8;out=Image.new('RGB',(w*2+g,h+T),(18,20,24));out.paste(a,(0,T));out.paste(b,(w+g,T));d=ImageDraw.Draw(out)
    d.text((14,8),NAMES[k],font=font(30),fill=(240,240,240))
    for x,t,c in[(14,'proto-HQ 高畫質',(200,205,212)),(w+g+14,NEWLBL,(255,214,64))]:d.text((x,48),t,font=font(28),fill=c)
    out.save(os.path.join(W,'compare_'+k+'.png'));pairs.append(out)
if pairs:
    S=.84;ps=[p.resize((int(p.width*S),int(p.height*S)),Image.LANCZOS) for p in pairs];H=90
    ov=Image.new('RGB',(ps[0].width,H+sum(p.height+16 for p in ps)),(10,11,13));d=ImageDraw.Draw(ov)
    d.text((16,18),'車子細節與反射：proto-HQ 高畫質（左）／第二輪（右）',font=font(32),fill=(255,255,255))
    y=H
    for p in ps:ov.paste(p,(0,y));y+=p.height+16
    ov.save(os.path.join(W,'overview_car2.png'));print('overview',ov.size,len(ps))
