# [1.2.1-UI] 改版前後對照（iPhone 13 直拿、中文）：python3 tools/ux/compose121.py → tools/work/ui121/ui121_compare.png
import os
from PIL import Image,ImageDraw,ImageFont
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work')
B=os.path.join(T,'ux','proposals');A=os.path.join(T,'ui121')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz):
  for n in ['NotoSansCJK-Bold.ttc','NotoSansCJKtc-Bold.otf','NotoSansCJK-Regular.ttc']:
    p=os.path.join(FD,n)
    if os.path.exists(p): return ImageFont.truetype(p,sz)
  return ImageFont.load_default()
R=[('1 結果頁慶祝',os.path.join(B,'P1_before.png'),os.path.join(A,'P1_result_cel_zh.png')),
   ('2 首頁＋5 標題',os.path.join(B,'P2_before.png'),os.path.join(A,'P2_home_zh.png')),
   ('3 關卡列表',os.path.join(B,'P3_before.png'),os.path.join(A,'P3_levels_bottom_zh.png')),
   ('4 看重播',os.path.join(B,'P4_before.png'),os.path.join(A,'P4_replay_zh.png')),
   ('5 首頁標題（英文）',os.path.join(T,'ux','after_home_after_pick_en_port.png'),os.path.join(A,'P2_home_en.png'))]
W=360;gap=16;head=56
rows=[(l,[Image.open(p).convert('RGB') for p in (a,b)]) for l,a,b in R]
rows=[(l,[i.resize((W,int(i.height*W/i.width))) for i in ims]) for l,ims in rows]
H=sum(head+max(i.height for i in ims)+gap for _,ims in rows)+gap
C=Image.new('RGB',(W*2+gap*3,H),(20,26,34));d=ImageDraw.Draw(C);f=font(28);y=gap
for l,ims in rows:
  for j,t in enumerate(['改版前：'+l,'改版後：'+l]): d.text((gap+j*(W+gap),y+10),t,fill=(255,210,0) if j else (200,210,220),font=f)
  for j,i in enumerate(ims): C.paste(i,(gap+j*(W+gap),y+head))
  y+=head+max(i.height for i in ims)+gap
C.save(os.path.join(A,'ui121_compare.png'));print(C.size)
