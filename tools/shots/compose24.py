# python3 compose24.py RAWDIR W H OUTDIR LANG   例：python3 compose24.py raw_zh 1320 2868 out_zh zh
# 把 cap25.js 拍的原始畫面加上深色漸層背景、圓角外框、標題字，做成 App Store 截圖。缺的場景會略過。
import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
raw,W,H,out,LG=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
os.makedirs(out,exist_ok=True)
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')  # Noto Sans CJK（apt: fonts-noto-cjk fonts-noto-cjk-extra）
FB=FD+'/NotoSansCJK-Black.ttc';FM=FD+'/NotoSansCJK-Medium.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc'
PAID={'2_snow','5_result','6_demo','8_cert'}
ZH=[('1_city','第一次在日本自駕？','靠左行駛、路口號誌、行人，出發前先在手機上練'),
   ('2_snow','雪地、結冰路面','先在手機上體驗，教練即時提示'),
   ('3_okinawa','沖繩海邊公路','夏天也能練：靠左行駛、ETC 柵欄減速'),
   ('4_car','選你要租的車','輕自動車到七人座，雪胎、四驅照季節建議'),
   ('5_result','教練講評＋三星','每一關都告訴你哪裡做得好、哪裡要改'),
   ('6_demo','失誤了？看教練怎麼開','從失誤前接手示範，再從同一點重練'),
   ('7_signs','和台灣不一樣的號誌','號誌圖鑑與交通規則重點，出發前複習'),
   ('8_cert','行前練習完成證明','練完拿一張分享給旅伴（完整版，非官方證明）')]
EN=[('1_city','First time driving in Japan?','Keep left, read the signals, watch for pedestrians before you go'),
   ('2_snow','Snow & ice','Try it on your phone first, with live coach tips'),
   ('3_okinawa','Okinawa coast roads','Summer trips too: keep left and slow down for ETC gates'),
   ('4_car','Pick the car you will rent','Kei cars to 7-seaters, with snow tire and 4WD tips by season'),
   ('5_result','Coach feedback + 3 stars','Every level shows what you did well and what to fix'),
   ('6_demo','Made a mistake? Watch the coach','See the coach drive it, then retry from the same spot'),
   ('7_signs',"Japan's road rules & signs",'Sign guide and key rules to review before your trip'),
   ('8_cert','Pre-trip practice certificate','Share one with your travel buddies (Full Version, not an official license)')]
S=EN if LG=='en' else ZH
EYE='Japan Drive Dojo' if LG=='en' else '日本自駕道場'
TAG='Full Version' if LG=='en' else '完整版'
k=W/1320
def font(p,sz):return ImageFont.truetype(p,int(sz),index=3)
def fit(d,txt,path,sz,minsz,maxw):
    while sz>minsz and d.textlength(txt,font=font(path,sz))>maxw:sz-=2
    return font(path,sz)
for name,main,sub in S:
    if not os.path.exists(os.path.join(raw,name+'.png')):print('skip',name,'(no raw)');continue
    bg=Image.new('RGB',(W,H));d=ImageDraw.Draw(bg)
    for y in range(H):
        t=y/H;c=(int(11+8*t),int(22+14*t),int(34+24*t));d.line([(0,y),(W,y)],fill=c)
    app=Image.open(os.path.join(raw,name+'.png')).convert('RGB')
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
