#!/usr/bin/env python3
# [1.8-FST] 給使用者看的圖（都是遊戲引擎實際畫面）：python3 tools/first18/compose.py → /home/claude/out18/first/
import os
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));W=os.path.join(HERE,'..','work','first18');O='/home/claude/out18/first';os.makedirs(O,exist_ok=True)
FD='/usr/share/fonts/opentype/noto'
def F(sz,b=True):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'),sz,index=3)
NAVY=(18,28,45);BG=(243,245,247);INK=(20,32,43);SUB=(170,186,205);RED=(200,38,38);BLUE=(31,79,174);YEL=(255,209,0);GRY=(120,136,150)
def base(h,title,sub):
  c=Image.new('RGB',(1080,h),BG);d=ImageDraw.Draw(c);d.rectangle((0,0,1080,150),fill=NAVY);d.text((36,20),title,font=F(50),fill=(255,255,255));d.text((36,94),sub,font=F(29,False),fill=SUB)
  d.rectangle((0,h-50,1080,h),fill=NAVY);d.text((36,h-41),'© 2026 星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜提案 2026-12-23',font=F(23,False),fill=SUB);return c,d
def im(p,y0=0,y1=None,H=844):
  i=Image.open(os.path.join(W,p)).convert('RGB');s=i.width/(390 if i.height>i.width else 844);H=i.height/s;return i.crop((0,round(y0*s),i.width,round((y1 or H)*s)))
def put(c,d,i,x,y,w,num=None,lab=None,col=RED,fs=30):
  i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
  if lab is not None or num:
    xx=x
    if num:d.ellipse((x,y,x+44,y+44),fill=col);t=str(num);d.text((x+22-d.textlength(t,font=F(29))/2,y),t,font=F(29),fill=(255,255,255));xx=x+54
    if lab:d.text((xx,y+(42-fs)//2-4),lab,font=F(fs),fill=INK)
    y+=52
  c.paste(i,(x,y));d.rectangle((x-1,y-1,x+w,y+i.height),outline=GRY,width=2);return y+i.height
def ring(d,b,w=7):d.rounded_rectangle(b,radius=26,outline=(230,30,30),width=w)
def bar(d,y,t,col):d.rectangle((0,y,1080,y+62),fill=col);d.text((36,y+6),t,font=F(38),fill=(255,255,255));return y+62
def notes(d,x,y,L,sz=30,lh=46):
  for t in L:d.text((x,y),t,font=F(sz,t.startswith('■')),fill=INK);y+=lh
  return y
def save(c,n):c.save(os.path.join(O,n),optimize=True);print(n,c.size)
def main():
  # 1 流程對照
  c,d=base(1900,'第一次開 App：改前／改後','從按下圖示到真的在開車')
  y=bar(d,150,'改前：點 4 下，經過 5 個畫面',RED)+16;w=196;x=26
  for k,(f,l) in enumerate([('條款','看條款'),('拿法','怎麼拿'),('季節','哪一季'),('首頁','找按鈕'),('暖身','等倒數')]):yb=put(c,d,im(f's_old/zh_p_{k+1}_{f}.png'),x+k*209,y,w,k+1,l,fs=26)
  y=bar(d,yb+24,'改後：點 1 下，同意完就在開車',BLUE)+18;w=446
  yb=put(c,d,im('s_new/zh_p_1_條款.png'),26,y,w,1,'看條款（沒有改）',BLUE);put(c,d,im('s_new/zh_p_2_開車第一秒.png'),492,y,w,2,'直接開車',BLUE)
  X=954;
  for t,s,cl in[('點幾下',26,INK),('4→1',44,BLUE),('',10,INK),('畫面',26,INK),('5→2',44,BLUE),('',10,INK),('App 自己',24,INK),('要等的',24,INK),('時間',24,INK),('約 4 秒',28,BLUE),('↓',28,BLUE),('0.5 秒',34,BLUE)]:
    if t:d.text((X,y+56),t,font=F(s),fill=cl)
    y+=round(s*1.45)
  assert yb<1850,yb;save(c,'1_流程_改前改後.png')
  # 2 條款 → 第一秒
  w=496;c,d=base(150+20+52+round(844*w/390)+24+46*6+20+50,'同意之後，馬上在開車','條款視窗的文字和按鈕完全沒動')
  y=put(c,d,im('s_new/zh_p_1_條款.png'),30,170,w,1,'按「我了解並同意」',BLUE);put(c,d,im('s_new/zh_p_2_開車第一秒.png'),554,170,w,2,'約 0.5 秒後，可以踩油門',BLUE)
  notes(d,36,y+22,['・手指動畫指著油門，照著推就會動；沒有倒數、沒有說明頁。','・拿法：直接用手機現在的方向，不問。','・季節：看日本現在幾月。12～3 月＝冬天＋雪胎，其他月份＝夏季胎。','・右上角看得到季節，點了就能換；旁邊隨時可以「跳過暖身」。','・不同意就不能開車，這點沒有變。舊玩家更新後，全部照舊。'],29,46)
  save(c,'2_同意到開車第一秒.png')
  # 3 暖身三步
  w=384;a,b=60,844;c,d=base(1912,'暖身：三個動作，最後停進黃框','照著做大約 20 秒，字只有一行，手指動畫指著要按的地方');XA=[100,596]
  y=170;L=[('3_左右轉','2','方向盤左右各一次'),('4_停進黃框','3','開過去，停進黃框'),('5_踩煞車','3','快到了：現在踩煞車'),('7_再停一次','','停完可以再挑戰一次')]
  hh=round((b-a)*w/390)
  for k,(f,n,l) in enumerate(L):put(c,d,im('s_new/zh_p_'+f+'.png',a,b),XA[k%2],y+(k//2)*(hh+52+16),w,n or None,l,BLUE,28)
  save(c,'3_暖身提示.png')
  # 4 結果頁
  w=500;c,d=base(1914,'開完第一趟：停得多準？','看得到車頭離停止線多遠，馬上知道成績');y=put(c,d,im('s_new/zh_p_6_結果.png'),30,170,w,None,'直拿',BLUE)
  notes(d,560,226,['■ 三顆星','停止線前 1.2 公尺內','','■ 兩顆星','進到框裡，或稍微壓線','','■ 一顆星','停太遠、衝過線、','或停到右側車道','','■ 接著可以','・直接進下一關','・再停一次，挑戰最佳','・回首頁','','■ 不會再跳視窗','地區等第一個關卡','開完才問，只問一次'],31,46)
  put(c,d,im('s_new/zh_l_6_結果.png'),36,y+24,1008,None,'橫拿',BLUE);save(c,'4_第一趟結果頁.png')
  # 5 換季節／拿法
  c,d=base(1560,'換季節、換拿法：在哪裡？','先幫玩家設好，之後隨時能換');w=486
  s=w/390;y=put(c,d,im('s_new/zh_p_2_開車第一秒.png',56,330),36,170,w,1,'開車時：右上角小牌',BLUE);ring(d,(36+104*s,222+(116-56)*s,36+286*s,222+(168-56)*s))
  y2=put(c,d,im('s_new/zh_p_9_換季節2.png',560,844),558,170,w,None,'　點開：季節、直拿／橫拿',BLUE)
  y=max(y,y2)+26
  ya=put(c,d,im('s_new/zh_p_6_結果.png',510,844),36,y,w,2,'第一趟結果頁下面',BLUE);ring(d,(36+18*s,y+52+(680-510)*s,36+372*s,y+52+(794-510)*s))
  yb=put(c,d,im('s_new/home_w.png',66,400),558,y,w,3,'首頁：換季節／車',BLUE);ring(d,(558+10*s,y+52+(288-66)*s,558+380*s,y+52+(362-66)*s))
  y=max(ya,yb)+26;ye=put(c,d,im('s_new/set1.png',SET0,SET1),36,y,w,4,'設定頁（新加一列「手機」）',BLUE);ring(d,(36+12*s,y+52+(SR0-SET0)*s,36+378*s,y+52+(SR1-SET0)*s))
  notes(d,558,y+56,['・季節和輪胎一起換，','　不會變成「雪地配夏季胎」。','・換成橫拿，會提醒把手機','　轉過來；轉不動時，教你','　關掉「直向鎖定」。','・把手機直接轉過去也可以，','　畫面會跟著變。'],30,46);print('end',ye);save(c,'5_換季節和拿法.png')
SET0,SET1,SR0,SR1=470,690,510,628
if __name__=='__main__':main()
