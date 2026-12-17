# [1.6-SVC] 完成畫面合成（手機截圖兩張並排）→ /home/claude/out16/svc/
import sys,os
from PIL import Image,ImageDraw,ImageFont
W='/home/claude/wk/T16SVC/tools/work/svc16';O='/home/claude/out16/svc'
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def font(n):return ImageFont.truetype(F,n,index=0)
def make(name,title,pairs):
    im=Image.new('RGB',(1080,1290),'#eef1f4');d=ImageDraw.Draw(im)
    d.text((40,40),title,font=font(52),fill='#17212b')
    d.text((40,115),'1.6 完成畫面 · 手機實機截圖',font=font(30),fill='#5b6773')
    x=30
    for f,cap in pairs:
        s=Image.open(os.path.join(W,f)).resize((495,880))
        im.paste(s,(x,190));d.rounded_rectangle((x-2,188,x+497,1072),12,outline='#9aa3ab',width=3)
        y=1100
        for line in cap:d.text((x,y),line,font=font(32),fill='#17212b');y+=50
        x+=525
    im.save(os.path.join(O,name));print(name)
make('5_完成_入口與加油.png','情境練習：入口與自助加油',[('a_book.png',['大補帖「停車與加油」','標題下的 4 張卡片','前兩個免費、後兩個完整版']),('b_fuel.png',['選錯「軽油」：','教練說明不要發動引擎、','找店員、叫道路救援'])])
make('6_完成_投幣停車場.png','情境練習：投幣停車場',[('c_park.png',['沒繳費就開走：','畫面震動＋「ガリッ」，','說明會刮車底、被求償']),('d_pad.png',['精算機：輸入車位號碼','（輸錯＝幫別人付錢），','再投錢、按領収書'])])
