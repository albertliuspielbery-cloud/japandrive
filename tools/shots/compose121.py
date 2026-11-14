# [1.2.1-ASC] python3 compose121.py RAWDIR W H OUTDIR LANG   例：python3 compose121.py work/asc121/raw_zh 1320 2868 appstore/screenshots/zh-Hant zh
# 把 cap121.js 拍的原始畫面加上深色漸層背景、圓角外框、標題字，做成 App Store 截圖。缺的場景會略過。
import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
raw,W,H,out,LG=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
os.makedirs(out,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')  # Noto Sans CJK（apt: fonts-noto-cjk fonts-noto-cjk-extra）
FB=FD+'/NotoSansCJK-Black.ttc';FM=FD+'/NotoSansCJK-Medium.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc'
PAID={'1_snow','2_nav','3_deer','6_crash','8_result'}
RAW={'3_deer':'3_deer_c','6_crash':'6_crash_b_2'}
ZH=[('1_snow','第一次在日本自駕？','雪地、高速公路、靠左行駛，出發前先在手機上練'),
   ('2_nav','車內導航跟著路線走','轉彎、出口提前提示，直拿手機時有抬頭顯示'),
   ('3_deer','夜間雪路，突然有鹿','看到動物先減速，練習 ABS 緊急煞車'),
   ('4_okinawa','沖繩海邊公路','夏天也能練：靠左行駛、ETC 柵欄減速'),
   ('5_rain','雨天、夜間也要會開','從駕駛座看路：開燈、放慢、注意路況'),
   ('6_crash','撞到了，有感覺','撞擊分輕、中、重，有震動和聲音'),
   ('7_car','選你要租的車','12 款車型，點一下就選，挑好顏色就出發'),
   ('8_result','教練講評＋三星','每關告訴你哪裡要改；難度可選新手、標準、真實')]
EN=[('1_snow','First time driving in Japan?','Practice keeping left and snowy expressways before you go'),
   ('2_nav','In-car navigation','Early turn and exit prompts, plus a head-up display in portrait'),
   ('3_deer','Deer on a snowy road at night','Slow down early and practice ABS emergency braking'),
   ('4_okinawa','Okinawa coast roads','Summer trips too: keep left and slow down for ETC gates'),
   ('5_rain','Rain and night driving','Practice from the driver\'s seat: lights on, slow down, look ahead'),
   ('6_crash','Crashes you can feel','Light, medium, and heavy impacts with haptics and sound'),
   ('7_car','Pick the car you will rent','12 cars: tap to choose, pick a color, and go'),
   ('8_result','Coach feedback + 3 stars','See what to fix, and choose Beginner, Standard, or Realistic')]
S=EN if LG=='en' else ZH
EYE='Japan Drive Dojo' if LG=='en' else '日本自駕道場'
TAG='Full Version' if LG=='en' else '完整版'
k=W/1320
def font(p,sz):return ImageFont.truetype(p,int(sz),index=3)
def fit(d,txt,path,sz,minsz,maxw):
    while sz>minsz and d.textlength(txt,font=font(path,sz))>maxw:sz-=2
    return font(path,sz)
for name,main,sub in S:
    if not os.path.exists(os.path.join(raw,RAW.get(name,name)+'.png')):print('skip',name,'(no raw)');continue
    bg=Image.new('RGB',(W,H));d=ImageDraw.Draw(bg)
    for y in range(H):
        t=y/H;c=(int(11+8*t),int(22+14*t),int(34+24*t));d.line([(0,y),(W,y)],fill=c)
    app=Image.open(os.path.join(raw,RAW.get(name,name)+'.png')).convert('RGB')
    iw=int(W*0.80);ih=int(app.height*iw/app.width);app=app.resize((iw,ih),Image.LANCZOS)
    top=H-ih-int(64*k);left=(W-iw)//2;r=int(54*k)
    sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).rounded_rectangle([left,top+int(14*k),left+iw,top+ih+int(14*k)],r,fill=150);sh=sh.filter(ImageFilter.GaussianBlur(int(30*k)))
    bg.paste((0,0,0),(0,0),sh)
    m=Image.new('L',(iw,ih),0);ImageDraw.Draw(m).rounded_rectangle([0,0,iw-1,ih-1],r,fill=255);bg.paste(app,(left,top),m)
    d=ImageDraw.Draw(bg);d.rounded_rectangle([left-2,top-2,left+iw+1,top+ih+1],r+2,outline=(70,92,116),width=max(2,int(3*k)))
    f1=font(FBo,30*k);ey=EYE;y1=int(118*k)
    if name in PAID:
        ft=font(FBo,26*k);tw=d.textlength(TAG,font=ft);pw=tw+int(36*k);ph=int(46*k);gap=int(20*k)
        ew=d.textlength(ey,font=f1);x0=(W-(ew+gap+pw))/2
        d.text((x0,y1),ey,font=f1,fill=(255,210,63),anchor='lm')
        px=x0+ew+gap;d.rounded_rectangle([px,y1-ph/2,px+pw,y1+ph/2],ph//2,fill=(255,210,63))
        d.text((px+pw/2,y1),TAG,font=ft,fill=(20,26,34),anchor='mm')
    else:
        d.text((W/2,y1),ey,font=f1,fill=(255,210,63),anchor='mm')
    f2=fit(d,main,FB,96*k,40*k,W-int(150*k));d.text((W/2,int(240*k)),main,font=f2,fill=(255,255,255),anchor='mm')
    maxw=W-int(140*k);f3=fit(d,sub,FM,46*k,38*k,maxw)
    if d.textlength(sub,font=f3)<=maxw:
        d.text((W/2,int(370*k)),sub,font=f3,fill=(196,210,224),anchor='mm')
    else:
        f3=font(FM,40*k);w=sub.split(' ');best=None
        for i in range(1,len(w)):
            a,b=' '.join(w[:i]),' '.join(w[i:]);mx=max(d.textlength(a,font=f3),d.textlength(b,font=f3))
            if best is None or mx<best[0]:best=(mx,a,b)
        assert best[0]<=maxw,(name,best)
        d.text((W/2,int(346*k)),best[1],font=f3,fill=(196,210,224),anchor='mm');d.text((W/2,int(398*k)),best[2],font=f3,fill=(196,210,224),anchor='mm')
    assert top>int(430*k),(name,top)
    bg.save(os.path.join(out,name+'.png'),optimize=True)
    print(name,bg.size,bg.mode,top)
