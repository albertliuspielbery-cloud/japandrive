# [1.4-STORE] 1.4 正式上架截圖合成：10 張 × 中英，1320×2868（iPhone 6.9 吋），版型＝第一階段核准的提案（compose14s.py）
# 原始畫面：tools/work/asc14f/raw_<zh|en>/（cap14f.js 拍的，全部 1.4.0 版遊戲畫面）
# 用法（repo 根目錄）：
#   python3 tools/shots/compose14f.py            → tools/work/asc14f/out_<zh|en>/01_left.png … 10_map.png ＋ 預覽 /home/claude/out14/store/final/
#   python3 tools/shots/compose14f.py --install  → 另外放進 appstore/screenshots/{zh-Hant,en-US}/（刪掉舊 PNG，每個資料夾剛好 10 張，01_…10_ 排序）
import sys,os,shutil
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW=os.path.join(R,'tools','work','asc14f','raw_%s')
OUTW=os.path.join(R,'tools','work','asc14f','out_%s')
PREV=os.environ.get('PREVIEW_DIR','/home/claude/out14/store/final')
W,H=1320,2868
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
FB=FD+'/NotoSansCJK-Black.ttc';FM=FD+'/NotoSansCJK-Medium.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc'
YEL=(255,210,63);WHITE=(255,255,255);SUB=(208,220,234)
TH={'oki':((10,72,86),(6,20,34)),'snow':((46,88,130),(10,20,38)),'kyoto':((112,40,28),(20,12,22)),'rules':((92,26,32),(14,14,24)),
    'etc':((18,74,56),(6,20,24)),'bear':((58,44,30),(10,10,14)),'rain':((30,40,66),(6,10,20)),'ui':((30,42,66),(10,14,26))}
# 每張：原始畫面檔名（RAWSEL 可用環境變數覆寫，例 RAWSEL='02_snow=over_2p6'）、底色、完整版、放大框（原始畫面 1056 寬座標 x0,y0,x1,y1、倍率、畫布左上角）
S=[
 dict(id='01_left',raw='oki_ck',th='oki',paid=False),
 dict(id='02_snow',raw='snow',th='snow',paid=True),
 dict(id='03_route',raw='ky_kita2_6',th='kyoto',paid=True),
 dict(id='04_rules',raw='rail_11p3',th='rules',paid=False),
 dict(id='05_etc',raw='etc',th='etc',paid=False,zoom=((270,730,890,1030),1.5,(195,2230))),
 dict(id='06_bear',raw='bear2_ck_8p6',th='bear',paid=True,zoom=((380,995,740,1200),1.75,(345,2330))),
 dict(id='07_nav',raw='rain',th='rain',paid=False),
 dict(id='08_result',raw='result',th='ui',paid=False),
 dict(id='09_cars',raw='car',th='ui',paid=False),
 dict(id='10_map',raw='map',th='ui',paid=False),
]
for kv in filter(None,os.environ.get('RAWSEL','').split(',')):
    k,v=kv.split('=');[s.__setitem__('raw',v) for s in S if s['id']==k]
ZH={'01_left':(('租車之前，','先開一趟日本'),'右駕靠左、日本交通規則、雪地黑冰，3D 模擬實際開一次'),
    '02_snow':(('雪地、黑冰','先滑過一次'),'ABS 緊急煞車、下坡 B 檔、甩尾救援，8 個雪地技術關'),
    '03_route':(('你要去的路線','先開一遍'),'新路線京都嵐山，還有北海道、沖繩、白川鄉、九州、輕井澤、富士山'),
    '04_rules':(('止まれ、平交道','照日本規則開'),'違規當場提醒：完全停車、右轉讓對向、左轉讓自行車'),
    '05_etc':(('高速公路 ETC','一次搞懂'),'ETC 車道、加速車道匯入、靠左行車、休息區停車'),
    '06_bear':(('前方有熊！','你會怎麼做？'),'山路可能遇到熊和鹿：先減速、保持距離、不要下車'),
    '07_nav':(('雨夜、隧道','跟著導航開'),'車內導航提前提示轉彎與出口，雨刷、頭燈都會動'),
    '08_result':(('開完就知道','最該改哪裡'),'教練講評只挑最重要的一件事，點一下看那一刻的重播'),
    '09_cars':(('選你要租的車','開起來不一樣'),'輕自動車、保母車到 10 人座廂型車，每台車內都不同（高畫質）'),
    '10_map':(('日本地圖上','看你練到哪'),'另有號誌圖鑑、3 套題庫、行前清單（駕照譯本）')}
EN={'01_left':(('Drive Japan','before you go'),'Keep left, Japanese road rules, snow and ice, all in 3D'),
    '02_snow':(('Try snow and','black ice first'),'8 technique levels: ABS stops, low gear downhill, skid recovery'),
    '03_route':(('Drive your route','before the trip'),'New: Kyoto to Arashiyama, plus Hokkaido, Okinawa, Mt. Fuji and more'),
    '04_rules':(('Stop signs and','rail crossings'),'Instant feedback on full stops, yielding, and turns'),
    '05_etc':(('Expressways','and ETC gates'),'ETC lanes, merging, keeping left, rest-area parking'),
    '06_bear':(('Bear ahead!','What do you do?'),'Bears and deer on mountain roads: slow down and stay in the car'),
    '07_nav':(('Rain, night,','and tunnels'),'In-car navigation calls out turns and exits early'),
    '08_result':(('Know what','to fix first'),'Results pick the one mistake that mattered, with a replay'),
    '09_cars':(('Pick the car','you will rent'),'From kei cars to 10-seat vans, each with its own interior on High'),
    '10_map':(('Track progress','on a Japan map'),'Plus a sign guide, 3 quiz sets, and a pre-trip checklist')}
LB={'01_left':'1 靠左（沖繩）','02_snow':'2 雪地黑冰','03_route':'3 京都嵐山','04_rules':'4 平交道','05_etc':'5 高速 ETC',
    '06_bear':'6 熊','07_nav':'7 雨夜導航','08_result':'8 結果頁','09_cars':'9 選車','10_map':'10 地圖'}
def font(p,sz):return ImageFont.truetype(p,int(sz),index=3)
def fit(d,t,p,sz,mn,mw):
    while sz>mn and d.textlength(t,font=font(p,sz))>mw:sz-=2
    return font(p,sz)
def wrap(d,t,f,mw,lg):
    if d.textlength(t,font=f)<=mw:return [t]
    units=t.split(' ') if lg=='en' else list(t);sep=' ' if lg=='en' else '';best=None
    for i in range(1,len(units)):
        a,b=sep.join(units[:i]),sep.join(units[i:])
        if lg!='en' and (b[:1] in '，、：；）' or a[-1:] not in '，、：；'):continue   # 中文只在標點後面換行
        m=max(d.textlength(a,font=f),d.textlength(b,font=f))
        if best is None or m<best[0]:best=(m,a,b)
    return [best[1],best[2]]
def compose(s,lg):
    (l1,l2),sub=(EN if lg=='en' else ZH)[s['id']];top,bot=TH[s['th']]
    bg=Image.new('RGB',(W,H));d=ImageDraw.Draw(bg)
    for y in range(H):
        t=min(1,y/(H*0.55));d.line([(0,y),(W,y)],fill=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3)))
    app=Image.open(os.path.join(RAW%lg,s['raw']+'.png')).convert('RGB');sc=app.width/1056
    # 裁掉最上面的安全區空白（瀏海／動態島那一段，沒有 App 內容）與最下面 Home 指示條那一段
    crop=app.crop((0,int(120*sc),app.width,int(2230*sc)));iw=1080;ih=int(crop.height*iw/crop.width);crop=crop.resize((iw,ih),Image.LANCZOS)
    left=(W-iw)//2;y0=690;r=58
    sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).rounded_rectangle([left,y0+20,left+iw,y0+ih+20],r,fill=170);sh=sh.filter(ImageFilter.GaussianBlur(34));bg.paste((0,0,0),(0,0),sh)
    m=Image.new('L',(iw,ih),0);ImageDraw.Draw(m).rounded_rectangle([0,0,iw-1,ih-1],r,fill=255);bg.paste(crop,(left,y0),m)
    d=ImageDraw.Draw(bg);d.rounded_rectangle([left-2,y0-2,left+iw+1,y0+ih+1],r+2,outline=WHITE,width=3)
    if s.get('zoom'):
        (x0,yy0,x1,yy1),k,(px,py)=s['zoom'];z=app.crop((int(x0*sc),int(yy0*sc),int(x1*sc),int(yy1*sc)))
        zw,zh=int((x1-x0)*k),int((yy1-yy0)*k);z=z.resize((zw,zh),Image.LANCZOS);zr=36
        sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).rounded_rectangle([px,py+16,px+zw,py+zh+16],zr,fill=200);sh=sh.filter(ImageFilter.GaussianBlur(26));bg.paste((0,0,0),(0,0),sh)
        mz=Image.new('L',(zw,zh),0);ImageDraw.Draw(mz).rounded_rectangle([0,0,zw-1,zh-1],zr,fill=255);bg.paste(z,(px,py),mz)
        d=ImageDraw.Draw(bg);d.rounded_rectangle([px-4,py-4,px+zw+3,py+zh+3],zr+4,outline=YEL,width=8)
        tag='遊戲畫面放大' if lg!='en' else 'In-game, zoomed';ft=font(FBo,34);tw=d.textlength(tag,font=ft)
        d.rounded_rectangle([px+22,py-26,px+22+tw+36,py+30],28,fill=YEL);d.text((px+40+tw/2,py+2),tag,font=ft,fill=(20,24,32),anchor='mm')
    EYE='Japan Drive Dojo' if lg=='en' else '日本自駕道場';TAG='Full Version' if lg=='en' else '完整版'
    f1=font(FBo,40);yb=104;ew=d.textlength(EYE,font=f1)
    if s['paid']:   # Apple 2.3.2：要買才有的內容標清楚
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
    assert all(d.textlength(x,font=fs)<=W-130 for x in lines),(s['id'],lg,'副標太長')
    assert ys+(len(lines)-1)*int(fs.size*1.3)+fs.size/2<y0-12,(s['id'],lg,'字壓到畫面')
    return bg
def board(files,labels,title,note,path):
    tw=196;th=int(tw*H/W);g=16;lh=40;hd=96;cols=5;rows=2
    Wd=cols*tw+(cols+1)*g;Hd=hd+rows*(lh+th+g)+g+(70 if note else 0)
    o=Image.new('RGB',(Wd,Hd),(236,240,244));dr=ImageDraw.Draw(o)
    dr.text((g,hd/2),title,font=font(FBo,34),fill=(20,26,34),anchor='lm');f=font(FBo,25)
    for i,(fp,lb) in enumerate(zip(files,labels)):
        x=g+(i%cols)*(tw+g);y=hd+(i//cols)*(lh+th+g)
        dr.text((x,y+lh/2),lb,font=f,fill=(20,26,34),anchor='lm');o.paste(Image.open(fp).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+lh))
    if note:dr.text((g,Hd-46),note,font=font(FM,26),fill=(90,100,112),anchor='lm')
    o.save(path,optimize=True);print('board',path,o.size);return path
def main():
    inst='--install' in sys.argv;os.makedirs(PREV,exist_ok=True)
    for lg,dname in (('zh','zh-Hant'),('en','en-US')):
        out=OUTW%lg;os.makedirs(out,exist_ok=True);fs=[]
        for s in S:
            p=os.path.join(RAW%lg,s['raw']+'.png')
            if not os.path.exists(p):print('缺',lg,s['id'],p);continue
            im=compose(s,lg);assert im.size==(W,H);fp=os.path.join(out,s['id']+'.png');im.save(fp,optimize=True);fs.append(fp)
        print(lg,len(fs),'張 →',out)
        L='中文' if lg=='zh' else '英文'
        board(fs,[LB[os.path.basename(f)[:-4]] for f in fs],'1.4 上架截圖（%s，%d 張）'%(L,len(fs)),'全部是 1.4.0 遊戲實際畫面；黃色「完整版」＝要購買才能玩。',os.path.join(PREV,'%s_截圖總覽_%s.png'%('01' if lg=='zh' else '02',L)))
        sub=os.path.join(PREV,'單張_'+lg);os.makedirs(sub,exist_ok=True)
        for f in fs:Image.open(f).convert('RGB').resize((int(W*1920/H),1920),Image.LANCZOS).save(os.path.join(sub,os.path.basename(f)),optimize=True)
        if inst:
            assert len(fs)==10,(lg,len(fs))
            shots=os.path.join(R,'appstore','screenshots',dname)
            for f in os.listdir(shots):
                if f.endswith('.png'):os.remove(os.path.join(shots,f))
            for f in fs:shutil.copyfile(f,os.path.join(shots,os.path.basename(f)))
            assert sorted(f for f in os.listdir(shots) if f.endswith('.png'))==[s['id']+'.png' for s in S];print('installed',shots)
main()
