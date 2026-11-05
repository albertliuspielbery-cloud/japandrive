# 1.1 購買頁（表格優先）正式版截圖總覽：中文直拿、英文 375×667、橫拿、「還沒解鎖」狀態（每張 ≤5000 px 高）
# 先拍：SHOTS=1 flock /home/claude/wk/chromium.lock node tools/harness/p25a/tbuy.js（輸出 tools/work/fin/final/*.png）
# 用法：python3 tools/fin/iap_final_compose.py → tools/work/fin/purchase_final.png（太高接 _2、_3）
import os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','fin');IN=os.path.join(W,'final')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=3)
F1,F3=font(30),font(19,False)
BG=(18,22,28);G=12;PW=900
def img(n,w):
  p=os.path.join(IN,n+'.png')
  if not os.path.exists(p):
    im=Image.new('RGB',(w,200),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+n,font=F3,fill='white');return im
  im=Image.open(p).convert('RGB');return im.resize((w,int(w*im.height/im.width)),Image.LANCZOS)
blocks=[]
def row(title,items):
  # items：[(檔名, 標籤)]，同一列等寬並排
  n=len(items);cw=(PW-(n+1)*G)//n;ims=[img(f,cw) for f,_ in items];h=max(i.height for i in ims)
  blk=Image.new('RGB',(PW,50+34+h+G),BG);d=ImageDraw.Draw(blk);d.text((G,6),title,font=F1,fill='white')
  for j,((f,lab),im) in enumerate(zip(items,ims)):
    x=G+j*(cw+G);d.rectangle((x,50,x+cw,82),fill=(30,90,60));d.text((x+8,53),lab,font=F3,fill='white');blk.paste(im,(x,84))
  blocks.append(blk)
intro=Image.new('RGB',(PW,250),BG);d=ImageDraw.Draw(intro)
d.text((G,14),'購買頁 1.1 正式版：表格優先（方案 B）',font=F1,fill=(255,214,10))
for i,t in enumerate(['直拿：購買區接在比較表後面一起捲動；同意文字一定在「購買」正上方。',
  '橫拿：左邊比較表，右邊購買區一直看得到。',
  '「還沒解鎖」只用一行淡藍提示，原本的「恢復購買」框起來；黃色按鈕只剩「購買」。',
  '同意文字一字不改；自動檢查：各尺寸只要看得到「購買」，同意文字就整段看得到、沒被蓋。']):
  d.text((G,64+i*42),t,font=F3,fill='white')
blocks.append(intro)
row('中文直拿 430×932',[('zh_430x932_top','剛打開（比較表）'),('zh_430x932_bottom','捲到下面（購買區）')])
row('英文直拿 375×667（小螢幕）',[('en_375x667_top','剛打開'),('en_375x667_bottom','捲到下面')])
row('橫拿 932×430（中文）',[('zh_932x430_top','剛打開，購買區在右邊')])
row('橫拿 667×375（英文，最小橫向）',[('en_667x375_top','剛打開')])
row('兌換後「還沒解鎖」（直拿）',[('zh_430x932_ask','中文 430×932'),('en_375x667_ask','英文 375×667')])
row('兌換後「還沒解鎖」（橫拿）',[('zh_932x430_ask','中文 932×430')])
pages=[];cur=[];hh=0
for b in blocks:
  if hh+b.height>4900 and cur:pages.append(cur);cur=[];hh=0
  cur.append(b);hh+=b.height
pages.append(cur)
for f in os.listdir(W):
  if f.startswith('purchase_final'):os.remove(os.path.join(W,f))
for i,pg in enumerate(pages):
  im=Image.new('RGB',(PW,sum(b.height for b in pg)),BG);y=0
  for b in pg:im.paste(b,(0,y));y+=b.height
  fn=os.path.join(W,'purchase_final.png' if i==0 else f'purchase_final_{i+1}.png');im.save(fn,optimize=True);print(fn,im.size)
