# [1.3-STREET2] 改前／改後直式對照圖（上：改前 main、下：改後；同位置同鏡頭、極高畫質）→ /home/claude/out13/street2/
# 用法：python3 tools/street2/compose.py（讀 tools/work/street2/raw/before_ultra_*.png、after_ultra_*.png）
import os
from PIL import Image, ImageDraw, ImageFont
H=os.path.dirname(os.path.abspath(__file__));RAW=os.path.join(H,'..','work','street2','raw');OUT=os.environ.get('OUT','/home/claude/out13/street2');os.makedirs(OUT,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,w='Bold'):return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-%s.ttc'%w),sz,index=3)
SH=[('1_市區','city','市區（一般駕駛「市區」）','前排商店街維持原本的樣子（騎樓、三層樓）；後排房子換成新的木造住宅，院子的庭木、灌木換成葉片樹冠。'),
 ('2_沖繩','okinawa','沖繩（國道 58 號沿海）','椰子、福木、榕樹換成葉片樹冠；紅瓦平房有白灰泥屋脊、石牆；水泥平頂屋有水塔。'),
 ('3_鄉間山路','kyushu','鄉間／山路（九州・別府）','杉林是一層層下垂的枝葉；楓樹紅黃漸層；山邊聚落換成瓦屋頂住宅與農舍倉庫。'),
 ('4_高速公路','hwy','高速公路','路邊的錐形樹換成杉、檜、闊葉樹（同位置、同大小）；遠處聚落與稻田一起更新。'),
 ('5_富士','fuji','富士・河口湖（秋天清晨）','原本的方塊樓換成自創店名的商店與公寓；落葉松金黃、楓紅。'),
 ('6_夜間','night','夜間（雨天夜間）','新的房子：窗戶約一半亮燈（窗簾透光）、商店玻璃與招牌發光。'),
 ('7_樹特寫','tree2','樹的特寫（沖繩）','椰子：羽狀葉有小葉、樹幹有環紋；福木：濃密深綠；榕樹：氣根。樹冠上亮下暗、外亮內暗，不再是多面體。'),
 ('8_樹特寫2','tree','樹的特寫（九州山路）','杉林：枝葉卡往下垂、樹幹偏紅褐；闊葉樹：多團不規則樹冠、看得到分枝。'),
 ('9_房子特寫','house','房子的特寫（富士觀光區）','瓦屋頂有瓦溝與屋脊、出簷有厚度；外牆貼圖、鋁窗框、雨戸戸袋、條紋遮雨棚與自創招牌。'),
 ('11_販賣機與院子近景','yard2','販賣機與院子近景（富士觀光區）','自動販賣機有正面貼圖：上方燈箱、飲料展示格、按鈕、投幣口、取物口（無品牌，夜間發光）；院子的ブロック塀、門柱、盆栽，前面的人行道地磚與路緣石。'),
 ('12_高速公路遠景','hwyfar','高速公路遠處的民家','遠處的民家維持原本的樣子（比對後原本的比較真）；旁邊的杉、檜換成新的樹。'),
 ('10_房子特寫2','house2','房子的特寫（沖繩那霸）','紅瓦平房（白灰泥屋脊、格子窗、石牆＋花ブロック）、水泥平頂屋（水塔、欄杆）。')]
W=1080
def wrap(t,f,w):
    L=[];c=''
    for ch in t:
        if f.getlength(c+ch)>w:L.append(c);c=ch
        else:c+=ch
    if c:L.append(c)
    return L
for fn,k,title,cap in SH:
    a=Image.open(os.path.join(RAW,'before_ultra_%s.png'%k)).convert('RGB');b=Image.open(os.path.join(RAW,'after_ultra_%s.png'%k)).convert('RGB')
    if a.width!=W:a=a.resize((W,int(a.height*W/a.width)));b=b.resize((W,int(b.height*W/b.width)))
    tf=font(56);lf=font(40);cf=font(34,'Medium');lines=wrap(cap,cf,W-80)
    top=40+70+len(lines)*46+20;Hh=top+a.height*2+70*2+20
    if Hh>1920:
        sc=(1920-top-160)/(2*a.height);nw=int(W*sc);a=a.resize((nw,int(a.height*sc)));b=b.resize((nw,int(b.height*sc)));Hh=top+a.height*2+70*2+20
    c=Image.new('RGB',(W,Hh),(14,22,30));d=ImageDraw.Draw(c)
    d.text((40,30),title,font=tf,fill=(255,210,0));y=30+80
    for ln in lines:d.text((40,y),ln,font=cf,fill=(225,232,240));y+=46
    y=top;x0=(W-a.width)//2
    for lab,im,col in[('改前',a,(200,205,210)),('改後',b,(120,230,140))]:
        d.text((40,y+8),lab+('（目前 1.3.0）' if lab=='改前' else '（高畫質／極高）'),font=lf,fill=col);y+=64;c.paste(im,(x0,y));y+=im.height+6
    c.save(os.path.join(OUT,fn+'.png'),optimize=True);print(fn,c.size)
