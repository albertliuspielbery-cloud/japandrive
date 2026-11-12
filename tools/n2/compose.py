# [1.2-N2] 修正前後對照總覽（手機直看，每張高 ≤5000px）：python3 tools/n2/compose.py
import os
from PIL import Image,ImageDraw,ImageFont
R=os.path.join(os.path.dirname(__file__),'..','work','N2','raw');O=os.path.join(os.path.dirname(__file__),'..','work','N2')
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',30);F2=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',24)
# (標題, 檔名後段, 裁切 (x0,y0,x1,y1) 以 645×1398 為準, 畫質)
ROWS=[('1 沖繩：車後地面方框（標準）','oki',(0,600,645,1398),'off'),('1 沖繩：車後地面方框（極高，俯視）','okitop',(0,200,645,1100),'ultra'),
 ('2 雨天隧道口（夜，標準）','tunA',(0,300,645,1000),'off'),('2 雨天隧道口（白天側面，極高）','tunC',(0,0,645,800),'ultra'),('2 雨天隧道口（白天正面，標準）','tunD',(0,0,645,800),'off'),
 ('3 車頂積雪細白線（極高）','gnear',(0,500,645,720),'ultra'),('3 車頂積雪細白線（高畫質）','gnear',(0,500,645,720),'on'),('3 A 柱上緣（極高）','gside',(0,300,645,700),'ultra'),
 ('4 輕井澤路邊（極高）','kzA',(0,0,645,1000),'ultra'),('4 輕井澤別墅側看（極高）','kzB',(0,0,645,900),'ultra'),('4 輕井澤別墅側看（極高）','kzC',(0,0,645,900),'ultra'),
 ('5 夜間車窗水珠（極高）','rainck',(0,250,645,900),'ultra'),('5 白天車窗水珠（極高）','raindck',(0,250,645,900),'ultra')]
W=1080;pages=[];cur=[];h=0
def tile(t,k,c,q):
  a=os.path.join(R,f'b_{q}_{k}.png');b=os.path.join(R,f'a_{q}_{k}.png')
  if not(os.path.exists(a)and os.path.exists(b)):return None
  ims=[Image.open(p).crop(c) for p in(a,b)];w=W//2-6;s=w/ims[0].size[0];ih=int(ims[0].size[1]*s)
  T=Image.new('RGB',(W,ih+90),'white');d=ImageDraw.Draw(T);d.text((12,6),t,font=F,fill='black')
  for i,im in enumerate(ims):T.paste(im.resize((w,ih)),(i*(W//2)+3,86));d.text((i*(W//2)+12,48),['修正前（1.1）','修正後'][i],font=F2,fill=(170,30,30) if i==0 else (20,110,40))
  return T
for r in ROWS:
  T=tile(*r)
  if T is None:print('skip',r[1],r[3]);continue
  if h+T.size[1]>5000 and cur:pages.append(cur);cur=[];h=0
  cur.append(T);h+=T.size[1]
if cur:pages.append(cur)
for n,p in enumerate(pages):
  P=Image.new('RGB',(W,sum(t.size[1] for t in p)),'white');y=0
  for t in p:P.paste(t,(0,y));y+=t.size[1]
  f=os.path.join(O,f'overview_{n+1}.png');P.save(f);print(f,P.size)
