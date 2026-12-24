# 改前／改後對照圖（上半改前、下半改後，1080×1920）：python3 tools/tree18/compose.py → /home/claude/out18/tree/
import os
from PIL import Image,ImageDraw,ImageFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','tree18','raw');O='/home/claude/out18/tree';os.makedirs(O,exist_ok=True)
F=next(p for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'] if os.path.exists(p));f=lambda s:ImageFont.truetype(F,s,index=3)
# 先拍（改前＝現在架上的樣子、改後＝大小＋積雪）：NOUI=1 tools/tree18/run.sh tools/tree18/shots.js on hakkoda:893:28:0.6,niseko:1710:30,karuizawa:2820:30,hakone:612:24,fuji:3280:30,under:212:30,endless:2912:30,gifu:2500:30
L=[('1_八甲田_酸ヶ湯','hakkoda_893','八甲田　酸ヶ湯','4 月：樹有大有小，枝葉上是一塊一塊的殘雪',385),('2_二世谷_中山峠','niseko_1710','二世谷　中山峠','正在下雪：雪最厚，每棵多少不同',400),('3_輕井澤','karuizawa_2820','輕井澤','枝葉上面積雪、下面露出暗綠，落葉松變褐色',300),
   ('4_箱根','hakone_612','箱根　山路','沒有雪的關：只有大小不同，顏色沒變',310),('5_富士山_河口湖','fuji_3280','富士山　河口湖','沒有雪的關：只有大小不同，顏色沒變',400),('6_雪地練習關','under_212','雪地練習關','有的整棵白、有的露出綠，也有小樹苗',360),('7_無限雪路','endless_2912','無限雪路','大樹旁邊有小樹，雪量每棵不同',380),('8_白川鄉_白天','gifu_2500','白川鄉（白天）','杉樹有大有小，枝葉上面有雪',330)]
for n,k,t,sub,y in L:
    im=Image.new('RGB',(1080,1920),(12,18,26));d=ImageDraw.Draw(im);d.rectangle((0,0,14,150),fill=(255,205,30));d.text((44,8),t,font=f(66),fill='white');d.text((46,94),sub,font=f(38),fill=(255,205,30))
    for j,(ab,lab,c) in enumerate((('a','改前',(70,82,96)),('b','改後',(214,48,38)))):
        p=Image.open(f'{D}/{k}_{ab}.png').convert('RGB');assert p.width==1080;Y=150+j*885;im.paste(p.crop((0,y,1080,y+885)),(0,Y));d.rounded_rectangle((24,Y+780,214,Y+866),16,fill=c);d.text((119,Y+820),lab,font=f(58),fill='white',anchor='mm')
    d.rectangle((0,1031,1080,1039),fill=(12,18,26));im.save(f'{O}/{n}.png');print(n)
