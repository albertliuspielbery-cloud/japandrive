# [1.9-GND] 把幾張圖上下排（上＝改前 b、下＝改後 a）給自己看：python3 sheet.py 輸出 關_里程_畫質 …
import sys,os
from PIL import Image
D=os.environ.get('D',os.path.join(os.path.dirname(os.path.abspath(__file__)),'tmp'));L=sys.argv[2:];ims=[[Image.open(f'{D}/{k}_{t}.png').convert('RGB') for t in os.environ.get('T','b,a').split(',')] for k in L]
w=max(i.width for r in ims for i in r);h=max(i.height for r in ims for i in r);y0=int(h*float(os.environ.get('Y0','.2')));y1=int(h*float(os.environ.get('Y1','.85')))
W=Image.new('RGB',(w*len(L),(y1-y0)*len(ims[0])))
for x,r in enumerate(ims):
    for y,i in enumerate(r):W.paste(i.resize((w,h)).crop((0,y0,w,y1)),(x*w,y*(y1-y0)))
W.save(sys.argv[1])
