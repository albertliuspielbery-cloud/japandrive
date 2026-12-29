# 小圖排成一張（自己看用）：python3 mont.py 輸出.jpg 每張寬 圖…
import sys
from PIL import Image
o,w=sys.argv[1],int(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:]];I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I]
C=Image.new('RGB',(sum(i.width for i in I)+4*(len(I)-1),max(i.height for i in I)));x=0
for i in I:C.paste(i,(x,0));x+=i.width+4
C.save(o,quality=88);print(o,C.size)
