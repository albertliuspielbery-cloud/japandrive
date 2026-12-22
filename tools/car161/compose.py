# [1.6.1-CAR] 改前／改後對照圖：1080×1920 直式、繁中標題
# 用法：python3 tools/car161/compose.py <輸出檔> <標題> <說明> <面板…>
#   面板＝「標籤|改前圖|改後圖」，1～2 組；每組上下排（改前在上、改後在下），2 組時左右並排
import sys,os
from PIL import Image,ImageDraw,ImageFont
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def F(sz,b=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'),sz,index=0)
out,title,sub=sys.argv[1],sys.argv[2],sys.argv[3];panels=[(p.split('|')+[''])[:4] for p in sys.argv[4:]]
W,H=1080,1920;img=Image.new('RGB',(W,H),(22,24,28));d=ImageDraw.Draw(img)
d.text((40,34),title,font=F(56),fill=(255,255,255))
y=118
for line in sub.split('\\n'):
    d.text((40,y),line,font=F(30,False),fill=(200,206,214));y+=44
top=y+16;n=len(panels);cw=(W-40*(n+1))//n;ch=(H-top-40-2*70)//2
for i,(lab,a,b,cr) in enumerate(panels):
    x=40+i*(cw+40)
    LB=(os.environ.get('LABELS') or '改前,改後').split(',')
    for j,(tag,f,col) in enumerate([(LB[0],a,(150,156,164)),(LB[1],b,(255,196,60))]):
        yy=top+j*(ch+70)
        d.text((x,yy),tag+('　'+lab if lab else ''),font=F(40),fill=col)
        im=Image.open(f).convert('RGB')
        if cr:
            q=[float(v) for v in cr.split(',')];im=im.crop((int(q[0]*im.width),int(q[1]*im.height),int(q[2]*im.width),int(q[3]*im.height)))
        r=max(cw/im.width,ch/im.height);im=im.resize((int(im.width*r+.5),int(im.height*r+.5)),Image.LANCZOS)
        ox=(im.width-cw)//2;oy=(im.height-ch)//2;im=im.crop((ox,oy,ox+cw,oy+ch))
        img.paste(im,(x,yy+58));d.rectangle([x-1,yy+57,x+cw,yy+58+ch],outline=col,width=3)
img.save(out,optimize=True);print(out,img.size)
