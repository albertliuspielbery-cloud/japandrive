# [1.6-REST] 改前／改後對照圖（直式 1080×1920 以內，繁中）→ /home/claude/out16/rest/
# 用法：python3 tools/rest16/compose.py
import os
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));W=os.path.join(HERE,'..','work','rest16','raw');OUT='/home/claude/out16/rest';os.makedirs(OUT,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,bold=False):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'),sz,index=0)
def crop(p):
    im=Image.open(os.path.join(W,p)).convert('RGB')
    return im.crop((0,40,430,600)) if im.size==(430,932) else im
PAGES=[
 ('夏天無限自駕路：店家入口的護欄開口，可以開進去停',[
  ('① 小鎮便利商店（標準畫質）','開車視角：護欄管在入口斷開，停車場鋪平',('b_off_endless_3719_9_22.png','a_off_endless_3719_9_22.png')),
  ('② 小鎮便利商店（上方看）','入口寬度對齊護欄管的接縫；斷口外的護欄照樣撞得到',('b_off_endless_3719_9_-4.png','a_off_endless_3719_9_-4.png')),
  ('③ 郊外加油站（標準畫質）','開車視角：W 型護欄在入口斷開，加油站前面鋪成柏油',('b_off_endless_1445_-9_22.png','a_off_endless_1445_-9_22.png'))]),
 ('夏天無限自駕路（續）＋超商休息小任務',[
  ('④ 郊外加油站（上方看）','原本草地上的灌木收掉，店面、加油機、雨棚柱都撞得到',('b_off_endless_1445_-9_-4.png','a_off_endless_1445_-9_-4.png')),
  ('⑤ 休息小任務：教練建議休息','開一段時間後，前方店家的停車場亮起一格黃框',('rs_b_sumA.png','rs_a_sumA.png'))]),
 ('超商休息小任務：停進黃框 3 秒＝休息完成',[
  ('⑥ 夏天：小鎮便利商店','停穩 3 秒黃框變綠，教練稱讚＋第一次有成就',('rs_b_sumP.png','rs_a_sumP.png')),
  ('⑦ 冬天：輕井澤店家停車場','冬天剷開的停車場一樣可以休息（不休息不扣分）',('rs_b_winP.png','rs_a_winP.png'))])]
for pi,(sub,rows) in enumerate(PAGES,1):
    PW=1080;cw=(PW-3*16)//2;ims=[]
    for t,s2,(b,a) in rows:
        A=crop(b);B=crop(a);h=round(A.height*cw/A.width);ims.append((t,s2,A.resize((cw,h),Image.LANCZOS),B.resize((cw,h),Image.LANCZOS),h))
    H=min(1920,150+sum(108+h+26 for *_,h in ims)+70)
    img=Image.new('RGB',(PW,H),(246,247,249));d=ImageDraw.Draw(img)
    d.text((PW//2,58),'改前／改後',font=font(56,True),fill=(28,32,40),anchor='mm')
    d.text((PW//2,112),'%s（%d／%d）'%(sub,pi,len(PAGES)),font=font(30),fill=(70,76,88),anchor='mm')
    y=150
    for t,s2,A,B,h in ims:
        d.text((24,y+8),t,font=font(36,True),fill=(28,32,40));d.text((24,y+56),s2,font=font(26),fill=(90,96,108));y+=100
        for k,(im,lab,col) in enumerate([(A,'改前',(176,60,52)),(B,'改後',(40,120,70))]):
            x=16+k*(cw+16);img.paste(im,(x,y));d.rounded_rectangle((x+10,y+10,x+118,y+60),radius=10,fill=col);d.text((x+64,y+35),lab,font=font(30,True),fill=(255,255,255),anchor='mm')
        y+=h+26
    d.text((PW//2,H-34),'日本自駕道場 1.6（測試畫面）',font=font(24),fill=(120,126,138),anchor='mm')
    p=os.path.join(OUT,'rest_改前改後_%d.png'%pi);img.save(p,optimize=True);print(p,img.size)
