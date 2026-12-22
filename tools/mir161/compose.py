# [1.6.1-MIR] 改前／改後對照圖（直式 1080 寬、≤1920 高）→ /home/claude/out161/mir/
import os
from PIL import Image, ImageDraw, ImageFont
W='/home/claude/wk/T161MIR/tools/work/mir161'; OUT='/home/claude/out161/mir'; os.makedirs(OUT,exist_ok=True)
FD='/usr/share/fonts/opentype/noto'
def font(sz,b=False): return ImageFont.truetype(os.path.join(FD,'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'),sz,index=3)
BG=(24,26,30); FG=(240,240,240); RED=(255,120,100); GRN=(120,220,140)
def im(n,w): a=Image.open(os.path.join(W,n+'.png')).convert('RGB'); return a.resize((w,round(a.height*w/a.width)))
def board(name,title,sub,rows):
    # rows: ('full',label_b,img_b,label_a,img_a) 上下兩張全寬；('pair',說明,img_b,img_a) 左改前右改後
    parts=[]; H=0
    def add(h,fn): nonlocal H; parts.append((H,fn)); H+=h
    add(150,lambda d,y:(d.text((40,y+22),title,font=font(50,True),fill=FG),d.text((40,y+92),sub,font=font(30),fill=(190,195,200))))
    for r in rows:
        if r[0]=='full':
            _,cap,b,a=r; B=im(b,1040); A=im(a,1040)
            add(56,lambda d,y,cap=cap:d.text((40,y+8),cap,font=font(34,True),fill=FG))
            for lab,I,c in (('改前',B,RED),('改後',A,GRN)):
                def f(d,y,I=I,lab=lab,c=c): d._img.paste(I,(20,y)); d.rectangle([20,y,150,y+56],fill=(0,0,0)); d.text((34,y+4),lab,font=font(36,True),fill=c)
                add(I.height+10,f)
        else:
            _,cap,b,a=r; B=im(b,515); A=im(a,515)
            add(56,lambda d,y,cap=cap:d.text((40,y+8),cap,font=font(34,True),fill=FG))
            def f(d,y,B=B,A=A):
                for x,I,lab,c in ((20,B,'改前',RED),(545,A,'改後',GRN)):
                    d._img.paste(I,(x,y)); d.rectangle([x,y,x+110,y+48],fill=(0,0,0)); d.text((x+12,y+2),lab,font=font(32,True),fill=c)
            add(B.height+14,f)
    H+=20; assert H<=1920,(name,H)
    img=Image.new('RGB',(1080,H),BG); d=ImageDraw.Draw(img); d._img=img
    for y,fn in parts: fn(d,y)
    img.save(os.path.join(OUT,name)); print(name,img.size)
board('1_流星_標準畫質_車內.png','流星 車內（標準畫質）','室內鏡只剩一面；兩側攝影機後照鏡補上鏡座',[
 ('full','白天 車內','a_off_day_ryusei_wide','f_off_day_ryusei_wide'),
 ('pair','室內鏡近看（原本後面還有一面灰色鏡子）','a_off_day_ryusei_mir','f_off_day_ryusei_mir')])
board('2_流星_高畫質_車內.png','流星 車內（高畫質）','室內鏡掛到車頂前緣、有鏡面；攝影機後照鏡有鏡座',[
 ('full','白天 車內','a_on_day_ryusei_wide','c_on_day_ryusei_wide'),
 ('pair','室內鏡近看（原本兩根支架、鏡面全黑、支架浮空）','a_on_day_ryusei_mir','c_on_day_ryusei_mir')])
board('3_流星_門鏡近看.png','流星 攝影機後照鏡近看','原本細臂浮在車門外的空中；改後從車門飾板接一塊鏡座上去',[
 ('pair','左側（高畫質）','a_on_day_ryusei_dl','c_on_day_ryusei_dl'),
 ('pair','右側（高畫質）','a_on_day_ryusei_dr','c_on_day_ryusei_dr'),
 ('pair','左側（標準畫質）','a_off_day_ryusei_dl','f_off_day_ryusei_dl'),
 ('pair','右側（標準畫質）','a_off_day_ryusei_dr','f_off_day_ryusei_dr')])
board('4_流星_夜晚.png','流星 車內（夜晚）','標準／高畫質夜晚一樣接好',[
 ('pair','標準畫質 夜晚','p_off_night_ryusei_wide','f_off_night_ryusei_wide'),
 ('pair','標準畫質 夜晚 室內鏡','p_off_night_ryusei_mir','f_off_night_ryusei_mir'),
 ('pair','高畫質 夜晚','p_on_night_ryusei_wide','f_on_night_ryusei_wide'),
 ('pair','高畫質 夜晚 室內鏡','p_on_night_ryusei_mir','f_on_night_ryusei_mir')])
board('5_敞篷小跑車_車頂關開.png','敞篷小跑車 rs15 車內','車頂關：兩面鏡子變一面；車頂開：拿掉灰色車頂板與多的 A 柱',[
 ('pair','車頂關・標準畫質','a_off_day_rs15_mir','f_off_day_rs15_mir'),
 ('pair','車頂關・高畫質','a_on_day_rs15_mir','c_on_day_rs15_mir'),
 ('pair','車頂開・標準畫質','p_off_day_rs15o_wide','i_off_day_rs15o_wide'),
 ('pair','車頂開・高畫質','p_on_day_rs15o_wide','i_on_day_rs15o_wide')])
board('6_敞篷小跑車_門鏡底座.png','敞篷小跑車 rs15 門鏡（標準畫質）','原本黑色底座浮在車門飾板上方約 4 cm；改後補一塊底座貼到飾板上',[
 ('pair','左側・車頂關','a_off_day_rs15_dl','door_off_day_rs15_dl'),
 ('pair','右側・車頂關','a_off_day_rs15_dr','door_off_day_rs15_dr'),
 ('pair','左側・車頂開','pdoor_off_day_rs15o_dl','door_off_day_rs15o_dl'),
 ('pair','右側・車頂開','pdoor_off_day_rs15o_dr','door_off_day_rs15o_dr')])
