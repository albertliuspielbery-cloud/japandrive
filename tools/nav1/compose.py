# [1.2-N1] 車內導航總覽：每格中文標示；手機直看，每張 ≤5000 px 高，超過就拆 _2、_3…
# 用法：python3 tools/nav1/compose.py   （讀 tools/work/N1/raw/，改前圖讀 tools/work/N1/base/，輸出 tools/work/N1/nav_*.png）
import os,glob
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__));W=os.path.join(R,'..','work','N1');RAW=os.path.join(W,'raw');BASE=os.path.join(W,'base')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=True):
  p=os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc')
  return ImageFont.truetype(p,sz,index=3) if os.path.exists(p) else ImageFont.load_default()
F1,F2,F3=font(34),font(22),font(19,False)
PW,G,MAXH=900,12,5000;BG=(18,22,28)
SCN={'city':'沖繩 那霸市區：路口右轉前','etc':'沖繩 那霸 IC：ETC 柵欄前','okend':'沖繩自動車道：許田 IC 終點前','oki':'沖繩 國道 58 號 海邊','exit':'長野 上信越道：碓氷軽井沢 IC 出口前',
 'mtn':'長野 下交流道後山路','gifu':'岐阜 東海北陸道：白川郷 IC 出口前','kyushu':'九州 大分自動車道：湯布院 IC 出口前','biei':'北海道 國道 237 號：美瑛','sapporo':'北海道 札幌市區',
 'hwy':'基礎・高速公路：ETC 車道','hwypa':'基礎・高速公路：PA 出口前','tcity':'基礎・市區路口：右轉前','rules':'交通規則：右轉前','park':'停車場：出口','rain':'雨天夜間',
 'citysnow':'進階・市區大雪','mtnsnow':'進階・山路大雪','free':'自由練習（沒有地名）','down':'技巧關・長下坡（沒有地名）','endless':'無限雪路（已開距離）','pad':'打滑練習場'}
CARN={'kei':'輕自動車','aqua':'小型油電掀背','fit':'小型掀背','yaris':'小休旅','prius':'油電轎車','forester':'四驅休旅','freed':'小型 MPV','sienta':'小型 MPV（2）','noah':'MPV','serena':'MPV（浮動螢幕）','alphard':'豪華 MPV（超寬螢幕）','hiace':'廂型車（收音機面板）'}
TODN={'day':'白天','night':'夜間'};HQN={'off':'標準','on':'高畫質','ultra':'極高'};LN={'zh':'中文','en':'英文'}
def load(p):return Image.open(p).convert('RGB') if p and os.path.exists(p) else None
def fitw(im,w):return im.resize((w,max(1,round(im.height*w/im.width))),Image.LANCZOS)
def crop(im,kind):
  W_,H_=im.size
  if kind=='P':return im.crop((0,int(H_*.3),W_,int(H_*.74)))   # 直拿：擋風玻璃下半＋HUD＋儀表
  if kind=='L':return im.crop((0,int(H_*.2),W_,H_))
  if kind=='ZH':return im.crop((int(W_*.25),int(H_*.48),int(W_*.62),int(H_*.8)))   # 橫拿高畫質：中控＋儀表
  if kind=='ZS':return im.crop((int(W_*.2),int(H_*.62),int(W_*.62),int(H_*1.0)))   # 橫拿標準：中控＋儀表
  return im
def cell(path,lab,kind,w,tag=None):
  im=load(path)
  if im is None:im=Image.new('RGB',(w,int(w*.5)),(60,60,60));ImageDraw.Draw(im).text((10,10),'缺圖 '+os.path.basename(path or ''),font=F3,fill='white')
  else:im=fitw(crop(im,kind),w)
  c=Image.new('RGB',(w,im.height+32),BG);d=ImageDraw.Draw(c);col=(64,48,40) if tag=='base' else (30,64,110) if tag=='new' else (34,40,48)
  d.rectangle((0,0,w,30),fill=col);f=F2 if w>500 else F3
  while d.textlength(lab,font=f)>w-12 and f.size>12:f=font(f.size-1,f is not F3)
  d.text((6,2),lab,font=f,fill='white');c.paste(im,(0,32));return c
def grid(cells,cols):
  w=(PW-(cols+1)*G)//cols;rows=[]
  for i in range(0,len(cells),cols):
    cs=[cell(*c[:3],w,*(c[3:] or [None])) for c in cells[i:i+cols]];h=max(x.height for x in cs)
    r=Image.new('RGB',(PW,h+G),BG);[r.paste(x,(G+j*(w+G),0)) for j,x in enumerate(cs)];rows.append(r)
  return rows
def head(t,sub=None):
  im=Image.new('RGB',(PW,60+(32 if sub else 0)),BG);d=ImageDraw.Draw(im);d.text((G,10),t,font=F1,fill=(255,214,10))
  if sub:d.text((G,56),sub,font=F3,fill=(190,200,210))
  return[im]
def note(lines):
  im=Image.new('RGB',(PW,10+len(lines)*28),BG);d=ImageDraw.Draw(im)
  for i,t in enumerate(lines):d.text((G,5+i*28),t,font=F3,fill=(215,222,230))
  return[im]
def raw(tag,hq,sz,lang,scn,tod,car=None):return os.path.join(RAW,f'{tag}_{hq}_{sz}_{lang}_{scn}_{tod}'+(f'_{car}' if car else '')+'.png')
def ex(p):return os.path.exists(p)
def save(name,rows):
  pages=[];cur=[];h=0
  for r in rows:
    if h+r.height>MAXH and cur:pages.append(cur);cur=[];h=0
    cur.append(r);h+=r.height
  if cur:pages.append(cur)
  for i,pg in enumerate(pages):
    im=Image.new('RGB',(PW,sum(x.height for x in pg)+G),BG);y=0
    for x in pg:im.paste(x,(0,y));y+=x.height
    fn=os.path.join(W,name+('' if i==0 else f'_{i+1}')+'.png');im.save(fn,optimize=True);print(fn,im.size)
SUB='星光工作室 Starlight Studio・2026-11-11・1.2 車內導航（方案 A）正式版'
# 1 前後對照
r=head('車內導航：改前（1.1）vs 改後（1.2）',SUB)
r+=note(['• 改前：中控螢幕是固定假地圖（永遠「300 m」），儀表中間也是固定「300 m」。',
         '• 改後：用關卡自己的道路畫，轉彎點、距離和遊戲同步；直拿加擋風玻璃抬頭顯示（HUD）。',
         '• 高畫質：中控螢幕上移 3.5 cm、黑框加寬；儀表中間小螢幕顯示真的下一個動作。'])
B=lambda n:os.path.join(BASE,n)
r+=grid([(B('base_ultra_430x932_zh_city_day.png'),'改前｜直拿 極高｜那霸市區','P','base'),(raw('n','ultra','430x932','zh','city','day'),'改後｜直拿 極高｜那霸市區','P','new')],2)
r+=grid([(B('base_ultra_430x932_zh_exit_day.png'),'改前｜直拿 極高｜IC 出口前','P','base'),(raw('n','ultra','430x932','zh','exit','day'),'改後｜直拿 極高｜IC 出口前','P','new')],2)
r+=grid([(B('base_ultra_932x430_zh_exit_day.png'),'改前｜橫拿 極高｜碓氷軽井沢 IC 出口前','L','base')],1)
r+=grid([(raw('n','ultra','932x430','zh','exit','day'),'改後｜橫拿 極高｜同一位置（螢幕上移 3.5 cm、黑框）','L','new')],1)
r+=grid([(B('base_off_932x430_zh_city_day.png'),'改前｜橫拿 標準｜那霸市區','ZS','base'),(raw('n','off','932x430','zh','city','day'),'改後｜橫拿 標準｜那霸市區','ZS','new')],2)
r+=grid([(B('base_ultra_932x430_zh_exit_day.png'),'改前｜高畫質 中控＋儀表特寫','ZH','base'),(raw('n','ultra','932x430','zh','exit','day'),'改後｜高畫質 中控＋儀表特寫','ZH','new')],2)
save('nav_before_after',r)
# 2 直拿 極高 中文 白天：各關
r=head('直拿｜極高｜中文｜白天：各關',SUB)+note(['每格只截擋風玻璃下半到儀表：上方是抬頭顯示（HUD），左下角是中控螢幕的一角，儀表中間是下一個動作。'])
r+=grid([(raw('n','ultra','430x932','zh',k,'day'),'白天｜'+SCN[k],'P') for k in SCN if ex(raw('n','ultra','430x932','zh',k,'day'))],2)
save('nav_portrait_zh',r)
# 3 夜間、英文
r=head('夜間｜英文（地名羅馬拼音）',SUB)
c=[]
for hq,sz in(('ultra','430x932'),('ultra','932x430'),('off','932x430'),('off','430x932')):
  for k in SCN:
    p=raw('n',hq,sz,'zh',k,'night')
    if ex(p):c.append((p,f'夜間｜{"直拿" if sz=="430x932" else "橫拿"} {HQN[hq]}｜{SCN[k]}','P' if sz=='430x932' else 'L'))
r+=grid([x for x in c if x[2]=='P'],2)+grid([x for x in c if x[2]=='L'],2)
c=[]
for hq,sz in(('ultra','430x932'),('ultra','932x430'),('off','932x430')):
  for k in SCN:
    p=raw('n',hq,sz,'en',k,'day')
    if ex(p):c.append((p,f'英文｜{"直拿" if sz=="430x932" else "橫拿"} {HQN[hq]}｜{SCN[k]}','P' if sz=='430x932' else 'L'))
r+=grid([x for x in c if x[2]=='P'],2)+grid([x for x in c if x[2]=='L'],2)
save('nav_night_en',r)
# 4 橫拿：標準與極高
r=head('橫拿｜標準與極高｜中文',SUB)
c=[]
for hq in('off','ultra'):
  for k in SCN:
    p=raw('n',hq,'932x430','zh',k,'day')
    if ex(p):c.append((p,f'白天｜橫拿 {HQN[hq]}｜{SCN[k]}','L'))
  for k in SCN:
    p=raw('n',hq,'430x932','zh',k,'day')
    if hq=='off' and ex(p):c.append((p,f'白天｜直拿 標準｜{SCN[k]}','P'))
r+=grid([x for x in c if x[2]=='L'],2)+grid([x for x in c if x[2]=='P'],2)
save('nav_landscape',r)
# 5 12 台車：標準內裝（螢幕不擋路）
r=head('12 台車｜標準內裝｜橫拿＋直拿',SUB)+note(['逐台確認：中控螢幕都在儀表板上，不擋路面；廂型車只有收音機面板 → 改成細長導航條。'])
cars=list(CARN)
r+=grid([(raw('n','off','932x430','zh','city','day',k),'橫拿 標準｜'+CARN[k],'L') for k in cars],2)
r+=grid([(raw('n','off','430x932','zh','city','day',k),'直拿 標準｜'+CARN[k],'P') for k in cars],3)
save('nav_cars',r)
# 6 中控螢幕原圖特寫
r=head('中控螢幕原圖（2 倍放大畫）',SUB)
c=[]
for f in sorted(glob.glob(os.path.join(RAW,'n_*_big.png'))):
  b=os.path.basename(f)[2:-8].split('_');hq,sz,lang,k,tod=b[0],b[1],b[2],b[3],b[4]
  c.append((f,f'{TODN.get(tod,tod)}｜{LN.get(lang,lang)}｜{SCN.get(k,k)}','N'))
r+=grid(c,2)
c=[(f,'HUD｜'+SCN.get(os.path.basename(f)[2:].split('_')[3],''),'N') for f in sorted(glob.glob(os.path.join(RAW,'n_*_hud.png')))][:8]
r+=grid(c,2)
c=[(f,'高畫質儀表｜'+SCN.get(os.path.basename(f)[2:].split('_')[3],''),'N') for f in sorted(glob.glob(os.path.join(RAW,'n_*_cluster.png')))][:6]
r+=grid(c,2)
save('nav_closeup',r)
