# [1.8.1-FLICK] 給使用者看的對照圖和影片（直式 1080×1920、繁中）
# 圖：python3 tools/flick/compose.py img <輸出.jpg> <標題> <說明> <左資料夾> <右資料夾> <第幾格> <放大區 x0,y0,x1,y1（0～1）> [左標,右標]
# 影片：python3 tools/flick/compose.py vid <輸出.mp4> <標題> <說明> <資料夾1,資料夾2,資料夾3> <標籤1,標籤2,標籤3> <放大區> [fps=60]
#   放大區照手機原生像素放大（畫布先用雙線性放大到 3 倍，跟 iOS 一樣），所以看得到真的鋸齒
import sys,os,subprocess,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from flick import load,frames
from PIL import Image,ImageDraw,ImageFont
FD=os.environ.get('CJK_FONT_DIR','/usr/share/fonts/opentype/noto')
def font(sz,b=True):
    for n in(('NotoSansCJK-Bold.ttc','NotoSansCJK-Black.ttc') if b else ('NotoSansCJK-Regular.ttc',)):
        p=os.path.join(FD,n)
        if os.path.exists(p):return ImageFont.truetype(p,sz,index=3)   # 3＝TC
    raise SystemExit('沒有中文字型 '+FD)
BG=(13,20,28)
def text(im,xy,s,sz,col=(255,255,255),anc='mm',b=True):ImageDraw.Draw(im).text(xy,s,font=font(sz,b),fill=col,anchor=anc)
def native(im):return cv2.resize(im,(1179,2556),interpolation=cv2.INTER_LINEAR)
def zoom(im,z,w,h):
    n=native(im);H,W=n.shape[:2];x0,y0,x1,y1=[int(round(a*b)) for a,b in zip(z,(W,H,W,H))];c=n[y0:y1,x0:x1];return cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA if c.shape[1]>w else cv2.INTER_NEAREST)
def box(im,z,w,h,col,x,y):ImageDraw.Draw(im).rectangle([x+z[0]*w,y+z[1]*h,x+z[2]*w,y+z[3]*h],outline=col,width=3)
def img(out,title,note,a,b,i,z,labs=('1.8.0','修好後')):
    z=[float(v) for v in z.split(',')];C=Image.new('RGB',(1080,1920),BG);text(C,(540,52),title,50);text(C,(540,112),note,30,(190,205,215),b=False)
    fw,fh=440,954
    for k,d in enumerate((a,b)):
        f=load(frames(d)[int(i)]);x=5+k*540;col=(255,110,96) if k==0 else (110,220,140);text(C,(x+265,170),labs[k],40,col)
        C.paste(Image.fromarray(cv2.resize(f,(fw,fh),interpolation=cv2.INTER_AREA)),(x+45,205));box(C,z,fw,fh,(255,214,60),x+45,205)
        zh=int(530*(z[3]-z[1])*2556/((z[2]-z[0])*1179));zh=min(zh,725);C.paste(Image.fromarray(zoom(f,z,530,zh)),(x,1175));ImageDraw.Draw(C).rectangle([x,1175,x+529,1175+zh],outline=(255,214,60),width=3)
    C.save(out,quality=93);print(out,C.size)
def vid(out,title,note,ds,labs,z,fps=60):
    z=[float(v) for v in z.split(',')];ds=ds.split(',');labs=labs.split(',');n=len(ds);w=1080//n;cw=w-6;fh=int(cw*2556/1179);zh=min(int(cw*(z[3]-z[1])*2556/((z[2]-z[0])*1179)),1920-215-fh-20-8);zh-=zh%2
    B=Image.new('RGB',(1080,1920),BG);text(B,(540,46),title,46);text(B,(540,104),note,28,(190,205,215),b=False)
    cols=[(255,110,96),(255,200,80),(110,220,140)] if n==3 else [(255,110,96),(110,220,140)]
    for k,l in enumerate(labs):text(B,(k*w+w//2,168),l,34,cols[k])
    B=np.array(B);F=[frames(d) for d in ds];N=min(map(len,F))
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(fps),'-i','-','-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(N):
        C=B.copy()
        for k in range(n):
            f=load(F[k][i]);x=k*w+3;C[205:205+fh,x:x+cw]=cv2.resize(f,(cw,fh),interpolation=cv2.INTER_AREA);C[215+fh:215+fh+zh,x:x+cw]=zoom(f,z,cw,zh)
            X0,Y0,X1,Y1=x+int(z[0]*cw),205+int(z[1]*fh),x+int(z[2]*cw),205+int(z[3]*fh);cv2.rectangle(C,(X0,Y0),(X1-1,Y1-1),(255,214,60),2)
        p.stdin.write(C.tobytes())
    p.stdin.close();p.wait();print(out,N,'格',os.path.getsize(out)//1024,'KB')
if __name__=='__main__':
    a=sys.argv
    if a[1]=='img':img(*a[2:9],*([a[9].split(',')] if len(a)>9 else []))
    else:vid(*a[2:8],*([int(a[8])] if len(a)>8 else []))
