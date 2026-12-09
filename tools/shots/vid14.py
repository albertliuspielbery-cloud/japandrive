# [1.4-STORE] App 預覽影片剪接：vid14.js 錄的遊戲畫面（886×1920、30 fps）→ 加字幕 → H.264 mp4（App Store 規格）
# 用法（repo 根目錄；吃 CPU，請在拿到 chromium 鎖之後跑）：
#   flock /home/claude/wk/chromium.lock python3 tools/shots/vid14.py zh|en
# 輸出：tools/work/vid14/<lang>_preview.mp4（另複製到 /home/claude/out14/store/final/），分鏡圖 tools/work/vid14/<lang>_story.png
# 規格（App Store Connect「App preview specifications」）：886×1920 直式、30 fps、15～30 秒、H.264 High Profile Level 4.0、10～12 Mbps、AAC 256 kbps 立體聲 48 kHz（無聲音軌）
import sys,os,shutil,subprocess,glob
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LG=sys.argv[1] if len(sys.argv)>1 else 'zh'
SRC=os.path.join(R,'tools','work','vid14',LG);TMP=os.path.join(R,'tools','work','vid14','_frames_'+LG)
FINAL=os.environ.get('PREVIEW_DIR','/home/claude/out14/store/final')
W,H,FPS=886,1920,30
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto');FB=FD+'/NotoSansCJK-Black.ttc';FBo=FD+'/NotoSansCJK-Bold.ttc';FM=FD+'/NotoSansCJK-Medium.ttc'
YEL=(255,210,63)
# 剪接表：(段落資料夾, 起始格, 格數, 字幕 key, 完整版?)；'ui:檔名' ＝靜止的介面畫面
CUTS=[('oki',6,90,'left',0),('rail',3,90,'rail',0),('etc',6,84,'etc',0),('ice',0,150,'ice',1),('bear',4,90,'bear',1),
      ('kyoto',2,42,'route',1),('fuji',1,39,'route',1),('gifu',1,39,'route',1),('rain',2,45,'rain',0),('crash',22,42,'crash',1),
      ('crash#89',0,57,'result',1),('ui:map',0,66,'end',0)]   # 追撞 → 遊戲接著跳出的結果頁（同一趟，停在最後一格）
CAP={'zh':{'left':'日本是靠左開','rail':'平交道一定要停','etc':'高速公路 ETC、匯入','ice':'黑冰，先滑過一次','bear':'前方有熊：先減速',
           'route':'京都嵐山等 8 條熱門路線','rain':'雨夜跟著導航開','crash':'追撞前車，會怎樣？','result':'開完就知道最該改哪裡',
           'end':('日本自駕道場','租車之前，先開一趟日本')},
     'en':{'left':'Japan drives on the left','rail':'Always stop at rail crossings','etc':'ETC gates and merging','ice':'Feel black ice first','bear':'Bear ahead: slow down',
           'route':'8 popular routes, now with Kyoto','rain':'Rain, night, and navigation','crash':'What happens if you crash?','result':'Know what to fix first',
           'end':('Japan Drive Dojo','Drive Japan before you go')}}
TAG={'zh':'完整版','en':'Full Version'}
def font(p,sz):return ImageFont.truetype(p,int(sz),index=3)
def pill(im,text,y,sz,paid,lg):
    # 字幕：半透明深色圓角底＋白色粗體字（App Store 靜音自動播放，靠字幕說明）
    o=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(o);f=font(FB,sz)
    while d.textlength(text,font=f)>W-120:sz-=2;f=font(FB,sz)
    tw=d.textlength(text,font=f);ph=int(sz*1.55);x0=(W-tw)/2-34
    d.rounded_rectangle([x0,y-ph/2,x0+tw+68,y+ph/2],ph//2,fill=(8,12,20,190));d.text((W/2,y),text,font=f,fill=(255,255,255,255),anchor='mm')
    if paid:
        ft=font(FBo,30);t=TAG[lg];w=d.textlength(t,font=ft)
        d.rounded_rectangle([W/2-w/2-20,y-ph/2-52,W/2+w/2+20,y-ph/2-10],21,fill=YEL+(255,));d.text((W/2,y-ph/2-31),t,font=ft,fill=(20,26,34,255),anchor='mm')
    return Image.alpha_composite(im.convert('RGBA'),o).convert('RGB')
def endcard(im,t1,t2,k):
    # 最後：在遊戲的關卡地圖畫面上疊 App 名稱（淡入）
    o=Image.new('RGBA',im.size,(6,10,18,int(170*k)));d=ImageDraw.Draw(o);a=int(255*k)
    d.text((W/2,H*0.40),t1,font=font(FB,96 if LG=='zh' else 84),fill=YEL+(a,),anchor='mm')
    d.text((W/2,H*0.40+120),t2,font=font(FM,52 if LG=='zh' else 46),fill=(255,255,255,a),anchor='mm')
    d.text((W/2,H*0.40+200),'星光工作室 Starlight Studio',font=font(FM,34),fill=(200,210,224,a),anchor='mm')
    return Image.alpha_composite(im.convert('RGBA'),o).convert('RGB')
def frames_of(seg,start,n):
    if '#' in seg:   # 某一段的某一格停住 n 格（結果頁是靜止的介面）
        sg,i=seg.split('#');im=Image.open(os.path.join(SRC,sg,'%05d.jpg'%int(i))).convert('RGB');return [im]*n
    if seg.startswith('ui:'):
        p=os.path.join(SRC,'ui',seg[3:]+'.png');im=Image.open(p).convert('RGB')
        if im.size!=(W,H):im=im.resize((W,H),Image.LANCZOS)
        return [im]*n
    fs=sorted(glob.glob(os.path.join(SRC,seg,'*.jpg')))[start:start+n];assert len(fs)==n,(seg,len(fs),n)
    return [Image.open(f).convert('RGB') for f in fs]
def main():
    shutil.rmtree(TMP,ignore_errors=True);os.makedirs(TMP);k=0;story=[];idx=[]
    for seg,st,n,ck,paid in CUTS:
        fr=frames_of(seg,st,n);idx.append([seg,k,n,ck])
        for i,im in enumerate(fr):
            if im.size!=(W,H):im=im.resize((W,H),Image.LANCZOS)
            if ck=='end':im=endcard(im,*CAP[LG]['end'],min(1,i/12))
            else:im=pill(im,CAP[LG][ck],620,66,paid,LG)
            if i==n//2:story.append((im.copy(),ck if ck!='end' else 'end'))
            im.save(os.path.join(TMP,'%05d.jpg'%k),quality=95);k+=1
    dur=k/FPS;print('格數',k,'秒數 %.2f'%dur);assert 15<=dur<=30
    out=os.path.join(R,'tools','work','vid14',LG+'_preview.mp4')
    cmd=['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',os.path.join(TMP,'%05d.jpg'),'-f','lavfi','-i','anullsrc=r=48000:cl=stereo',
         '-map','0:v','-map','1:a','-shortest','-c:v','libx264','-profile:v','high','-level','4.0','-pix_fmt','yuv420p','-r',str(FPS),
         '-b:v','11M','-minrate','11M','-maxrate','11M','-bufsize','22M','-x264-params','nal-hrd=cbr','-c:a','aac','-b:a','256k','-ar','48000','-ac','2','-movflags','+faststart',out]
    subprocess.run(cmd,check=True);print('mp4',out,os.path.getsize(out)//1024,'KB')
    os.makedirs(FINAL,exist_ok=True);shutil.copyfile(out,os.path.join(FINAL,'預覽影片_%s.mp4'%('中文' if LG=='zh' else '英文')))
    import json;json.dump(idx,open(os.path.join(R,'tools','work','vid14',LG+'_cuts.json'),'w'))   # 每段在成片的起始格（總覽圖用）
    # 分鏡圖（每段中間那一格）
    seen=story
    tw=200;th=int(tw*H/W);cols=5;rows=(len(seen)+cols-1)//cols;g=12
    sb=Image.new('RGB',(cols*tw+(cols+1)*g,rows*(th+g)+g),(236,240,244))
    for i,(im,_) in enumerate(seen):sb.paste(im.resize((tw,th),Image.LANCZOS),(g+(i%cols)*(tw+g),g+(i//cols)*(th+g)))
    sp=os.path.join(R,'tools','work','vid14',LG+'_story.png');sb.save(sp,optimize=True);print('story',sp,sb.size)
main()
