# 1.1 總對照圖：手機直看，每列 2 欄（左右對照），每張 ≤5000 px 高。
# 用法：python3 tools/hq2/compose_final.py   （讀 tools/work/hq2_shots/final/raw/，輸出 tools/work/hq2_shots/final/overview_final*.png）
import os,glob
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','hq2_shots','final');RAW=os.path.join(W,'raw')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):
  for n in (['NotoSansCJK-Bold.ttc','NotoSansCJK-Black.ttc'] if bold else ['NotoSansCJK-Regular.ttc']):
    p=os.path.join(FD,n)
    if os.path.exists(p):return ImageFont.truetype(p,sz,index=3)   # index 3＝繁中（TC）
  return ImageFont.load_default()
F1,F2,F3=font(34),font(26),font(22,False)
PAIRS=[('市區白天','city','main','v11u'),('輕井澤・冬','karuizawa','main','v11u'),('札幌','sapporo','main','v11u'),('沖繩','okinawa','main','v11u'),
 ('夜晚市區：頭燈＋路燈','night','main','v11u'),('雨夜','rainnight','main','v11u'),('下雪：車頂積雪','snowroof','main','v11u'),('車內・白天','ckday','main','v11u'),
 ('車內・雨天','ckrain','main','v11u'),('側面近看','side','main','v11u'),('市區白天（高畫質 vs 極高）','city','v11h','v11u'),('夜晚市區（高畫質 vs 極高）','night','v11h','v11u')]
LAB={'main':'現在（main 1.0.1）','v11h':'1.1 高畫質','v11u':'1.1 極高'}
CW,CH,G=430,932,14;PW=2*CW+3*G
def cell(tag,k):
  p=os.path.join(RAW,f'{tag}_{k}.png')
  if not os.path.exists(p):im=Image.new('RGB',(CW,CH),(60,60,60));ImageDraw.Draw(im).text((20,20),'缺圖 '+tag+'_'+k,font=F2,fill='white');return im
  return Image.open(p).convert('RGB').resize((CW,CH),Image.LANCZOS)
def sheet(rows,idx,total):
  RH=56+38+CH+G;H=90+len(rows)*RH+G
  im=Image.new('RGB',(PW,H),(18,22,28));d=ImageDraw.Draw(im)
  d.text((G,22),f'日本自駕道場 1.1 畫質對照（{idx}/{total}）',font=F1,fill=(255,214,10))
  y=90
  for (name,k,a,b) in rows:
    d.text((G,y+8),name,font=F1,fill='white');y+=56
    for j,t in enumerate((a,b)):
      x=G+j*(CW+G);d.rectangle((x,y,x+CW,y+36),fill=(40,48,58) if t=='main' else (30,64,110));d.text((x+10,y+4),LAB[t],font=F2,fill='white')
      im.paste(cell(t,k),(x,y+38))
    y+=38+CH+G
  return im
os.makedirs(W,exist_ok=True)
for f in glob.glob(os.path.join(W,'overview_final*.png')):os.remove(f)
chunks=[PAIRS[i:i+4] for i in range(0,len(PAIRS),4)]
for i,c in enumerate(chunks,1):
  im=sheet(c,i,len(chunks));fn=os.path.join(W,'overview_final.png' if i==1 else f'overview_final_{i}.png');im.save(fn,optimize=True);print(fn,im.size)
