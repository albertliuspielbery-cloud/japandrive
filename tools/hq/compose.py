# 對照圖合成：raw/0_x.png（現在）＋ raw/1_x.png（高畫質）→ compare_x.png；全部 → overview_car.png
import os,sys
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','hq_shots');RAW=os.path.join(W,'raw')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):
    for f in ['NotoSansCJK-Bold.ttc','NotoSansCJK-Regular.ttc']:
        p=os.path.join(FD,f)
        if os.path.exists(p):return ImageFont.truetype(p,sz,index=3 if 'ttc' in p else 0)
    return ImageFont.load_default()
NAMES={'a':'追車視角・白天（小型休旅）','b':'側面近看：輪框・車燈・後照鏡','c':'雪天：車頂積雪・車身雪泥','d':'車內視角：儀表板・方向盤・中控','e':'三種車款：輕自動車・保母車・廂型車','f':'市區車流（多種外型）','g':'雨天：玻璃水珠'}
keys=[k for k in NAMES if os.path.exists(os.path.join(RAW,'0_'+k+'.png')) and os.path.exists(os.path.join(RAW,'1_'+k+'.png'))]
pairs=[]
for k in keys:
    a=Image.open(os.path.join(RAW,'0_'+k+'.png')).convert('RGB');b=Image.open(os.path.join(RAW,'1_'+k+'.png')).convert('RGB')
    INS={'a':(100,490,340,700),'e':(120,380,350,590),'f':(150,380,420,560)}
    if k in INS:
        x0,y0,x1,y1=INS[k];sc=min(410/(x1-x0),2.2)
        for im in(a,b):
            c=im.crop((x0,y0,x1,y1));c=c.resize((int((x1-x0)*sc),int((y1-y0)*sc)),Image.LANCZOS);im.paste(c,(10,10));d0=ImageDraw.Draw(im);d0.rectangle((10,10,10+c.width,10+c.height),outline=(255,214,64),width=3);d0.rectangle((x0,y0,x1,y1),outline=(255,214,64),width=2)
            d0.text((18,14),'放大',font=font(22),fill=(255,214,64))
    w,h=a.size;T=86;g=8;out=Image.new('RGB',(w*2+g,h+T),(18,20,24));out.paste(a,(0,T));out.paste(b,(w+g,T));d=ImageDraw.Draw(out)
    d.text((14,8),k+'. '+NAMES[k],font=font(30),fill=(240,240,240))
    for x,t,c in[(14,'現在',(200,205,212)),(w+g+14,'高畫質',(255,214,64))]:d.text((x,48),t,font=font(28),fill=c)
    out.save(os.path.join(W,'compare_'+k+'.png'));pairs.append(out)
if pairs:
    S=.84;ps=[p.resize((int(p.width*S),int(p.height*S)),Image.LANCZOS) for p in pairs];H=90
    ov=Image.new('RGB',(ps[0].width,H+sum(p.height+16 for p in ps)),(10,11,13));d=ImageDraw.Draw(ov)
    d.text((16,18),'車子外觀與車內：現在（左）／高畫質（右）',font=font(34),fill=(255,255,255))
    y=H
    for p in ps:ov.paste(p,(0,y));y+=p.height+16
    ov.save(os.path.join(W,'overview_car.png'));print('overview',ov.size,keys)
