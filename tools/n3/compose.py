# [1.2-N3] 修正前後對照總覽（手機直看，左＝修正前、右＝修正後；每格中文標示；每張 ≤5000 px 高）
# 用法：python3 tools/n3/compose.py → tools/work/N3/overview_pick_zh.png、overview_pick_en.png、overview_lvnext_en.png
import os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','N3')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=3)
F1,F2,F3=font(30),font(22),font(20,False)
CW,G=520,14;PW=2*CW+3*G
def load(p,w,maxh=None):
  if not os.path.exists(p):
    im=Image.new('RGB',(w,200),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+os.path.basename(p),font=F3,fill='white');return im
  im=Image.open(p).convert('RGB');s=w/im.width
  if maxh and im.height*s>maxh:s=maxh/im.height
  return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
def page(title,note,rows,out):
  blocks=[]
  for (lab,sub,a,b,la,lb) in rows:
    A=load(a,CW,640);B=load(b,CW,640);h=max(A.height,B.height)
    blk=Image.new('RGB',(PW,46+(30 if sub else 0)+34+h+G),(18,24,30));d=ImageDraw.Draw(blk)
    d.text((G,8),lab,font=F2,fill=(255,209,0));y=42
    if sub:d.text((G,y),sub,font=F3,fill=(200,210,220));y+=30
    d.text((G,y),la,font=F3,fill=(255,140,120));d.text((2*G+CW,y),lb,font=F3,fill=(120,230,160));y+=32
    blk.paste(A,(G,y));blk.paste(B,(2*G+CW,y));blocks.append(blk)
  head=Image.new('RGB',(PW,100),(10,14,18));d=ImageDraw.Draw(head);d.text((G,10),title,font=F1,fill='white');d.text((G,58),note,font=F3,fill=(190,200,210))
  # 分頁：每張 ≤5000
  pages=[];cur=[head];hh=head.height
  for b in blocks:
    if hh+b.height>5000:pages.append(cur);cur=[];hh=0
    cur.append(b);hh+=b.height
  pages.append(cur)
  for i,pg in enumerate(pages):
    im=Image.new('RGB',(PW,sum(x.height for x in pg)),(18,24,30));y=0
    for x in pg:im.paste(x,(0,y));y+=x.height
    o=out if len(pages)==1 else out.replace('.png','_%d.png'%(i+1));im.save(o,optimize=True);print(o,im.size)
P=lambda *a:os.path.join(W,*a)
SZ=[('667x375','橫拿 667×375（SE 等小螢幕）'),('844x390','橫拿 844×390'),('874x402','橫拿 874×402'),('932x430','橫拿 932×430（Pro Max）'),('390x844','直拿 390×844')]
CARS=[('yaris','目前的車在清單前面'),('hiace','目前的車在清單最後（最容易捲走）')]
for lg,ln in [('zh','中文'),('en','英文')]:
  rows=[]
  for sz,sl in SZ:
    for car,cl in CARS:
      rows.append((sl+'・'+cl,'',P('pick','before_%s_%s_%s.png'%(lg,sz,car)),P('pick','after_%s_%s_%s.png'%(lg,sz,car)),'修正前（打開 1.2 秒後）','修正後（打開 1.2 秒後）'))
  page('選車視窗（%s）修正前後'%ln,'修正前：一打開就把目前的車捲到中間，季節／輪胎／驅動被捲出畫面。修正後：橫拿改左右兩欄，左欄固定不動。',rows,P('overview_pick_%s.png'%lg))
rows=[(sl,'',P('lv','before_en_%s.png'%sz),P('lv','after_en_%s.png'%sz),'修正前','修正後') for sz,sl in [('390x844','直拿 390×844'),('874x402','橫拿 874×402')]]
rows.append(('中文版（確認沒變）','',P('lv','after_zh_390x844.png'),P('lv','after_zh_874x402.png'),'直拿','橫拿'))
page('英文版「關卡」分頁：下一關標記','修正前：英文版沒有黃色「Next」標籤和 ▶（g20NextMark 用 children[1] 找關卡名，v26 插了成績格後找錯）。',rows,P('overview_lvnext_en.png'))
