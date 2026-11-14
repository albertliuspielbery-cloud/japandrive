# [1.2.1-UX] 選車前後對照（直拿）：python3 tools/ux/compose.py → tools/work/ux/carpick_compare.png
import os,sys
from PIL import Image,ImageDraw,ImageFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','ux')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz):
  for n in ['NotoSansCJK-Bold.ttc','NotoSansCJKtc-Bold.otf','NotoSansCJK-Regular.ttc']:
    p=os.path.join(FD,n)
    if os.path.exists(p): return ImageFont.truetype(p,sz)
  return ImageFont.load_default()
def grid(pairs,out,W=520):
  rows=[]
  for lab,a,b in pairs:
    ims=[Image.open(os.path.join(D,x)).convert('RGB') for x in (a,b)]
    ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
    rows.append((lab,ims))
  head=64;gap=16;H=sum(head+max(i.height for i in ims)+gap for _,ims in rows)+gap
  C=Image.new('RGB',(W*2+gap*3,H),(20,26,34));d=ImageDraw.Draw(C);f=font(30);y=gap
  for lab,ims in rows:
    for j,t in enumerate(['改版前：'+lab,'改版後：'+lab]):
      d.text((gap+j*(W+gap),y+12),t,fill=(255,209,0) if j else (200,210,220),font=f)
    for j,i in enumerate(ims): C.paste(i,(gap+j*(W+gap),y+head))
    y+=head+max(i.height for i in ims)+gap
  C.save(os.path.join(D,out));print(out,C.size)
grid([('打開選車','before_carpick_zh_port.png','after_carpick_zh_port.png'),
      ('點了中型保母車、換深藍','before_carpick_sel_zh_port.png','after_carpick_sel_zh_port.png')],'carpick_compare.png')
# 其他畫面提案：每項一張（左現況、右改後示意）＋總覽
D0=D;D=os.path.join(D0,'proposals')
P=[('P1','結果頁：慶祝星星蓋住標題 → 加暗底、星星下移'),('P3','關卡：空成績格像不能按、底部長說明 → 虛線空格＋一行連結'),('P4','結果頁：「看重播」太不起眼 → 整排黃框按鈕')]
for k,lab in P: grid([(lab.split('：')[0],k+'_before.png',k+'_after.png')],k+'_compare.png',W=390)
grid([(k+' '+lab.split('：')[0],k+'_before.png',k+'_after.png') for k,lab in P],'overview.png',W=360)
