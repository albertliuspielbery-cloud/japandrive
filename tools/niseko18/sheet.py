# 小樣拼圖（自己檢查用）：python3 sheet.py <輸出> <圖…>
import sys
from PIL import Image
I=[Image.open(p).convert('RGB') for p in sys.argv[2:]];h=760;I=[i.resize((int(i.width*h/i.height),h)) for i in I];w=sum(i.width+6 for i in I);o=Image.new('RGB',(w,h),(255,0,255));x=0
for i in I:o.paste(i,(x,0));x+=i.width+6
o.save(sys.argv[1])
