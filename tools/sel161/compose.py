#!/usr/bin/env python3
# [1.6.1-SEL] 選車介面對照圖（直式 1080 寬、≤1920 高）：python3 tools/sel161/compose.py <截圖資料夾> <輸出資料夾>
import sys,os
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1] if len(sys.argv)>1 else 'tools/work/sel161';O=sys.argv[2] if len(sys.argv)>2 else '/home/claude/out161/sel';os.makedirs(O,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def F(sz,b=True):
  for n in (['NotoSansCJK-Bold.ttc'] if b else [])+['NotoSansCJK-Regular.ttc']:
    p=os.path.join(FD,n)
    if os.path.exists(p):return ImageFont.truetype(p,sz,index=2)   # index 2＝TC
  return ImageFont.load_default()
BG=(9,15,22);Y=(255,209,0);W=(236,242,247);M=(159,178,194)
def board(title,sub,items,out):
  cw=520;gap=16;pad=(1080-2*cw-gap)//2
  ims=[Image.open(os.path.join(D,f)).convert('RGB') for _,f in items]
  ims=[im.resize((cw,round(im.height*cw/im.width)),Image.LANCZOS) for im in ims]
  top=150;h=top+max(i.height for i in ims)+70
  c=Image.new('RGB',(1080,h),BG);d=ImageDraw.Draw(c)
  d.text((pad,28),title,font=F(46),fill=W);d.text((pad,92),sub,font=F(26,False),fill=M)
  for k,(lab,_) in enumerate(items):
    x=pad+k*(cw+gap);im=ims[k];c.paste(im,(x,top+44))
    col=Y if '改後' in lab else M
    d.rounded_rectangle((x,top,x+cw,top+38),radius=10,fill=(24,40,55));d.text((x+14,top+3),lab,font=F(25),fill=col)
    d.rectangle((x-1,top+43,x+cw,top+44+im.height),outline=(60,80,98),width=2)
  c.save(os.path.join(O,out),optimize=True);print(out,c.size)
board('選車介面 改前／改後','大預覽（遊戲 3D 車模型即時畫）＋規格星等條＋輪胎／驅動切換',[('改前','before_zh_yaris_all.png'),('改後','after_zh_yaris_all.png')],'1_繁中_改前改後.png')
board('換一台車＋依人數篩選','篩選「5–7 人」、選中型保母車（7–8 人）',[('改前','before_zh_noah_5.png'),('改後','after_zh_noah_5.png')],'2_選另一台_人數篩選.png')
board('英文介面（改後）','左：小型休旅（全部）　右：露營車（5–7 人）',[('改後 English','after_en_yaris_all.png'),('改後 English','after_en_camper_5.png')],'3_英文_改後.png')
# 4：iPhone SE 375×667（改前／改後；改後不用捲就看得到輪胎／驅動切換和車款列）
if os.path.exists(os.path.join(D,'before_zh_yaris_all_375x667.png')):
  board('小螢幕 iPhone SE（375×667）','輪胎／驅動切換、車款列不用捲就看得到',[('改前','before_zh_yaris_all_375x667.png'),('改後','after_zh_yaris_all_375x667.png')],'4_小螢幕_375x667.png')
else:
  board('小螢幕 iPhone SE（375×667）','輪胎／驅動切換、車款列不用捲就看得到',[('改後','after_zh_yaris_all_375x667.png'),('改後 English','after_en_hiace_8_375x667.png')],'4_小螢幕_375x667.png')
