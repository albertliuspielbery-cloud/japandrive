# [1.6.1-PHY] 車內俯仰 改前／改後對照圖（直式 1080 寬、≤1920 高）→ /home/claude/out161/phy/
# 用法：python3 tools/phy161/compose.py <改前tag> <改後tag> "<副標1>" "<副標2>" "<副標3>"
import os,sys
from PIL import Image, ImageDraw, ImageFont
W='/home/claude/wk/T161PHY/tools/work/phy161'; OUT='/home/claude/out161/phy'; os.makedirs(OUT,exist_ok=True)
FD='/usr/share/fonts/opentype/noto'
def font(sz,b=False): return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'),sz,index=3)
BG=(24,26,30); FG=(240,240,240); RED=(255,120,100); GRN=(120,220,140)
PRE,POST=sys.argv[1],sys.argv[2]; SUB=sys.argv[3:6]
SHOTS=[('車內俯仰_1_上坡7%_改前改後.png','箱根 7% 上坡（快到髮夾彎）','hakone_560'),
       ('車內俯仰_2_髮夾彎上坡_改前改後.png','箱根 髮夾彎上坡（3.5%）','hakone_595'),
       ('車內俯仰_3_下坡_改前改後.png','箱根 下坡（−3%）','hakone_1720')]
for (name,title,k),sub in zip(SHOTS,SUB):
    B=Image.open(os.path.join(W,f'{PRE}_{k}.png')).convert('RGB'); A=Image.open(os.path.join(W,f'{POST}_{k}.png')).convert('RGB')
    w=520; B=B.resize((w,round(B.height*w/B.width))); A=A.resize((w,round(A.height*w/A.width)))
    H=200+B.height+20; assert H<=1920
    img=Image.new('RGB',(1080,H),BG); d=ImageDraw.Draw(img)
    d.text((20,18),title,font=font(48,True),fill=FG); d.text((20,86),sub,font=font(30),fill=(200,205,210))
    for x,I,lab,c in ((0,B,'改前（1.6）',RED),(540,A,'改後',GRN)):
        d.text((x+20,138),lab,font=font(40,True),fill=(255,214,0)); img.paste(I,(x,200))
    img.save(os.path.join(OUT,name)); print(name,img.size)
