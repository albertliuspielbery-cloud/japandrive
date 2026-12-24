# [1.8-RT] 給使用者核准的 10 張圖：引擎截圖（dev.js，432×708、DPR 2.5）上面加一條標題，1080×1920 → /home/claude/out18/right/
#   拍：VW=432 VH=708 DPR=2.5 TAG=f EXTRA='…' bash tools/right18/run.sh tools/right18/dev.js on brief shot:F2 shot:F3 shot:F4 book result
import os
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'..','work','right18');O='/home/claude/out18/right';os.makedirs(O,exist_ok=True)
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';ix=next(i for i in range(10) if ImageFont.truetype(F,20,index=i).getname()[0].endswith('TC'))
T=[('brief','1_開始頁','開始頁','免費，放在「情境玩法」'),('F2','2_沒有箭頭_路口中間等','沒有箭頭燈','綠燈開到路口中間，等對向過完再轉'),('F3','3_紅燈加右箭頭_可以走','紅燈＋右箭頭','右箭頭亮了可以轉；起步前先看斑馬線'),
('F4','4_只亮直行左轉_要等','只亮直行、左轉箭頭','右轉還是紅燈，停在停止線前等'),('book','5_大補帖','大補帖新的一頁','先看哪個燈亮；斑馬線有人都要停'),('result','6_講評','講評','最重要的一個失誤：看重播、下次怎麼做'),
('F7','7_有箭頭燈_綠燈有空檔就轉','有箭頭燈，綠燈也能轉','右箭頭還沒亮：讓對向先過，有空檔就轉'),('F8','8_斑馬線有人先停','斑馬線有人就停','右箭頭亮著也一樣，等他走完再過'),('quize','9_題庫_綠燈可以轉嗎','題庫新題','綠燈亮、右箭頭沒亮，可以轉嗎？'),('quizf','10_題庫_斑馬線有人','題庫新題','右箭頭亮了，但斑馬線有人'),
('brief','11_免費考題入口','免費考題入口','右轉關開始頁「考考看」，6 題都免費')]
for k,n,a,b in T:
    p=os.path.join(R,'f_'+k+'.png')
    if not os.path.exists(p):print('沒有',p);continue
    im=Image.open(p).convert('RGB');assert im.size==(1080,1770),im.size
    S=Image.new('RGB',(1080,1920),(15,21,28));S.paste(im,(0,150));d=ImageDraw.Draw(S);d.rectangle((0,0,14,150),fill=(255,210,31))
    d.text((44,14),a,font=ImageFont.truetype(F,58,index=ix),fill=(255,255,255));d.text((46,92),b,font=ImageFont.truetype(F,36,index=ix),fill=(255,210,31));S.save(os.path.join(O,n+'.png'));print(n,S.size)
