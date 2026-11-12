# [1.2-N5] 撞擊前後對照：每個場景一張長條（改前／改後各一列，每 0.1 秒一張），加一張手機直看總覽
import os,sys,glob
from PIL import Image,ImageDraw,ImageFont
W=os.path.join(os.path.dirname(__file__),'..','work','N5');RAW=os.path.join(W,'raw')
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,b=True):
    for n in(['NotoSansCJK-Bold.ttc','NotoSansCJK-Regular.ttc'] if b else ['NotoSansCJK-Regular.ttc']):
        p=os.path.join(FD,n)
        if os.path.exists(p):return ImageFont.truetype(p,sz,index=3)
    return ImageFont.load_default()
SC=[('npc','撞停在路上的車（時速 50）'),('rail','沿著護欄擦過（時速 60）'),('pole','撞電線桿（時速 40）'),('snow','斜撞雪牆（時速 50）'),('wall','撞路邊的房子／圍牆（時速 40）'),('airbag','車內視角：重撞、安全氣囊（時速 50）'),('ped','撞到行人：車子馬上停下（時速 30）')]
def frames(tag,k):
    fs=sorted(glob.glob(os.path.join(RAW,f'{tag}_{k}_*.png')),key=lambda p:int(p.rsplit('_',1)[1].split('.')[0]))
    return [Image.open(p).convert('RGB') for p in fs]
def strip(k,title):
    rows=[('改前（1.1）',frames('before',k)),('改後',frames('after',k))]
    if not rows[1][1]:return None
    fw=320;fh=int(fw*rows[1][1][0].height/rows[1][1][0].width);n=max(len(r[1]) for r in rows);lab=150
    im=Image.new('RGB',(lab+n*(fw+4),60+len(rows)*(fh+30)),(18,20,24));d=ImageDraw.Draw(im)
    d.text((12,12),title+'　每格 0.1 秒（左→右）',font=font(30),fill=(255,255,255))
    for r,(name,fr) in enumerate(rows):
        y=60+r*(fh+30);d.text((10,y+fh//2-18),name,font=font(26),fill=(255,209,0) if r else (200,200,200))
        for i,f in enumerate(fr):
            im.paste(f.resize((fw,fh)),(lab+i*(fw+4),y));d.text((lab+i*(fw+4)+6,y+4),f'{i/10:.1f}s',font=font(18,False),fill=(255,255,255))
    im.save(os.path.join(W,f'strip_{k}.png'));return im
def overview():
    fw=262;pick=[1,3,5,7];secs=[]
    for k,t in SC:
        a=frames('after',k);b=frames('before',k)
        if not a:continue
        fh=int(fw*a[0].height/a[0].width);h=56+2*(fh+34)
        im=Image.new('RGB',(1080,h),(18,20,24));d=ImageDraw.Draw(im);d.text((14,10),t,font=font(32),fill=(255,255,255))
        for r,(name,fr) in enumerate([('改前',b),('改後',a)]):
            y=56+r*(fh+34);d.text((14,y),name,font=font(24),fill=(255,209,0) if r else (200,200,200))
            for i,j in enumerate(pick):
                if j<len(fr):im.paste(fr[j].resize((fw,fh)),(4+i*(fw+6),y+30));d.text((10+i*(fw+6),y+34),f'{j/10:.1f}s',font=font(18,False),fill=(255,255,255))
        secs.append(im)
    pages=[];cur=[];hh=0
    for s in secs:
        if hh+s.height>4900 and cur:pages.append(cur);cur=[];hh=0
        cur.append(s);hh+=s.height+8
    if cur:pages.append(cur)
    for n,pg in enumerate(pages):
        im=Image.new('RGB',(1080,sum(s.height+8 for s in pg)),(10,11,13));y=0
        for s in pg:im.paste(s,(0,y));y+=s.height+8
        im.save(os.path.join(W,f'overview_{n+1}.png'));print('overview',n+1,im.size)
for k,t in SC:
    r=strip(k,t)
    if r:print('strip',k,r.size)
overview()
