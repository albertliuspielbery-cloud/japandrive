#!/usr/bin/env python3
# [1.7-REGION] 對照圖（直式 1080 寬、≤1920 高）：python3 tools/region17/compose.py → /home/claude/out17/d/
import os
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'..','work','region17','shots');O='/home/claude/out17/d';os.makedirs(O,exist_ok=True)
FD='/usr/share/fonts/opentype/noto'
def F(sz,b=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'),sz,index=2)
NAVY=(18,28,45);BG=(243,245,247);INK=(20,32,43);SUB=(150,168,190);RED=(200,38,38)
def base(h,title,sub):
  c=Image.new('RGB',(1080,h),BG);d=ImageDraw.Draw(c);d.rectangle((0,0,1080,150),fill=NAVY);d.text((36,24),title,font=F(48),fill=(255,255,255));d.text((36,94),sub,font=F(27,False),fill=SUB)
  d.rectangle((0,h-56,1080,h),fill=NAVY);d.text((36,h-46),'© 2026 星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜提案 2026-12-22',font=F(23,False),fill=SUB);return c,d
def crop(n,y0,y1):   # y 用 844 高的畫面座標
  im=Image.open(os.path.join(D,n+'.png')).convert('RGB');s=im.width/390;return im.crop((0,round(y0*s),im.width,round(y1*s)))
def put(c,d,im,x,y,w,lab,col=RED):
  im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
  if lab:tw=d.textlength(lab,font=F(26));d.rounded_rectangle((x,y,x+tw+28,y+42),radius=10,fill=col);d.text((x+14,y+3),lab,font=F(26),fill=(255,255,255));y+=50
  c.paste(im,(x,y));d.rectangle((x-1,y-1,x+w,y+im.height),outline=(120,136,150),width=2);return y+im.height
def save(c,n):c.save(os.path.join(O,n),optimize=True);print(n,c.size)
def note(d,y,ls):
  for t in ls:d.text((36,y),t,font=F(26,False),fill=INK);y+=40
  return y
def main():
  # ①
  w=496;h1=round(844*w/390);H=150+24+50+h1+20+130+56;c,d=base(H,'你平常在哪裡開車？','第一次開 App 問一次，之後在「設定」可以改')
  put(c,d,crop('ask_hk',0,844),36,174,w,'第一次開 App（香港手機）');put(c,d,crop('set_hk',0,844),548,174,w,'設定頁',(31,79,174))
  note(d,H-56-130,['・依手機的語言地區和時區預選，按一下就好；舊玩家更新後也只問一次。','・開車中不會跳出來。選擇只存在這台手機，不上傳。']);save(c,'1_地區選單.png')
  c,d=base(H,'地區選單：英文版','手機語言是英文時的樣子（圖為美國手機）')
  put(c,d,crop('ask_en',0,844),36,174,w,'第一次開 App');put(c,d,crop('set_en',0,844),548,174,w,'設定頁',(31,79,174))
  note(d,H-56-130,['・旗幟只是輔助，旁邊一定有文字；用 MIT 授權的 flag-icons，圖案沒有改。','・「其他」用地球圖示。']);save(c,'1b_地區選單_英文版.png')
  # ②／③
  R=[('tw','台灣'),('hk','香港'),('us','美國')];w=326;X=[36,377,718]
  def three(n,title,sub,rows,notes):
    ims=[[crop(k+'_'+r,a,b) for r,_ in R] for k,a,b in rows];hs=[max(round(i.height*w/i.width) for i in t) for t in ims];H=150+20+48+sum(hs)+18*(len(hs)-1)+26+40*len(notes)+16+56;c,d=base(H,title,sub);y=170
    for k,t in enumerate(ims):
      for i,im in enumerate(t):put(c,d,im,X[i],y,w,R[i][1] if k==0 else None)
      y+=hs[k]+(50 if k==0 else 0)+18
    note(d,y+4,notes);save(c,n)
  three('2_大補帖_台灣香港美國.png','同一頁大補帖，三地並排','「和○○不同」只標查證過的差異，其餘標「重點」',[('book_left',60,540),('book_turn',60,420),('book_speed',60,400)],['・台灣的文字跟現在完全一樣。香港同樣靠左，所以不再說「右轉＝左轉」。','・美國強調靠左、紅燈不能右轉、速限是公里不是英里。'])
  three('3_駕照提醒_台灣香港美國.png','駕照提醒，三地並排','上：行前清單　下：大補帖「租車取還車」',[('lic',230,650),('book_rent',60,500)],['・台灣：駕照＋日文譯本。香港、美國：駕照＋1949 日內瓦公約國際駕照。','・每個地區都寫出發照單位；護照都要帶。'])
  # ④
  w=496;H=150+20+50+round(640*w/390)+18+50+round(560*w/390)+20+90+56
  c,d=base(1920 if H>1920 else H,'各地比較表（大補帖最後一頁）','預設收合；左右滑看各地，第一欄固定，你的地區排在日本旁邊')
  a=(1920-150-20-50-56-20-90-18-50)*390/w/2 if H>1920 else None;h1=640 if a is None else a;h2=560 if a is None else a
  y=put(c,d,crop('cmp_a',60,60+h1),36,170,w,'打開（香港玩家）');put(c,d,crop('cmp_b',60,60+h1),548,170,w,'往左滑',(31,79,174))
  y=put(c,d,crop('cmp_c',60,60+h2),36,y+18,w,'往下捲');put(c,d,crop('cmp_d',60,60+h2),548,y-h2*w/390-50 if False else y-round(h2*w/390)-50,w,'再往左滑',(31,79,174))
  note(d,y+14,['・資料取自官方頁面（台灣 3 格沿用現有內容）；「—」＝沒找到官方資料。','・2026 年 12 月查證。美、加、澳各州規定不同，表中註明用哪一州。']);save(c,'4_各地比較表.png')
if __name__=='__main__':main()
