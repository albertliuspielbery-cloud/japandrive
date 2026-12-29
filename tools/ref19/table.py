# [1.9-REF] 縮圖總表：每關、每個時段、每台車，左＝改前（同一格把開關關掉）、右＝改後
# 用法：python3 tools/ref19/table.py <輸出.jpg> <標題> <每列幾組> <圖資料夾> <檔名開頭=中文名,…>
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','flick'))
from compose import text,BG
from PIL import Image
out,title,cols,d,items=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],[x.split('=') for x in sys.argv[5].split(',')]
W=1080;cw=W//cols;tw=(cw-8)//2;rows=-(-len(items)//cols);im0=Image.open(f'{d}/{items[0][0]}_hi_a.png');th=round(tw*im0.size[1]/im0.size[0]);rh=th+34
C=Image.new('RGB',(W,96+rows*rh+8),BG);text(C,(W//2,36),title,38);text(C,(W//2,76),'每組左邊改前、右邊改後',22,(190,205,215),'mm',False)
for i,(k,n) in enumerate(items):
    x,y=(i%cols)*cw+4,96+(i//cols)*rh;text(C,(x+4,y+17),n,24,(255,255,255),'lm')
    for j,t in enumerate('oa'):C.paste(Image.open(f'{d}/{k}_hi_{t}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x+j*tw,y+34))
C.save(out,quality=90);print(out,C.size)
