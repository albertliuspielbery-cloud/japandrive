# [1.8-NIS] 給使用者的圖：遊戲實拍（shots.js 在 390×760、DPR 2.3 拍的）上面加一條標題。python3 tools/niseko18/compose.py <tag>
import sys,os
from PIL import Image,ImageDraw,ImageFont
T=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','niseko18');O='/home/claude/out18/niseko';os.makedirs(O,exist_ok=True)
F=lambda n:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',n,index=3)
L=[('brief','1_關卡開始頁','關卡開始頁','從定山渓上山，目標中山峠、二世谷'),('plow2','2_上山大雪','上山大雪','越往上雪越大，快到中山峠了'),('shend','3_防雪棚出口','防雪棚出口','棚裡暗、路是乾的，一出去就是冰'),
   ('yo','4_羊蹄山','羊蹄山','放晴了，正前方就是羊蹄山'),('vil2','5_二世谷聚落','二世谷聚落','扛雪板的人走在路邊，放慢讓開'),('map','6_路線總覽','路線總覽','遊戲裡的路線圖：路線、高低、天氣'),('lot4','7_中山峠休息','中山峠休息','想停就停：雪清掉，下山雪也變小'),
   ('galin','8_覆道','覆道','左邊柱子外面就是溪谷'),('brg','9_溪谷大彎橋','溪谷大彎橋','橋面會結冰，上橋前先放慢'),('bus','10_接駁巴士會車','接駁巴士會車','先跟在行人後面，等巴士過再繞'),('end2','11_度假村終點','度假村終點','左邊黃框就是停車格，停住就算到'),('foxc','12_路邊的北狐','路邊的北狐','偶爾會遇到，每次地點不一樣')]
for k,f,t,s in L:
    p=os.path.join(R,f'{T}_on_{k}.png')
    if not os.path.exists(p):print('沒有',p);continue
    i=Image.open(p).convert('RGB');h=1920-i.height;o=Image.new('RGB',(i.width,1920),(13,22,33));o.paste(i,(0,h));d=ImageDraw.Draw(o);d.rectangle([0,h-6,i.width,h],fill=(255,209,0));d.text((34,14),t,font=F(66),fill=(255,255,255));d.text((36,100),s,font=F(38),fill=(255,217,64));o.save(os.path.join(O,f+'.png'));print(f,o.size)
