# 對照圖合成：raw/base_<k>.png（proto-HQ 高畫質）＋ raw/ultra_<k>.png（第二輪極高）→ compare_<k>.png；全部 → overview_quality.png（手機直看）
import os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','hq2_shots');RAW=os.environ.get('RAW',os.path.join(W,'raw'))
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz):
    for f in ['NotoSansCJK-Bold.ttc','NotoSansCJK-Regular.ttc']:
        p=os.path.join(FD,f)
        if os.path.exists(p):return ImageFont.truetype(p,sz,index=3)
    return ImageFont.load_default()
NAMES={'city':'市區白天','snow':'雪地（白川鄉路線・小雪）','night':'夜晚（雨天與夜間關）','cockpit':'車內視角'}
INS={'city':((250,1130,450,1330),'bl'),'snow':((300,1130,500,1330),'br'),'night':((250,1130,450,1330),'bl'),'cockpit':((430,250,630,450),'bl')}
L=os.environ.get('LEFT','base');RR=os.environ.get('RIGHT','ultra')
pairs=[]
for k,nm in NAMES.items():
    pa,pb=os.path.join(RAW,L+'_'+k+'.png'),os.path.join(RAW,RR+'_'+k+'.png')
    if not(os.path.exists(pa) and os.path.exists(pb)):continue
    a=Image.open(pa).convert('RGB');b=Image.open(pb).convert('RGB');w,h=a.size
    if k in INS:
        (x0,y0,x1,y1),pos=INS[k];sc=3
        for im in(a,b):
            c=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*sc,(y1-y0)*sc),Image.NEAREST);px=16 if pos=='bl' else w-16-c.width;py=h-16-c.height
            im.paste(c,(px,py));d0=ImageDraw.Draw(im)
            d0.rectangle((px,py,px+c.width,py+c.height),outline=(255,214,64),width=4);d0.rectangle((x0,y0,x1,y1),outline=(255,214,64),width=3)
            d0.text((px+12,py+6),'放大 3 倍（看鋸齒・陰影）',font=font(30),fill=(255,214,64))
    T=150;g=12;out=Image.new('RGB',(w*2+g,h+T),(18,20,24));out.paste(a,(0,T));out.paste(b,(w+g,T));d=ImageDraw.Draw(out)
    d.text((20,10),nm,font=font(54),fill=(240,240,240))
    for x,t,c in[(20,'proto-HQ 高畫質',(200,205,212)),(w+g+20,'第二輪 極高',(255,214,64))]:d.text((x,82),t,font=font(48),fill=c)
    out.save(os.path.join(W,'compare_'+k+'.png'));pairs.append(out)
if pairs:
    # 手機直看：寬 1080，每組上下排
    S=1080/pairs[0].width;ps=[p.resize((1080,int(p.height*S)),Image.LANCZOS) for p in pairs];H=150
    ov=Image.new('RGB',(1080,H+sum(p.height+24 for p in ps)),(10,11,13));d=ImageDraw.Draw(ov)
    d.text((24,20),'畫質對照：proto-HQ 高畫質（左）／第二輪極高（右）',font=font(40),fill=(255,255,255))
    d.text((24,82),'極高＝4x MSAA 抗鋸齒＋半解析度環境光遮蔽＋色調，解析度 2x',font=font(30),fill=(190,196,204))
    y=H
    for p in ps:ov.paste(p,(0,y));y+=p.height+24
    ov.save(os.path.join(W,'overview_quality.png'));print('overview',ov.size,[k for k in NAMES])
