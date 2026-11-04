# 審查用縮圖表：python3 tools/rev2/sheet.py out.png file1 file2 ...（每列 4 張，標檔名）
import sys,os
from PIL import Image,ImageDraw,ImageFont
out=sys.argv[1];fs=sys.argv[2:];N=int(os.environ.get('COLS','4'));CW=int(os.environ.get('CW','300'))
ims=[Image.open(f).convert('RGB') for f in fs];CH=max(int(CW*i.height/i.width) for i in ims)
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',16,index=3)
rows=(len(ims)+N-1)//N;S=Image.new('RGB',(N*(CW+6),rows*(CH+24)),(20,20,20));d=ImageDraw.Draw(S)
for k,(f,i) in enumerate(zip(fs,ims)):
  x=(k%N)*(CW+6);y=(k//N)*(CH+24);S.paste(i.resize((CW,int(CW*i.height/i.width)),Image.LANCZOS),(x,y+22));d.text((x+2,y+1),os.path.basename(f)[:40],font=F,fill='yellow')
S.save(out)
