# [1.2.1-ASC] 上架截圖總覽：python3 tools/shots/overview121.py → tools/work/asc121/overview_zh.png、overview_en.png
import os
from PIL import Image,ImageDraw,ImageFont
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
N=['1_snow','2_nav','3_deer','4_okinawa','5_rain','6_crash','7_car','8_result']
LB={'zh':['1 雪地高速','2 車內導航＋HUD','3 夜間雪路與鹿','4 沖繩夏天','5 雨天夜間車內','6 撞擊','7 新選車畫面','8 結果頁＋難度'],
    'en':['1 Snow expressway','2 In-car nav + HUD','3 Deer at night','4 Okinawa summer','5 Rain at night','6 Crash','7 New car picker','8 Result + difficulty']}
for lg,d in (('zh','zh-Hant'),('en','en-US')):
    tw,th,g,lh=440,956,24,64;W=4*tw+5*g;H=2*(th+lh)+3*g+80
    o=Image.new('RGB',(W,H),(236,240,244));dr=ImageDraw.Draw(o);f=ImageFont.truetype(FD+'/NotoSansCJK-Bold.ttc',34,index=3)
    dr.text((g,24),'日本自駕道場 1.2.1 App Store 截圖（%s，1320×2868）'%d,font=ImageFont.truetype(FD+'/NotoSansCJK-Bold.ttc',38,index=3),fill=(20,26,34))
    for i,n in enumerate(N):
        x=g+(i%4)*(tw+g);y=80+g+(i//4)*(th+lh+g)
        dr.text((x,y+lh/2),LB[lg][i],font=f,fill=(20,26,34),anchor='lm')
        im=Image.open(os.path.join(R,'appstore','screenshots',d,n+'.png')).convert('RGB').resize((tw,th),Image.LANCZOS);o.paste(im,(x,y+lh))
    p=os.path.join(R,'tools','work','asc121','overview_%s.png'%lg);o.save(p,optimize=True);print(p,o.size)
