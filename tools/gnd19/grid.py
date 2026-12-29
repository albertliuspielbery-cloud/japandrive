# [1.9-GND] 逐關縮圖：每一格上＝改前、下＝改後。python3 grid.py 輸出.jpg 欄數 寬 清單檔 [畫質]（清單＝survey.js 那種）
import sys,os
from PIL import Image,ImageDraw,ImageFont
# D＝圖的資料夾
out,cols,w,lst=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];Q=sys.argv[5] if len(sys.argv)>5 else 'hi'
D=os.environ.get('D',os.path.join(os.path.dirname(os.path.abspath(__file__)),'tmp','sv'));y0,y1=float(os.environ.get('Y0','.2')),float(os.environ.get('Y1','.72'))
f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',int(w*.075),index=3)
L=[x.strip().split('|')[0].split(':') for x in open(lst,encoding='utf8') if x.strip() and x[0]!='#'];N={}
for x in open(lst,encoding='utf8'):
    if '|' in x:N[':'.join(x.strip().split('|')[0].split(':'))]=x.strip().split('|')[1]
R=[]
for q in L:
    k='_'.join([q[0].replace('@','-'),q[1],(q[2] if len(q)>2 else 'day'),Q]);ims=[]
    for t in ('b','a'):
        p=f'{D}/{k}_{t}.png'
        if os.path.exists(p):
            i=Image.open(p).convert('RGB');h=round(i.height*w/i.width);ims.append(i.resize((w,h),Image.LANCZOS).crop((0,int(h*y0),w,int(h*y1))))
        else:ims.append(None)
    R.append((N.get(':'.join(q),' '.join(q)),ims))
hh=int(w*852/393*y1)-int(w*852/393*y0);T=int(w*.12);C=(hh*2+T+6);rows=(len(R)+cols-1)//cols;W=Image.new('RGB',(cols*(w+6),rows*C),(16,26,22));d=ImageDraw.Draw(W)
for n,(t,ims) in enumerate(R):
    x,y=n%cols*(w+6),n//cols*C;d.text((x+4,y+1),t,font=f,fill=(255,255,255))
    for j,i in enumerate(ims):
        if i:W.paste(i,(x,y+T+j*(hh+2)))
W.save(out,quality=88);print(out,W.size)
