# [1.3-ASC] 1.3 App Store 截圖：10 張（Apple 上限），全部在 1.3 正式版用 cap13.js 重拍，同 compose121.py 版型合成
# 用法（repo 根目錄，先跑完 cap13.js drive／ui，中英各一次）：
#   python3 tools/shots/compose13.py                 → tools/work/asc13/out_<zh|en>/1_snow.png … 10_result.png（1320×2868）＋ /home/claude/out13/shots/ 預覽
#   python3 tools/shots/compose13.py --install       → 另外把 10 張放進 appstore/screenshots/{zh-Hant,en-US}/，刪掉舊檔名（每個資料夾剛好 10 張 PNG）
import sys,os,shutil
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W,H=1320,2868
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
FB=FD+'/NotoSansCJK-Black.ttc';FM=FD+'/NotoSansCJK-Medium.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc'
PREV=os.environ.get('PREVIEW_DIR','/home/claude/out13/shots')
ORDER=['1_snow','2_fuji','3_nav','4_deer','5_okinawa','6_rain','7_crash','8_car','9_map','10_result']
RAW={'1_snow':'snow','2_fuji':'fuji','3_nav':'nav','4_deer':'deer','5_okinawa':'okinawa','6_rain':'rain','7_crash':'crash','8_car':'drive','9_map':'map','10_result':'result'}
PAID={'1_snow','2_fuji','3_nav','4_deer','7_crash','8_car'}   # 只有完整版才能玩的關卡／車（IAP_FREE：hwy、rain、okinawa 等免費）
# 標題：中文主標 ≤12 字；英文自然寫法。只寫 App 做得到的事（碎片、刮痕貼花等是高畫質以上的效果，副標不寫，說明文字另外標「高畫質以上」）
ZH={'1_snow':('第一次在日本自駕？','雪地、高速公路、靠左行駛，出發前先在手機上練'),
    '3_nav':('車內導航跟著路線走','轉彎、出口提前提示，直拿手機時有抬頭顯示'),
    '4_deer':('夜間雪路，突然有鹿','看到動物先減速，練習 ABS 緊急煞車'),
    '5_okinawa':('沖繩夏天也能開','椰子樹、紅瓦屋的街道，練習靠左行駛'),
    '6_rain':('雨天、夜間也要會開','從駕駛座看路：開燈、放慢、注意路況'),
    '2_fuji':('富士山・河口湖新路線','秋天清晨從東京出發，湖畔、紅葉山路一路開'),
    '7_crash':('撞到會凹、車燈會破','自己的車和被撞的車都會留下損壞'),
    '8_car':('兩台全新概念車','流星、北辰兩台未來電動車，加上 12 款常見租車'),
    '9_map':('在日本地圖上選關','點地區圖釘看路線，新增富士山'),
    '10_result':('一眼看出要改哪裡','只列最重要的一個問題，點一下就看重播')}
EN={'1_snow':('First time driving in Japan?','Practice keeping left and snowy expressways before you go'),
    '3_nav':('In-car navigation','Early turn and exit prompts, plus a head-up display in portrait'),
    '4_deer':('Deer on a snowy road at night','Slow down early and practice ABS emergency braking'),
    '5_okinawa':('Summer in Okinawa','Keep left through streets of palm trees and red-tile roofs'),
    '6_rain':('Rain and night driving','Practice from the driver\'s seat: lights on, slow down, look ahead'),
    '2_fuji':('New route: Mt. Fuji','Leave Tokyo on an autumn morning for the lake and maple-lined hills'),
    '7_crash':('Crashes leave a mark','Dents and broken lights, on your car and the one you hit'),
    '8_car':('Two all-new concept cars','Meet Ryusei and Hokushin, two futuristic EVs, plus 12 everyday rentals'),
    '9_map':('Pick levels on a map','Tap a region to see its routes, including the new Mt. Fuji drive'),
    '10_result':('See what to fix first','One key mistake per run, and one tap to replay that moment')}
LB={'zh':['1 雪地','2 富士山','3 導航','4 鹿','5 沖繩','6 雨夜','7 碰撞','8 新車','9 地圖','10 結果頁'],
    'en':['1 Snow','2 Mt. Fuji','3 Nav','4 Deer','5 Okinawa','6 Rain','7 Crash','8 New cars','9 Map','10 Result']}
k=W/1320
def font(p,sz):return ImageFont.truetype(p,int(sz),index=3)
def fit(d,txt,path,sz,minsz,maxw):
    while sz>minsz and d.textlength(txt,font=font(path,sz))>maxw:sz-=2
    return font(path,sz)
def compose(rawp,name,main,sub,LG):
    # 版型照抄 compose121.py（背景漸層、圓角外框、黃色 App 名＋完整版標籤、白色主標、灰藍副標）
    EYE='Japan Drive Dojo' if LG=='en' else '日本自駕道場';TAG='Full Version' if LG=='en' else '完整版'
    bg=Image.new('RGB',(W,H));d=ImageDraw.Draw(bg)
    for y in range(H):
        t=y/H;c=(int(11+8*t),int(22+14*t),int(34+24*t));d.line([(0,y),(W,y)],fill=c)
    app=Image.open(rawp).convert('RGB')
    iw=int(W*0.80);ih=int(app.height*iw/app.width);app=app.resize((iw,ih),Image.LANCZOS)
    top=H-ih-int(64*k);left=(W-iw)//2;r=int(54*k)
    sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).rounded_rectangle([left,top+int(14*k),left+iw,top+ih+int(14*k)],r,fill=150);sh=sh.filter(ImageFilter.GaussianBlur(int(30*k)))
    bg.paste((0,0,0),(0,0),sh)
    m=Image.new('L',(iw,ih),0);ImageDraw.Draw(m).rounded_rectangle([0,0,iw-1,ih-1],r,fill=255);bg.paste(app,(left,top),m)
    d=ImageDraw.Draw(bg);d.rounded_rectangle([left-2,top-2,left+iw+1,top+ih+1],r+2,outline=(70,92,116),width=max(2,int(3*k)))
    f1=font(FBo,30*k);y1=int(118*k)
    if name in PAID:
        ft=font(FBo,26*k);tw=d.textlength(TAG,font=ft);pw=tw+int(36*k);ph=int(46*k);gap=int(20*k)
        ew=d.textlength(EYE,font=f1);x0=(W-(ew+gap+pw))/2
        d.text((x0,y1),EYE,font=f1,fill=(255,210,63),anchor='lm')
        px=x0+ew+gap;d.rounded_rectangle([px,y1-ph/2,px+pw,y1+ph/2],ph//2,fill=(255,210,63))
        d.text((px+pw/2,y1),TAG,font=ft,fill=(20,26,34),anchor='mm')
    else:d.text((W/2,y1),EYE,font=f1,fill=(255,210,63),anchor='mm')
    f2=fit(d,main,FB,96*k,40*k,W-int(150*k));assert d.textlength(main,font=f2)<=W-int(150*k),(name,main)
    d.text((W/2,int(240*k)),main,font=f2,fill=(255,255,255),anchor='mm')
    maxw=W-int(140*k);f3=fit(d,sub,FM,46*k,38*k,maxw)
    if d.textlength(sub,font=f3)<=maxw:d.text((W/2,int(370*k)),sub,font=f3,fill=(196,210,224),anchor='mm')
    else:
        f3=font(FM,40*k);w=sub.split(' ');best=None
        for i in range(1,len(w)):
            a,b=' '.join(w[:i]),' '.join(w[i:]);mx=max(d.textlength(a,font=f3),d.textlength(b,font=f3))
            if best is None or mx<best[0]:best=(mx,a,b)
        assert best and best[0]<=maxw,(name,sub)
        d.text((W/2,int(346*k)),best[1],font=f3,fill=(196,210,224),anchor='mm');d.text((W/2,int(398*k)),best[2],font=f3,fill=(196,210,224),anchor='mm')
    assert top>int(430*k),(name,top)
    return bg
def grid(files,labels,cols,tw,title,path,maxW=1080,maxH=1920):
    # 手機好讀的縮圖總覽：標題＋每張上方一行說明（繁體中文）
    th=int(tw*H/W);g=18;lh=44;hd=78;rows=(len(files)+cols-1)//cols
    Wd=cols*tw+(cols+1)*g;Hd=hd+rows*(lh+th+g)+g
    o=Image.new('RGB',(Wd,Hd),(236,240,244));dr=ImageDraw.Draw(o)
    dr.text((g,hd/2),title,font=font(FBo,34),fill=(20,26,34),anchor='lm');f=font(FBo,26)
    for i,(fp,lb) in enumerate(zip(files,labels)):
        x=g+(i%cols)*(tw+g);y=hd+(i//cols)*(lh+th+g)
        dr.text((x,y+lh/2),lb,font=f,fill=(20,26,34),anchor='lm')
        o.paste(Image.open(fp).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+lh))
    s=min(1,maxW/Wd,maxH/Hd)
    if s<1:o=o.resize((int(Wd*s),int(Hd*s)),Image.LANCZOS)
    o.save(path,optimize=True);print('preview',path,o.size)
def main():
    inst='--install' in sys.argv;os.makedirs(PREV,exist_ok=True)
    for lg,dname in (('zh','zh-Hant'),('en','en-US')):
        S=EN if lg=='en' else ZH;raw=os.path.join(R,'tools','work','asc13','raw_'+lg);out=os.path.join(R,'tools','work','asc13','out_'+lg);os.makedirs(out,exist_ok=True)
        shots=os.path.join(R,'appstore','screenshots',dname)
        for n in ORDER:
            rp=os.path.join(raw,RAW[n]+'.png');assert os.path.exists(rp),('缺原始畫面',rp)
            compose(rp,n,*S[n],lg).save(os.path.join(out,n+'.png'),optimize=True)
            im=Image.open(os.path.join(out,n+'.png'));assert im.size==(W,H),(n,im.size)
        print(lg,'10 張 →',out)
        # 預覽：每個語言一張總覽（5 欄 × 2 列，≤1080×1920）；中文另外每張一個縮小版（≤1080×1920）
        L='中文' if lg=='zh' else '英文'
        grid([os.path.join(out,n+'.png') for n in ORDER],LB[lg],5,194,'日本自駕道場 1.3 上架截圖（%s，10 張）'%L,os.path.join(PREV,'%s_%s總覽.png'%('00' if lg=='zh' else '01',L)))
        sub=os.path.join(PREV,'單張_'+lg);os.makedirs(sub,exist_ok=True)
        for n in ORDER:
            im=Image.open(os.path.join(out,n+'.png')).convert('RGB');sc=1920/H;im.resize((int(W*sc),1920),Image.LANCZOS).save(os.path.join(sub,n+'.png'),optimize=True)
        if inst:
            for f in os.listdir(shots):
                if f.endswith('.png'):os.remove(os.path.join(shots,f))
            pad=lambda n:'%02d_%s'%(int(n.split('_')[0]),n.split('_',1)[1])   # 01_…10_：上架工具照檔名字母排序，10_ 不補 0 會排到第 2 張
            for n in ORDER:shutil.copyfile(os.path.join(out,n+'.png'),os.path.join(shots,pad(n)+'.png'))
            assert sorted(f for f in os.listdir(shots) if f.endswith('.png'))==[pad(n)+'.png' for n in ORDER]
            print('installed',shots)
main()
