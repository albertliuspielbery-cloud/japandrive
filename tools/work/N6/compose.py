# [1.2-N6] 修改前後對照：只放有差異的畫面；每張高 ≤5000px
import os,sys
from PIL import Image,ImageDraw,ImageFont,ImageChops
D=os.path.dirname(os.path.abspath(__file__));B=os.path.join(D,'before');A=os.path.join(D,'after')
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';font=ImageFont.truetype(F,26)
LAB={'book':'大補帖','signs':'號誌圖鑑','check':'行前清單（學習分頁）','guide':'學習分頁','judge':'題庫：出發前的判斷','judge2':'題庫：交通規則','judge3':'題庫：一般駕駛','brief':'關卡說明','about':'關於頁'}
names=sorted(f for f in os.listdir(B) if f.endswith('.png') and os.path.exists(os.path.join(A,f)))
rows=[]
for f in names:
  a=Image.open(os.path.join(B,f)).convert('RGB');b=Image.open(os.path.join(A,f)).convert('RGB')
  if a.size==b.size and ImageChops.difference(a,b).getbbox() is None: continue
  s=0.6;a=a.resize((int(a.width*s),int(a.height*s)));b=b.resize((int(b.width*s),int(b.height*s)))
  k=f[5:-4];base=k.split('_')[0];lab=LAB.get(base,base)+'　'+k.split('_',1)[-1] if '_' in k else LAB.get(base,base)
  h=48+max(a.height,b.height);im=Image.new('RGB',(a.width+b.width+30,h),'white');d=ImageDraw.Draw(im)
  d.text((10,8),lab+'　（左：改前　右：改後）',fill='black',font=font);im.paste(a,(10,48));im.paste(b,(a.width+20,48));rows.append(im)
print('diff rows',len(rows))
pages=[];cur=[];H=0
for r in rows:
  if H+r.height>5000 and cur: pages.append(cur);cur=[];H=0
  cur.append(r);H+=r.height+10
if cur: pages.append(cur)
for i,p in enumerate(pages,1):
  W=max(r.width for r in p);im=Image.new('RGB',(W,sum(r.height+10 for r in p)),'#888')
  y=0
  for r in p: im.paste(r,(0,y));y+=r.height+10
  im.save(os.path.join(D,'compare_%02d.png'%i))
print('pages',len(pages))
