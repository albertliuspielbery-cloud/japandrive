# 購買頁改版提案總覽：現在 vs 方案 A vs 方案 B（手機直看，每張 ≤5000 px 高）
# 用法：python3 tools/fin/iap_compose.py → tools/work/fin/purchase_proposal.png（太高接 _2）
import os,json
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','fin');IN=os.path.join(W,'iap')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=3)
F1,F2,F3=font(30),font(22),font(19,False)
V=[('cur','現在',(70,48,48)),('A','方案 A：壓扁底部列',(30,64,110)),('B','方案 B：表格優先',(30,90,60))]
AU={v:json.load(open(os.path.join(IN,f'audit_{v}.json'))) if os.path.exists(os.path.join(IN,f'audit_{v}.json')) else {} for v,_,_ in V}
G=12;PW=900
def note(v,key):
  a=AU[v].get(key)
  if not a:return '（沒有檢查資料）'
  ok='同意文字完整、字不變' if a['vis'] and a['inView'] and not a['covered'] and a['textSame'] else '⚠ 同意文字'+('不在畫面內' if not a['inView'] else '被蓋住' if a['covered'] else '字不同' if not a['textSame'] else '有問題')
  return f"{ok}｜表格露出 {a['tableVisPx']}/{a['tableH']} px｜恢復購買鈕 {a['restores']} 個"
def img(p,w):
  if not os.path.exists(p):im=Image.new('RGB',(w,200),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+os.path.basename(p),font=F3,fill='white');return im
  im=Image.open(p).convert('RGB');return im.resize((w,int(w*im.height/im.width)),Image.LANCZOS)
blocks=[]
def portrait(title,key):
  cw=(PW-4*G)//3;ims=[img(os.path.join(IN,f'{v}_{key}.png'),cw) for v,_,_ in V];h=max(i.height for i in ims)
  blk=Image.new('RGB',(PW,50+34+h+3*26+G),(18,22,28));d=ImageDraw.Draw(blk);d.text((G,6),title,font=F1,fill='white');y=50
  for j,((v,lab,col),im) in enumerate(zip(V,ims)):
    x=G+j*(cw+G);d.rectangle((x,y,x+cw,y+32),fill=col);d.text((x+8,y+3),lab,font=F3,fill='white');blk.paste(im,(x,y+34))
  y+=34+h+4
  for j,(v,lab,col) in enumerate(V):d.text((G,y+j*26),lab.split('：')[0]+'：'+note(v,key),font=F3,fill=(255,214,10))
  blocks.append(blk)
def landscape(title,key):
  cw=PW-2*G;ims=[img(os.path.join(IN,f'{v}_{key}.png'),cw) for v,_,_ in V]
  H=50+sum(34+i.height+30 for i in ims)+G;blk=Image.new('RGB',(PW,H),(18,22,28));d=ImageDraw.Draw(blk);d.text((G,6),title,font=F1,fill='white');y=50
  for (v,lab,col),im in zip(V,ims):
    d.rectangle((G,y,G+cw,y+32),fill=col);d.text((G+8,y+3),lab,font=F3,fill='white');blk.paste(im,(G,y+34));y+=34+im.height+2
    d.text((G,y),note(v,key),font=F3,fill=(255,214,10));y+=28
  blocks.append(blk)
# 說明
intro=Image.new('RGB',(PW,330),(18,22,28));d=ImageDraw.Draw(intro)
d.text((G,14),'購買頁改版提案（模擬截圖，主程式沒改）',font=F1,fill=(255,214,10))
for i,t in enumerate(['方案 A：購買列仍固定在下面，但壓扁：同意文字在最上面（小一號），「價格＋購買」一列，',
  '　「恢復購買／兌換優惠代碼」兩個文字連結一列；「一次買斷、Face ID」移到表格下面。',
  '方案 B：比較表優先。直拿時購買區不固定、接在表格後面（整頁捲動）；橫拿時左右兩欄：',
  '　左邊比較表、右邊購買區一直看得到。',
  '兩案共同：「還沒解鎖」只用一行淡藍提示，不再多一顆黃色「恢復購買」，改把原本的「恢復購買」框起來；',
  '　黃色只剩「購買」一顆。同意文字一字不改，每張圖下方有自動檢查結果。']):
  d.text((G,64+i*42),t,font=F3,fill='white')
blocks.insert(0,intro)
portrait('中文直拿 430×932','zh_430x932');portrait('中文直拿 430×932・按兌換後「還沒解鎖」','zh_430x932_ask')
portrait('英文直拿 375×667（小螢幕）','en_375x667');portrait('英文 375×667・「還沒解鎖」','en_375x667_ask')
landscape('橫拿 932×430','zh_932x430');landscape('橫拿 932×430・「還沒解鎖」','zh_932x430_ask')
pages=[];cur=[];hh=0
for b in blocks:
  if hh+b.height>4900 and cur:pages.append(cur);cur=[];hh=0
  cur.append(b);hh+=b.height
pages.append(cur)
for f in os.listdir(W):
  if f.startswith('purchase_proposal'):os.remove(os.path.join(W,f))
for i,pg in enumerate(pages):
  im=Image.new('RGB',(PW,sum(b.height for b in pg)),(18,22,28));y=0
  for b in pg:im.paste(b,(0,y));y+=b.height
  fn=os.path.join(W,'purchase_proposal.png' if i==0 else f'purchase_proposal_{i+1}.png');im.save(fn,optimize=True);print(fn,im.size)
