# 車內導航方案 A 模擬圖總覽：「現在」vs「新導航」，每格中文標示；手機直看，每張 ≤5000 px 高，超過就拆 _2、_3…
# 用法：python3 tools/nav/compose.py   （讀 tools/work/nav/raw/，輸出 tools/work/nav/nav_mockup*.png）
import os,glob
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));RAW=os.path.join(R,'..','work','nav','raw');OUT=os.path.join(R,'..','work','nav')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):
  for n in (['NotoSansCJK-Bold.ttc'] if bold else ['NotoSansCJK-Regular.ttc']):
    p=os.path.join(FD,n)
    if os.path.exists(p):return ImageFont.truetype(p,sz,index=3)
  return ImageFont.load_default()
F1,F2,F3=font(34),font(24),font(20,False)
PW,G,MAXH=900,14,5000
SCN={'city':'那霸市區：路口右轉前','etc':'那霸 IC：ETC 柵欄前','exit':'上信越道：碓氷軽井沢 IC 出口前','mtn':'下交流道後的雪地山路（往輕井澤）','oki':'沖繩：國道 58 號 → 449 號 海邊'}
TODN={'day':'白天','night':'夜間'}
def load(n):
  p=os.path.join(RAW,n)
  return Image.open(p).convert('RGB') if os.path.exists(p) else None
def missing(w,h,n):
  im=Image.new('RGB',(w,h),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+n,font=F3,fill='white');return im
def fitw(im,w):return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def portrait_crop(im):   # 直拿：只留擋風玻璃下半＋抬頭顯示＋儀表（上面車頂、下面方向盤不需要）
  W,H=im.size;return im.crop((0,int(H*.3),W,int(H*.72)))
def cell(name,lab,kind,w,tag=None):
  im=load(name)
  if im is None:im=missing(w,int(w*.6),name)
  else:
    if kind=='P':im=portrait_crop(im)
    if kind=='Z':im=zoom_crop(im)
    im=fitw(im,w)
  c=Image.new('RGB',(w,im.height+34),(18,22,28));d=ImageDraw.Draw(c)
  col=(40,48,58) if tag=='base' else (30,64,110) if tag=='new' else (34,40,48)
  d.rectangle((0,0,w,32),fill=col);d.text((8,2),lab,font=F2 if w>500 else F3,fill='white');c.paste(im,(0,34));return c
def zoom_crop(im):       # 橫拿高畫質：中控螢幕附近放大
  W,H=im.size;return im.crop((int(W*.27),int(H*.52),int(W*.47),int(H*.76)))
def zoom_crop_std(im):
  W,H=im.size;return im.crop((int(W*.25),int(H*.73),int(W*.41),int(H*.95)))
def blocks_grid(cells,cols):
  w=(PW-(cols+1)*G)//cols;rows=[]
  for i in range(0,len(cells),cols):
    cs=[cell(*c[:3],w,*(c[3:] or [None])) for c in cells[i:i+cols]];h=max(x.height for x in cs)
    r=Image.new('RGB',(PW,h+G),(18,22,28));[r.paste(x,(G+j*(w+G),0)) for j,x in enumerate(cs)];rows.append(r)
  return rows
def head(t,sub=None):
  h=60+(34 if sub else 0);im=Image.new('RGB',(PW,h),(18,22,28));d=ImageDraw.Draw(im);d.text((G,12),t,font=F1,fill=(255,214,10))
  if sub:d.text((G,58),sub,font=F3,fill=(190,200,210))
  return [im]
def note(lines):
  h=10+len(lines)*30;im=Image.new('RGB',(PW,h),(18,22,28));d=ImageDraw.Draw(im)
  for i,t in enumerate(lines):d.text((G,6+i*30),t,font=F3,fill=(215,222,230))
  return [im]
SECS=[]
# 1. 現在 vs 新導航
s=head('車內導航（方案 A）模擬圖：現在 vs 新導航','星光工作室 Starlight Studio・2026-11-11・原型，尚未做進 App')
s+=note(['• 現在：中控螢幕是固定的假地圖（永遠「左轉 300 m」，跟實際路線無關），儀表中間也是固定「300 m」。',
         '• 新導航：用關卡自己的道路畫，轉彎點、距離跟遊戲同步；深色地圖、藍色路線、車頭朝上。',
         '• 直拿時中控螢幕在畫面外 → 新增擋風玻璃抬頭顯示（HUD）＋儀表中間小螢幕。'])
s+=blocks_grid([('base_ultra_430x932_zh_city_day.png','現在｜直拿｜那霸市區','P','base'),('new_ultra_430x932_zh_city_day.png','新導航｜直拿｜那霸市區','P','new')],2)
s+=blocks_grid([('base_ultra_430x932_zh_exit_day.png','現在｜直拿｜IC 出口前','P','base'),('new_ultra_430x932_zh_exit_day.png','新導航｜直拿｜IC 出口前','P','new')],2)
s+=blocks_grid([('base_ultra_932x430_zh_exit_day.png','現在｜橫拿｜上信越道 碓氷軽井沢 IC 出口前（高畫質）','L','base')],1)
s+=blocks_grid([('new_ultra_932x430_zh_exit_day.png','新導航｜橫拿｜同一位置（高畫質）','L','new')],1)
s+=blocks_grid([('base_ultra_932x430_zh_exit_day.png','現在｜中控螢幕放大','Z','base'),('new_ultra_932x430_zh_exit_day.png','新導航｜中控螢幕放大','Z','new')],2)
SECS.append(s)
# 2. 新導航・直拿・中文
s=head('新導航｜直拿（430×932）｜中文｜高畫質','每格只截擋風玻璃下半到儀表；上方是抬頭顯示，左下角是中控螢幕的一角')
s+=blocks_grid([(f'new_ultra_430x932_zh_{k}_{t}.png',f'{TODN[t]}｜{SCN[k]}','P','new') for t,ks in (('day',['city','etc','exit','mtn','oki']),('night',['city','exit','mtn','oki'])) for k in ks],2)
SECS.append(s)
# 3. 新導航・橫拿・中文
s=head('新導航｜橫拿（932×430）｜中文｜高畫質')
s+=blocks_grid([(f'new_ultra_932x430_zh_{k}_{t}.png',f'{TODN[t]}｜{SCN[k]}','L','new') for t,ks in (('day',['city','etc','exit','mtn','oki']),('night',['city','etc','exit','oki'])) for k in ks],1)
SECS.append(s)
# 4. 特寫（中文）
s=head('中控螢幕特寫｜中文','畫布原圖 2 倍（實際貼圖：高畫質 480×280、標準 320×196）；下方是抬頭顯示、儀表中間小螢幕')
s+=blocks_grid([(f'new_ultra_932x430_zh_{k}_{t}_big.png',f'{TODN[t]}｜{SCN[k]}','B','new') for t,ks in (('day',['city','etc','exit','mtn','oki']),('night',['city','etc','exit','oki'])) for k in ks],1)
s+=blocks_grid([(f'new_ultra_430x932_zh_{k}_day_hud.png',f'抬頭顯示｜{SCN[k]}','B','new') for k in ['city','etc','exit','mtn']],2)
s+=blocks_grid([(f'new_ultra_932x430_zh_{k}_day_cluster.png',f'儀表（中間小螢幕）｜{SCN[k]}','B','new') for k in ['city','exit']],2)
SECS.append(s)
# 5. 英文
s=head('English｜直拿／橫拿｜高畫質')
s+=blocks_grid([(f'new_ultra_430x932_en_{k}_day.png',f'英文｜白天｜{SCN[k]}','P','new') for k in ['city','etc','exit','mtn']],2)
s+=blocks_grid([(f'new_ultra_932x430_en_{k}_{t}.png',f'英文｜{TODN[t]}｜{SCN[k]}','L','new') for k,t in (('exit','day'),('etc','day'),('oki','day'),('mtn','night'),('city','night'))],1)
SECS.append(s)
s=head('English｜中控螢幕特寫')
s+=blocks_grid([(f'new_ultra_430x932_en_{k}_day_big.png',f'英文｜白天｜{SCN[k]}','B','new') for k in ['city','etc','exit','mtn','oki']],1)
s+=blocks_grid([(f'new_ultra_932x430_en_{k}_night_big.png',f'英文｜夜間｜{SCN[k]}','B','new') for k in ['mtn','city']],1)
SECS.append(s)
# 6. 標準畫質
s=head('標準畫質｜現在 vs 新導航','標準畫質沒有儀表中間小螢幕：直拿靠抬頭顯示，橫拿看中控螢幕')
s+=blocks_grid([('base_off_430x932_zh_city_day.png','現在｜直拿｜那霸市區','P','base'),('new_off_430x932_zh_city_day.png','新導航｜直拿｜那霸市區','P','new')],2)
s+=blocks_grid([('base_off_932x430_zh_exit_day.png','現在｜橫拿｜IC 出口前','L','base')],1)
s+=blocks_grid([('new_off_932x430_zh_exit_day.png','新導航｜橫拿｜IC 出口前','L','new')],1)
s+=blocks_grid([(f'new_off_430x932_zh_{k}_{t}.png',f'新導航｜{TODN[t]}｜{SCN[k]}','P','new') for k,t in (('exit','night'),('mtn','day'),('oki','night'),('city','night'))],2)
SECS.append(s)
s=head('標準畫質｜橫拿｜新導航')
s+=blocks_grid([(f'new_off_932x430_zh_{k}_{t}.png',f'{TODN[t]}｜{SCN[k]}','L','new') for k,t in (('city','day'),('etc','day'),('mtn','day'),('oki','day'),('exit','night'),('oki','night'))],1)
SECS.append(s)
# 分頁：每張 ≤ MAXH
pages=[];cur=[];hh=0
for sec in SECS:
  for b in sec:
    if hh+b.height>MAXH and cur:pages.append(cur);cur=[];hh=0
    cur.append(b);hh+=b.height
  if cur:pages.append(cur);cur=[];hh=0
for f in glob.glob(os.path.join(OUT,'nav_mockup*.png')):os.remove(f)
for i,p in enumerate(pages):
  H=sum(b.height for b in p)+G;im=Image.new('RGB',(PW,H),(18,22,28));y=0
  for b in p:im.paste(b,(0,y));y+=b.height
  fn=os.path.join(OUT,'nav_mockup.png' if i==0 else f'nav_mockup_{i+1}.png');im.save(fn,optimize=True);print(fn,im.size)
