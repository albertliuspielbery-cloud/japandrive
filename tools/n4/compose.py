# [1.2-N4] 前後對照總覽：每列＝一個場景，左 1.1（改前）右 1.2（改後）；高畫質、極高各一張（每張高 ≤5000px，超過就分頁）
# 用法：python3 tools/n4/compose.py   輸出 tools/work/N4/compare_<hq>_<頁>.png
import os,glob
from PIL import Image,ImageDraw,ImageFont
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','N4');R=os.path.join(W,'raw')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(n):
  for f in glob.glob(FD+'/**/NotoSansCJK*-Bold.ttc',recursive=True)+glob.glob(FD+'/**/NotoSansCJK*.ttc',recursive=True):
    return ImageFont.truetype(f,n)
  return ImageFont.load_default()
LAB={'deerday':'鹿 白天特寫','deerside':'鹿 側面（白臀斑）','deernight':'鹿 夜間頭燈（眼睛反光）','deerrun':'鹿 跑動／走動步態','pedcity':'行人過馬路 市區','pedclose':'行人特寫 市區（男女老少）',
 'pedsnow':'行人 雪天（羽絨、圍巾、毛帽）','pedrain':'行人 雨天撐傘','vbus':'公車 前方','vbusrear':'公車 後方','vstk':'卡在坡上的貨車 後方','vplow':'除雪車',
 'vsalt':'撒鹽車','vamb':'救護車燈條','vrules':'輕卡、計程車、自行車','vbike':'自行車騎士','vg19':'2 噸貨車與計程車','trafcity':'市區車流全景','trafsnow':'雪天市區全景'}
F=font(30);FS=font(24)
for hq in ['on','ultra']:
  keys=[k for k in LAB if os.path.exists(os.path.join(R,f'new_{hq}_{k}.png'))]
  cw,ch=430,932;rows=[];pad=10;head=50
  for k in keys:
    a=os.path.join(R,f'base_{hq}_{k}.png');b=os.path.join(R,f'new_{hq}_{k}.png')
    im=Image.new('RGB',(cw*2+pad*3,ch+head+pad),(18,22,28));d=ImageDraw.Draw(im)
    d.text((pad,10),LAB[k]+('（高畫質）' if hq=='on' else '（極高）'),font=F,fill=(255,255,255))
    for i,p in enumerate([a,b]):
      x=pad+i*(cw+pad)
      if os.path.exists(p):im.paste(Image.open(p).convert('RGB').resize((cw,ch)),(x,head))
      d.rectangle([x,head,x+150,head+36],fill=(0,0,0));d.text((x+8,head+4),'改前 1.1' if i==0 else '改後 1.2',font=FS,fill=(255,220,120) if i else (200,200,200))
    rows.append(im)
  per=max(1,5000//rows[0].height) if rows else 1
  for pg in range(0,len(rows),per):
    grp=rows[pg:pg+per];out=Image.new('RGB',(grp[0].width,sum(r.height for r in grp)),(18,22,28));y=0
    for r in grp:out.paste(r,(0,y));y+=r.height
    fn=os.path.join(W,f'compare_{hq}_{pg//per+1}.png');out.save(fn,optimize=True);print(fn,out.size)
