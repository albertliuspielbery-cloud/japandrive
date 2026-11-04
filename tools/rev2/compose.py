# 審查 2 修正前後對照總覽：手機直看，左＝修正前（b17ec9f）、右＝修正後（proto-R-rev2）
# 用法：python3 tools/rev2/compose.py → tools/work/rev2/overview_rev2.png（太高會分成 _2、_3）
import os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','rev2');RAW=os.path.join(W,'raw')
def font(sz,bold=True):
  return ImageFont.truetype('/usr/share/fonts/opentype/noto/'+('NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=3)
F1,F2,F3=font(30),font(22),font(21,False)
P=lambda *a:os.path.join(W,*a)
# (標題, 說明, 修正前, 修正後, 裁切 box 或 None, 版型 'pair'|'stack')
ROWS=[
 ('輕井澤雪天・車尾雪泥（極高）','灰白方塊帶 → 不規則、偏灰褐、兩側（輪後）多中間少',P('raw','b_ultra_430x932_kz.png'),P('raw','a_ultra_430x932_kz.png'),(150,1080,860,1660),'pair'),
 ('雪泥近看（後輪）','像液態金屬的亮白反光 → 霧面髒雪',P('raw','b_ultra_430x932_kzrear.png'),P('raw','a_ultra_430x932_kzrear.png'),(0,400,860,1300),'pair'),
 ('岐阜大雪・側面下緣','白色油漆刷痕 → 濺起的雪泥',P('raw','b_ultra_430x932_gifuside.png'),P('raw','a_ultra_430x932_gifuside.png'),(0,900,860,1500),'pair'),
 ('雨夜・後擋風玻璃（追車）','一片雜訊 → 只剩淡淡水光；玻璃黑邊不再發灰',P('raw','b_ultra_430x932_rainn.png'),P('raw','a_ultra_430x932_rainn.png'),(200,1180,700,1500),'pair'),
 ('雨天車內・白天','水珠太密像肥皂泡、還畫到車頂內襯上 → 變少、只在玻璃上',P('raw','b_ultra_430x932_raindck.png'),P('raw','a_ultra_430x932_raindck.png'),(0,0,860,1060),'pair'),
 ('雨夜車內','黑圈水珠滿版 → 淡、跟著夜色變暗',P('raw','b_ultra_430x932_rainnck.png'),P('raw','a_ultra_430x932_rainnck.png'),(0,0,860,1060),'pair'),
 ('夜晚市區（乾路面）','星星是大方塊 → 小點；乾路面的長條反光減弱',P('raw','b_ultra_430x932_cityn.png'),P('raw','a_ultra_430x932_cityn.png'),(0,0,860,1250),'pair'),
 ('山路大雪・黃昏','大雪陰天還是整片鮭魚粉紅、後窗映成米色板 → 偏灰、玻璃較暗',P('raw','b_ultra_430x932_mtn.png'),P('raw','a_ultra_430x932_mtn.png'),(0,200,860,1700),'pair'),
 ('札幌清晨','路燈頭一顆大白球 → 光暈縮小',P('raw','b_ultra_430x932_sap.png'),P('raw','a_ultra_430x932_sap.png'),(0,0,860,1000),'pair'),
 ('沖繩白天煞車','大白天煞車燈紅光糊到車身和地面 → 白天減半',P('raw','b_ultra_430x932_oki.png'),P('raw','a_ultra_430x932_oki.png'),(150,950,860,1600),'pair'),
 ('橫拿・雨夜車內','後照鏡夜裡仍是白天的亮灰 → 跟著變暗',P('raw','b_ultra_932x430_rainnck.png'),P('raw','a_ultra_932x430_rainnck.png'),None,'stack'),
 ('設定頁英文 375 寬','「Random」斷成 Rando／m → 一行放得下',P('ui_orig','set_time_en_375x667.png'),P('ui','set_time_en_375x667.png'),(0,150,375,460),'pair'),
]
CW,G=430,14;PW=2*CW+3*G
def load(p,box,w):
  if not os.path.exists(p):
    im=Image.new('RGB',(w,300),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+os.path.basename(p),font=F3,fill='white');return im
  im=Image.open(p).convert('RGB')
  if box:im=im.crop(box)
  return im.resize((w,int(w*im.height/im.width)),Image.LANCZOS)
blocks=[]
for (t,d,a,b,box,mode) in ROWS:
  if mode=='pair':ia,ib=load(a,box,CW),load(b,box,CW);h=max(ia.height,ib.height)
  else:ia,ib=load(a,box,PW-2*G),load(b,box,PW-2*G);h=ia.height+ib.height+44
  blk=Image.new('RGB',(PW,46+34+36+h+G),(18,22,28));dr=ImageDraw.Draw(blk)
  dr.text((G,4),t,font=F1,fill='white');dr.text((G,48),d,font=F3,fill=(255,214,10));y=86
  if mode=='pair':
    for j,(im,lab,col) in enumerate(((ia,'修正前',(70,48,48)),(ib,'修正後',(30,90,60)))):
      x=G+j*(CW+G);dr.rectangle((x,y,x+CW,y+32),fill=col);dr.text((x+10,y+2),lab,font=F2,fill='white');blk.paste(im,(x,y+34))
  else:
    for j,(im,lab,col) in enumerate(((ia,'修正前',(70,48,48)),(ib,'修正後',(30,90,60)))):
      dr.rectangle((G,y,PW-G,y+32),fill=col);dr.text((G+10,y+2),lab,font=F2,fill='white');blk.paste(im,(G,y+34));y+=34+im.height+10
  blocks.append(blk)
pages=[];cur=[];hh=0
for b in blocks:
  if hh+b.height>4600 and cur:pages.append(cur);cur=[];hh=0
  cur.append(b);hh+=b.height
pages.append(cur)
for i,pg in enumerate(pages):
  H=80+sum(b.height for b in pg);im=Image.new('RGB',(PW,H),(18,22,28));dr=ImageDraw.Draw(im)
  dr.text((G,20),f'日本自駕道場 1.1 美術審查修正（{i+1}/{len(pages)}）',font=F1,fill=(255,214,10));y=80
  for b in pg:im.paste(b,(0,y));y+=b.height
  im.save(P('overview_rev2.png' if i==0 else f'overview_rev2_{i+1}.png'))
print(len(pages),'pages')
