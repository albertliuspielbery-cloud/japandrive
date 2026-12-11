# [1.5-SNOWGAP] 改前／改後對照圖（直式 1080×1920 以內，繁中）
# 用法：python3 tools/snowgap/compose.py <清單.json> <輸出資料夾>
#   清單：[{"page":1,"title":"…","sub":"…","before":"raw/b_….png","after":"raw/a_….png"},…]（路徑相對 tools/work/snowgap/）
import json,os,sys
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));W=os.path.join(HERE,'..','work','snowgap')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=False):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=0)
items=json.load(open(sys.argv[1],encoding='utf8'));out=sys.argv[2];os.makedirs(out,exist_ok=True)
pages=sorted(set(i['page'] for i in items))
for pg in pages:
    rows=[i for i in items if i['page']==pg];PW=1080;cw=(PW-3*16)//2
    ims=[]
    for r in rows:
        a=Image.open(os.path.join(W,r['before'])).convert('RGB');b=Image.open(os.path.join(W,r['after'])).convert('RGB')
        h=round(a.height*cw/a.width);ims.append((r,a.resize((cw,h),Image.LANCZOS),b.resize((cw,h),Image.LANCZOS),h))
    H=150+sum(108+h+18 for _,_,_,h in ims)+70;H=min(H,1920)
    img=Image.new('RGB',(PW,H),(246,247,249));d=ImageDraw.Draw(img)
    d.text((PW//2,58),'改前／改後',font=font(56,True),fill=(28,32,40),anchor='mm')
    d.text((PW//2,112),'冬天路邊入口：雪牆在入口斷開、兩端是斜的剷雪斷面（%d／%d）'%(pg,len(pages)),font=font(30),fill=(70,76,88),anchor='mm')
    y=150
    for r,a,b,h in ims:
        d.text((24,y+8),r['title'],font=font(36,True),fill=(28,32,40))
        d.text((24,y+56),r.get('sub',''),font=font(26),fill=(90,96,108))
        y+=100
        for k,(im,lab,col) in enumerate([(a,'改前',(176,60,52)),(b,'改後',(40,120,70))]):
            x=16+k*(cw+16);img.paste(im,(x,y));d.rounded_rectangle((x+10,y+10,x+118,y+60),radius=10,fill=col);d.text((x+64,y+35),lab,font=font(30,True),fill=(255,255,255),anchor='mm')
        y+=h+26
    d.text((PW//2,H-34),'日本自駕道場 1.5（測試畫面）',font=font(24),fill=(120,126,138),anchor='mm')
    p=os.path.join(out,'snowgap_改前改後_%d.png'%pg);img.save(p,optimize=True);print(p,img.size)
