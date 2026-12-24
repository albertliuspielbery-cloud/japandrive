# 把 look 資料夾裡同一組的圖拼成一張：python3 sheet.py <前綴> <輸出> <欄數> <縮放>
import sys,glob,os
from PIL import Image
d=os.path.join(os.path.dirname(__file__),'..','work','review18','look');p,o,c,k=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
F=sorted(glob.glob(os.path.join(d,p+'*.png')));I=[Image.open(f).convert('RGB') for f in F];w,h=int(I[0].width*k),int(I[0].height*k);r=(len(I)+c-1)//c
S=Image.new('RGB',(w*c,h*r));[S.paste(i.resize((w,h)),((n%c)*w,(n//c)*h)) for n,i in enumerate(I)];S.save(o);print([os.path.basename(f) for f in F],S.size)
