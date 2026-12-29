# [1.9-REF] 給使用者看的改前改後圖（直式 1080 寬、上下排、繁體中文）
# 用法：python3 tools/ref19/compose.py <輸出.jpg> <標題> <改前的說明> <改前圖> <改後的說明> <改後圖>
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','flick'))
from compose import text,BG
from PIL import Image
out,title,la,a,lb,b=sys.argv[1:7];A,B=Image.open(a).convert('RGB'),Image.open(b).convert('RGB');h=A.size[1]
C=Image.new('RGB',(1080,104+2*(72+h)+12),BG);text(C,(540,54),title,54);y=104
for t,l,im,c in(('改前',la,A,(255,150,120)),('改後',lb,B,(120,225,150))):
    text(C,(28,y+36),t,46,c,'lm');text(C,(150,y+38),l,34,(215,225,232),'lm',False);C.paste(im,(0,y+72));y+=72+h
C.save(out,quality=93);print(out,C.size)
