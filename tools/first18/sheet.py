# [1.8-FST] 看圖用的拼貼：python3 tools/first18/sheet.py <資料夾> <標籤 zh_p…>
import sys,glob
from PIL import Image
D,t=sys.argv[1],sys.argv[2];fs=sorted(glob.glob(f'{D}/{t}_*_*.png'),key=lambda f:int(f.split(t+'_')[1].split('_')[0]))
w,h=(390,844) if t.endswith('p') else (844,390);n=5 if t.endswith('p') else 2;m=5 if t.endswith('p') else 8
ims=[Image.open(f).convert('RGB').resize((w,h)) for f in fs]
for a in range(0,len(ims),m):
  g=ims[a:a+m];c=Image.new('RGB',(w*n,h*((len(g)+n-1)//n)))
  for k,i in enumerate(g):c.paste(i,(w*(k%n),h*(k//n)))
  c.save(f'{D}/sheet_{t}_{a//m}.png');print(f'{D}/sheet_{t}_{a//m}.png')
