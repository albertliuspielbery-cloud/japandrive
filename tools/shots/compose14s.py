# [1.4-STORE] App Store 截圖提案版型（第一階段示意，不覆蓋 appstore/）
# 跟 1.3（compose13.py）的差別：標題放大成兩行（搜尋結果縮圖也看得清楚）、重點字用黃色、每張依場景換底色、遊戲畫面加大（裁掉上下空白的安全區）、
# 需要時加「遊戲畫面放大」框（把畫面裡的號誌／教練提示放大，內容就是遊戲本身的畫面）、完整版內容一律標「完整版」（Apple 2.3.2）。
# 用法（repo 根目錄）：python3 tools/shots/compose14s.py [輸出資料夾]   預設 /home/claude/out14/store/
#   原始畫面：tools/work/asc14/raw_<zh|en>/（cap14s.js 拍的），沒有的用 1.3 拍好的 RAW13（/home/claude/wk/SHOTS/tools/work/asc13/raw_<zh|en>/）
import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/out14/store'
RAW14=os.path.join(R,'tools','work','asc14','raw_%s')
RAW13=os.environ.get('RAW13','/home/claude/wk/SHOTS/tools/work/asc13/raw_%s')
W,H=1320,2868
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
FB=FD+'/NotoSansCJK-Black.ttc';FM=FD+'/NotoSansCJK-Medium.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc'
YEL=(255,210,63);WHITE=(255,255,255);SUB=(208,220,234)
# 底色（上 → 下）
TH={'oki':((10,72,86),(6,20,34)),'snow':((46,88,130),(10,20,38)),'fuji':((104,48,30),(18,14,28)),'rules':((92,26,32),(14,14,24)),
    'etc':((18,74,56),(6,20,24)),'night':((22,28,62),(4,8,18)),'rain':((30,40,66),(6,10,20)),'ui':((30,42,66),(10,14,26))}
# 每張：原始畫面、底色、是否完整版、放大框（原始畫面座標 x0,y0,x1,y1、倍率、放到畫布的左上角）、之後補拍
S=[
 dict(id='01_left',raw='oki_ck2',th='oki',paid=False),
 dict(id='02_snow',raw='snow',th='snow',paid=True),
 dict(id='03_route',raw='fuji',th='fuji',paid=True,later='之後補拍：京都嵐山（1.4）'),
 dict(id='04_rules',raw='stop',th='rules',paid=False,zoom=((180,860,780,1270),1.45,(36,2160))),
 dict(id='05_etc',raw='etc',th='etc',paid=False,zoom=((270,730,890,1030),1.5,(195,2230))),
 dict(id='06_deer',raw='deer',th='night',paid=True,later='之後補拍：熊（1.4）'),
 dict(id='07_nav',raw='rain',th='rain',paid=False),
 dict(id='08_result',raw='result',th='ui',paid=False),
 dict(id='09_cars',raw='car',th='ui',paid=False,later='正式版重拍：一般租車車型列表＋1.4 新內裝'),
 dict(id='10_map',raw='map',th='ui',paid=False),
]
# 標題：兩行（第二行黃色）＋副標；中文每行 ≤7 字
ZH={'01_left':(('租車之前，','先開一趟日本'),'右駕靠左、日本交通規則、雪地黑冰，3D 模擬實際開一次'),
    '02_snow':(('雪地、黑冰','先滑過一次'),'ABS 緊急煞車、下坡 B 檔、甩尾救援，8 個雪地技術關'),
    '03_route':(('你要去的路線','先開一遍'),'北海道、沖繩、白川鄉、九州、輕井澤、富士山、京都嵐山'),
    '04_rules':(('止まれ、平交道','照日本規則開'),'違規當場提醒：完全停車、右轉讓對向、左轉讓自行車'),
    '05_etc':(('高速公路 ETC','一次搞懂'),'ETC 車道、加速車道匯入、靠左行車、休息區停車'),
    '06_deer':(('鹿衝出來了','你煞得住嗎？'),'夜間雪路練 ABS 緊急煞車：一腳踩到底，方向盤不急打'),
    '07_nav':(('雨夜、隧道','跟著導航開'),'車內導航提前提示轉彎與出口，雨刷、頭燈都會動'),
    '08_result':(('開完就知道','最該改哪裡'),'教練講評只挑最重要的一件事，點一下看那一刻的重播'),
    '09_cars':(('選你要租的車','開起來不一樣'),'輕自動車、保母車到 10 人座廂型車，共 14 款'),
    '10_map':(('日本地圖上','看你練到哪'),'另有號誌圖鑑、3 套題庫、行前清單（駕照譯本）')}
EN={'01_left':(('Drive Japan','before you go'),'Keep left, Japanese road rules, snow and ice, all in 3D'),
    '02_snow':(('Try snow and','black ice first'),'8 technique levels: ABS stops, low gear downhill, skid recovery'),
    '03_route':(('Drive your route','before the trip'),'Hokkaido, Okinawa, Shirakawa-go, Kyushu, Karuizawa, Mt. Fuji, Kyoto'),
    '04_rules':(('Stop signs and','rail crossings'),'Instant feedback on full stops, yielding, and turns'),
    '05_etc':(('Expressways','and ETC gates'),'ETC lanes, merging, keeping left, rest-area parking'),
    '06_deer':(('Deer ahead.','Can you stop?'),'Practice ABS braking on a snowy road at night'),
    '07_nav':(('Rain, night,','and tunnels'),'In-car navigation calls out turns and exits early'),
    '08_result':(('Know what','to fix first'),'Results pick the one mistake that mattered, with a replay'),
    '09_cars':(('Pick the car','you will rent'),'From kei cars to 10-seat vans: 14 cars in all'),
    '10_map':(('Track progress','on a Japan map'),'Plus a sign guide, 3 quiz sets, and a pre-trip checklist')}
LB={'01_left':'1 靠左（沖繩）','02_snow':'2 雪地黑冰','03_route':'3 熱門路線','04_rules':'4 交通規則','05_etc':'5 高速 ETC',
    '06_deer':'6 鹿（熊）','07_nav':'7 雨夜導航','08_result':'8 結果頁','09_cars':'9 選車','10_map':'10 地圖＋學習'}
def font(p,sz):return ImageFont.truetype(p,int(sz),index=3)
def fit(d,t,p,sz,mn,mw):
    while sz>mn and d.textlength(t,font=font(p,sz))>mw:sz-=2
    return font(p,sz)
def wrap(d,t,f,mw,lg):
    # 副標換行：中文按字、英文按空白，兩行盡量等長
    if d.textlength(t,font=f)<=mw:return [t]
    units=t.split(' ') if lg=='en' else list(t);sep=' ' if lg=='en' else ''
    best=None
    for i in range(1,len(units)):
        a,b=sep.join(units[:i]),sep.join(units[i:])
        if lg!='en' and (b[:1] in '，、：；）' or a[-1:] not in '，、：；'):continue   # 中文只在標點後面換行，不把詞切開
        m=max(d.textlength(a,font=f),d.textlength(b,font=f))
        if best is None or m<best[0]:best=(m,a,b)
    return [best[1],best[2]]
def rawpath(name,lg):
    for base in (RAW14,RAW13):
        p=os.path.join(base%lg,name+'.png')
        if os.path.exists(p):return p
    return None
def compose(s,lg):
    T=(EN if lg=='en' else ZH)[s['id']];(l1,l2),sub=T
    top,bot=TH[s['th']]
    bg=Image.new('RGB',(W,H));d=ImageDraw.Draw(bg)
    for y in range(H):
        t=min(1,y/(H*0.55));d.line([(0,y),(W,y)],fill=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3)))
    # 遊戲畫面：裁掉最上面的安全區空白、最下面 Home 指示條那一段，寬 1080
    rp=rawpath(s['raw'],lg);app=Image.open(rp).convert('RGB')
    sc=app.width/1056;crop=app.crop((0,int(120*sc),app.width,int(2230*sc)))
    iw=1080;ih=int(crop.height*iw/crop.width);crop=crop.resize((iw,ih),Image.LANCZOS)
    left=(W-iw)//2;y0=690;r=58
    sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).rounded_rectangle([left,y0+20,left+iw,y0+ih+20],r,fill=170);sh=sh.filter(ImageFilter.GaussianBlur(34))
    bg.paste((0,0,0),(0,0),sh)
    m=Image.new('L',(iw,ih),0);ImageDraw.Draw(m).rounded_rectangle([0,0,iw-1,ih-1],r,fill=255);bg.paste(crop,(left,y0),m)
    d=ImageDraw.Draw(bg);d.rounded_rectangle([left-2,y0-2,left+iw+1,y0+ih+1],r+2,outline=(255,255,255,),width=3)
    # 放大框（遊戲畫面本身的一塊，放大）
    if s.get('zoom'):
        (x0,yy0,x1,yy1),k,(px,py)=s['zoom'];z=app.crop((int(x0*sc),int(yy0*sc),int(x1*sc),int(yy1*sc)))
        zw,zh=int((x1-x0)*k),int((yy1-yy0)*k);z=z.resize((zw,zh),Image.LANCZOS);zr=36
        sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).rounded_rectangle([px,py+16,px+zw,py+zh+16],zr,fill=200);sh=sh.filter(ImageFilter.GaussianBlur(26));bg.paste((0,0,0),(0,0),sh)
        mz=Image.new('L',(zw,zh),0);ImageDraw.Draw(mz).rounded_rectangle([0,0,zw-1,zh-1],zr,fill=255);bg.paste(z,(px,py),mz)
        d=ImageDraw.Draw(bg);d.rounded_rectangle([px-4,py-4,px+zw+3,py+zh+3],zr+4,outline=YEL,width=8)
        tag='遊戲畫面放大' if lg!='en' else 'In-game, zoomed';ft=font(FBo,34);tw=d.textlength(tag,font=ft)
        d.rounded_rectangle([px+22,py-26,px+22+tw+36,py+30],28,fill=YEL);d.text((px+40+tw/2,py+2),tag,font=ft,fill=(20,24,32),anchor='mm')
    # 文字：品牌列（＋完整版）、兩行大標、副標
    EYE='Japan Drive Dojo' if lg=='en' else '日本自駕道場';TAG='Full Version' if lg=='en' else '完整版'
    f1=font(FBo,40);yb=104;ew=d.textlength(EYE,font=f1)
    if s['paid']:
        ft=font(FBo,34);tw=d.textlength(TAG,font=ft);pw=tw+40;ph=56;gap=22;x0=(W-(ew+gap+pw))/2
        d.text((x0,yb),EYE,font=f1,fill=YEL,anchor='lm');px=x0+ew+gap
        d.rounded_rectangle([px,yb-ph/2,px+pw,yb+ph/2],ph//2,fill=YEL);d.text((px+pw/2,yb),TAG,font=ft,fill=(20,26,34),anchor='mm')
    else:d.text((W/2,yb),EYE,font=f1,fill=YEL,anchor='mm')
    mw=W-120;sz=150 if lg!='en' else 132
    fa=fit(d,l1,FB,sz,90,mw);fb=fit(d,l2,FB,sz,90,mw);f=fa if fa.size<fb.size else fb
    d.text((W/2,262),l1,font=f,fill=WHITE,anchor='mm');d.text((W/2,262+int(f.size*1.13)),l2,font=f,fill=YEL,anchor='mm')
    fs=font(FM,52);lines=wrap(d,sub,fs,W-130,lg)
    if any(d.textlength(x,font=fs)>W-130 for x in lines):fs=font(FM,46);lines=wrap(d,sub,fs,W-130,lg)
    ys=262+int(f.size*1.13)+int(f.size*0.5)+50
    for i,x in enumerate(lines):d.text((W/2,ys+i*int(fs.size*1.3)),x,font=fs,fill=SUB,anchor='mm')
    assert ys+(len(lines)-1)*int(fs.size*1.3)+fs.size/2<y0-12,(s['id'],lg,'字壓到畫面')
    # 1.4 才有的畫面：提案圖上貼紅色標籤（正式版不會有）
    if s.get('later'):
        fl=font(FBo,44);t=s['later'];tw=d.textlength(t,font=fl)
        d.rounded_rectangle([(W-tw)/2-30,H-210,(W+tw)/2+30,H-130],20,fill=(214,40,48));d.text((W/2,H-170),t,font=fl,fill=WHITE,anchor='mm')
    return bg
def preview(im,path):
    s=1920/H;im.resize((int(W*s),1920),Image.LANCZOS).save(path,optimize=True);return path
def board(files,labels,title,path):
    tw=196;th=int(tw*H/W);g=16;lh=40;hd=96;cols=5;rows=2
    Wd=cols*tw+(cols+1)*g;Hd=hd+rows*(lh+th+g)+g+70
    o=Image.new('RGB',(Wd,Hd),(236,240,244));dr=ImageDraw.Draw(o)
    dr.text((g,hd/2),title,font=font(FBo,34),fill=(20,26,34),anchor='lm');f=font(FBo,25)
    for i,(fp,lb) in enumerate(zip(files,labels)):
        x=g+(i%cols)*(tw+g);y=hd+(i//cols)*(lh+th+g)
        dr.text((x,y+lh/2),lb,font=f,fill=(20,26,34),anchor='lm')
        o.paste(Image.open(fp).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+lh))
    dr.text((g,Hd-46),'紅色標籤＝1.4 之後補拍。前 3 張會出現在搜尋結果。',font=font(FM,26),fill=(90,100,112),anchor='lm')
    o.save(path,optimize=True);print('board',path,o.size)
def main():
    os.makedirs(OUT,exist_ok=True);full=os.path.join(OUT,'full');os.makedirs(full,exist_ok=True)
    for lg in ('zh','en'):
        fs=[];lbs=[]
        for s in S:
            if not rawpath(s['raw'],lg):continue
            im=compose(s,lg);fp=os.path.join(full,'%s_%s.png'%(lg,s['id']));im.save(fp,optimize=True);fs.append(fp);lbs.append(LB[s['id']])
        print(lg,len(fs),'張')
        if lg=='zh':
            board(fs,lbs,'上架截圖分鏡（中文 10 張草稿）',os.path.join(OUT,'00_分鏡總覽_中文.png'))
            for n,(sid,nm) in enumerate([('01_left','01_第1張_靠左'),('02_snow','02_第2張_雪地'),('03_route','03_第3張_路線'),('04_rules','04_第4張_規則'),('05_etc','05_第5張_ETC')]):
                preview(Image.open(os.path.join(full,'zh_%s.png'%sid)),os.path.join(OUT,'示意_%s.png'%nm))
        else:
            for sid in ('01_left',):
                p=os.path.join(full,'en_%s.png'%sid)
                if os.path.exists(p):preview(Image.open(p),os.path.join(OUT,'示意_06_英文第1張.png'))
main()
