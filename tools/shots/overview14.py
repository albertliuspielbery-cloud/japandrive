# [1.4-STORE] 給使用者核准用的手機總覽圖（≤1080×1920、直式、繁體中文）：中文截圖 10 張＋預覽影片分鏡
# 用法：python3 tools/shots/overview14.py → /home/claude/out14/store/final/00_總覽_請核准.png
import os,glob,json
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT=os.environ.get('PREVIEW_DIR','/home/claude/out14/store/final')
FD='/usr/share/fonts/opentype/noto';FB=FD+'/NotoSansCJK-Black.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc';FM=FD+'/NotoSansCJK-Medium.ttc'
def font(p,s):return ImageFont.truetype(p,int(s),index=3)
SH=['01_left','02_snow','03_route','04_rules','05_etc','06_bear','07_nav','08_result','09_cars','10_map']
LB=['1 靠左','2 雪地','3 京都','4 平交道','5 ETC','6 熊','7 雨夜','8 結果頁','9 選車','10 地圖']
VS=[('oki',45,'靠左'),('rail',45,'平交道'),('etc',45,'ETC'),('ice',100,'黑冰'),('bear',60,'熊'),('kyoto',20,'京都'),('rain',22,'雨夜'),('crash',30,'追撞'),('crash#89',0,'結果頁'),('ui/map',30,'結尾')]
W=1080;g=14;bgc=(236,240,244);ink=(20,26,34);mut=(84,96,110)
o=Image.new('RGB',(W,1920),bgc);d=ImageDraw.Draw(o)
d.rectangle([0,0,W,112],fill=(16,24,38));d.text((28,40),'日本自駕道場 1.4 上架截圖與預覽影片',font=font(FB,40),fill=(255,255,255),anchor='lm')
d.text((28,88),'2026-12-09｜星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室',font=font(FM,24),fill=(190,200,214),anchor='lm')
y=130;d.text((28,y+18),'截圖（中文，10 張；英文版同構圖）',font=font(FBo,30),fill=ink,anchor='lm');y+=46
tw=(W-6*g)//5;th=int(tw*2868/1320)
for i,(k,lb) in enumerate(zip(SH,LB)):
    x=g+(i%5)*(tw+g);yy=y+(i//5)*(th+44)
    d.text((x,yy+17),lb,font=font(FBo,24),fill=ink,anchor='lm')
    p=os.path.join(R,'tools','work','asc14f','out_zh',k+'.png')
    if os.path.exists(p):o.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(x,yy+34))
y+=2*(th+44)+8
d.text((28,y+18),'預覽影片（28 秒，全部是遊戲實際畫面）',font=font(FBo,30),fill=ink,anchor='lm');y+=46
vw=(W-11*g)//10*2;vw=(W-6*g)//5;vh=int(vw*1920/886);sc=.62;vw2=int(vw*sc);vh2=int(vh*sc);gx=(W-5*vw2)//6
for i,(seg,f,lb) in enumerate(VS):
    x=gx+(i%5)*(vw2+gx);yy=y+(i//5)*(vh2+40)
    d.text((x,yy+15),'%d %s'%(i+1,lb),font=font(FBo,22),fill=ink,anchor='lm')
    fs=sorted(glob.glob(os.path.join(R,'tools','work','vid14','_frames_zh','*.jpg')))
    # 從剪好的影片格取（vid14.py 輸出、已含字幕）：該段起始格＋f
    cuts=json.load(open(os.path.join(R,'tools','work','vid14','zh_cuts.json')));c=[q for q in cuts if q[0]==seg.replace('/',':')][0];idx=c[1]+min(f,c[2]-1)
    if fs and idx<len(fs):o.paste(Image.open(fs[idx]).convert('RGB').resize((vw2,vh2),Image.LANCZOS),(x,yy+30))
y+=2*(vh2+40)+6
for t in ['・黃色「完整版」＝要購買才能玩的內容（Apple 規定要標）。撞車損壞只放在影片裡。',
          '・影片有字幕（App Store 靜音自動播放）；聲音軌是無聲的。']:
    d.text((28,y+16),t,font=font(FM,24),fill=mut,anchor='lm');y+=38
assert y<=1920,y
os.makedirs(OUT,exist_ok=True);p=os.path.join(OUT,'00_總覽_請核准.png');o.crop((0,0,W,min(1920,y+14))).save(p,optimize=True);print(p,y)
