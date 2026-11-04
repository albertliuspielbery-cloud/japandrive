# 1.1 最終修正（FIN）修正前後對照：手機直看，左＝修正前、右＝修正後；每張 ≤5000 px 高
# 用法：python3 tools/fin/compose.py → tools/work/fin/fix_compare*.png
import os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','fin');RAW=os.path.join(W,'raw')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=3)
F1,F2,F3=font(30),font(22),font(21,False)
P=lambda n:os.path.join(RAW,n)
U='ultra_430x932_'
# (標題, 說明, 左圖, 右圖, 裁切, 左標籤, 右標籤)
ROWS=[
 ('引擎蓋積雪（岐阜大雪・車頭）','三角鋸齒、蓋到頭燈 → 網格，邊緣圓滑不規則，退到頭燈以內',P('b_'+U+'gifufront.png'),P('a_'+U+'gifufront.png'),(0,500,860,1350),'修正前','修正後'),
 ('車頂＋引擎蓋積雪（側後上方）','同上，車頂邊緣也改成圓滑',P('b_'+U+'gifunear.png'),P('a_'+U+'gifunear.png'),(0,250,860,1250),'修正前','修正後'),
 ('雨夜車內・車頂內襯','雨絲畫到車頂內襯上 → 只在玻璃外',P('b_'+U+'rainnck.png'),P('a_'+U+'rainnck.png'),(0,0,860,700),'修正前','修正後'),
 ('夜間隧道（車內，極高）','內壁米白過亮 → 混凝土灰、靠燈光照亮',P('b_'+U+'tunck.png'),P('a_'+U+'tunck.png'),(0,0,860,1100),'修正前','修正後'),
 ('夜間隧道（追車，極高）','',P('b_'+U+'tun.png'),P('a_'+U+'tun.png'),(0,300,860,1500),'修正前','修正後'),
 ('夜間隧道（標準畫質）','1.0.1 就有的舊問題，一起修',P('m_off_430x932_tun.png'),P('a_off_430x932_tun.png'),(0,300,860,1500),'1.0.1 標準','1.1 標準（修正後）'),
 ('市區大雪夜・紅燈','光暈太大 → 縮小',P('b_'+U+'csnow.png'),P('a_'+U+'csnow.png'),(0,0,860,900),'修正前','修正後'),
 ('雪牆（輕井澤）','磁磚格紋、底部橘褐 → 去掉直條紋、刮痕變淡、底部灰色',P('b_'+U+'kz.png'),P('a_'+U+'kz.png'),(0,750,860,1350),'修正前','修正後'),
 ('美瑛黃昏・路面','白點像灰塵 → 少、小、淡',P('b_'+U+'biei.png'),P('a_'+U+'biei.png'),(0,1100,860,1864),'修正前','修正後'),
 ('札幌夜・路燈桿／電線桿','被頭燈照到白到發光 → 跟著夜色變暗（標準畫質也一樣）',P('b_'+U+'sapn.png'),P('a_'+U+'sapn.png'),(0,0,860,1300),'修正前','修正後'),
 ('雨夜車內（標準畫質）','雨絲畫到車頂內襯：1.0.1 就有，一起修好',P('m_off_430x932_rainnck.png'),P('a_off_430x932_rainnck.png'),(0,0,860,700),'1.0.1 標準','1.1 標準（修正後）'),
]
ONLY=os.environ.get('ROWS')
if ONLY:ROWS=[r for i,r in enumerate(ROWS) if str(i) in ONLY.split(',')]
CW,G=430,14;PW=2*CW+3*G
def load(p,box,w):
  if not os.path.exists(p):
    im=Image.new('RGB',(w,300),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+os.path.basename(p),font=F3,fill='white');return im
  im=Image.open(p).convert('RGB')
  if box:im=im.crop(box)
  return im.resize((w,int(w*im.height/im.width)),Image.LANCZOS)
blocks=[]
for (t,d,a,b,box,la,lb) in ROWS:
  ia,ib=load(a,box,CW),load(b,box,CW);h=max(ia.height,ib.height)
  blk=Image.new('RGB',(PW,46+34+36+h+G),(18,22,28));dr=ImageDraw.Draw(blk)
  dr.text((G,4),t,font=F1,fill='white');dr.text((G,48),d,font=F3,fill=(255,214,10));y=86
  for j,(im,lab,col) in enumerate(((ia,la,(70,48,48)),(ib,lb,(30,90,60)))):
    x=G+j*(CW+G);dr.rectangle((x,y,x+CW,y+32),fill=col);dr.text((x+10,y+2),lab,font=F2,fill='white');blk.paste(im,(x,y+34))
  blocks.append(blk)
pages=[];cur=[];hh=0
for b in blocks:
  if hh+b.height>4800 and cur:pages.append(cur);cur=[];hh=0
  cur.append(b);hh+=b.height
pages.append(cur)
for f in os.listdir(W):
  if f.startswith('fix_compare'):os.remove(os.path.join(W,f))
for i,pg in enumerate(pages):
  H=80+sum(b.height for b in pg);im=Image.new('RGB',(PW,H),(18,22,28));dr=ImageDraw.Draw(im)
  dr.text((G,20),f'日本自駕道場 1.1 最終修正前後對照（{i+1}/{len(pages)}）',font=F1,fill=(255,214,10));y=80
  for b in pg:im.paste(b,(0,y));y+=b.height
  fn=os.path.join(W,'fix_compare.png' if i==0 else f'fix_compare_{i+1}.png');im.save(fn,optimize=True);print(fn,im.size)
