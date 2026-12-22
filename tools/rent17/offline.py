# [1.7-RENT] 把 offline.js 的三角形畫成圖（z-buffer 平面著色）：車尾、左側蹲低、左前 3/4；舊傷：藍＝一般部位、橘＝陷阱點。輸出 tools/work/rent17/off/sheet_*.png
import os,sys,glob,math
import numpy as np
from PIL import Image,ImageDraw
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','rent17','off')
def view(P,az,el):   # az：相機方位（0＝車頭前、pi＝車尾、pi/2＝左側）
    f=np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)]);r=np.cross([0,1,0],f);r/=np.linalg.norm(r);u=np.cross(f,r)
    return P@r,P@u,P@f
def draw(tri,dec,az,el,W,H,box):
    x0,x1,y0,y1=box;S=min(W/(x1-x0),H/(y1-y0));img=np.full((H,W,3),(214,220,226),np.uint8);zb=np.full((H,W),-1e9)
    def ras(P,C,bias):
        X,Y,Z=view(P.reshape(-1,3),az,el);X=((X-x0)*S).reshape(-1,3);Y=(H-(Y-y0)*S).reshape(-1,3);Z=Z.reshape(-1,3)+bias
        for t in range(len(X)):
            ax,ay,az_=X[t],Y[t],Z[t];d=(ax[1]-ax[0])*(ay[2]-ay[0])-(ax[2]-ax[0])*(ay[1]-ay[0])
            if abs(d)<1e-6:continue
            a0,a1=int(max(0,math.floor(ax.min()))),int(min(W-1,math.ceil(ax.max())));b0,b1=int(max(0,math.floor(ay.min()))),int(min(H-1,math.ceil(ay.max())))
            if a1<a0 or b1<b0:continue
            gx,gy=np.meshgrid(np.arange(a0,a1+1)+.5,np.arange(b0,b1+1)+.5);w1=((gx-ax[0])*(ay[2]-ay[0])-(ax[2]-ax[0])*(gy-ay[0]))/d;w2=((ax[1]-ax[0])*(gy-ay[0])-(gx-ax[0])*(ay[1]-ay[0]))/d;w0=1-w1-w2
            m=(w0>=-1e-3)&(w1>=-1e-3)&(w2>=-1e-3);
            if not m.any():continue
            z=w0*az_[0]+w1*az_[1]+w2*az_[2];sub=zb[b0:b1+1,a0:a1+1];m&=z>sub;sub[m]=z[m];img[b0:b1+1,a0:a1+1][m]=C[t]
    T=tri.reshape(-1,3,7);P=T[:,:,:3];n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);k=T[:,:,6].mean(1);f=np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)])
    front=(n@f)>0;sh=np.clip(.45+.4*np.abs(n@np.array([.3,.8,.5]))+.15*np.abs(n@f),0,1)[:,None];C=np.where((k>1.5)&(k<2.5),1,0)[:,None]*np.array([70,90,110])+np.where((k>.5)&(k<=1.5),1,0)[:,None]*np.array([196,40,46])+np.where(k<=.5,1,0)[:,None]*np.array([44,46,50])+np.where((k>2.5)&(k<3.5),1,0)[:,None]*np.array([26,26,28])+np.where(k>=3.5,1,0)[:,None]*np.array([245,240,190])
    ras(P[front],(C*sh)[front].astype(np.uint8),0)
    if len(dec):
        E=dec.reshape(-1,3,4);ras(E[:,:,:3],np.where(E[:,0,3:4]>.5,1,0)*np.array([255,150,20])+np.where(E[:,0,3:4]>.5,0,1)*np.array([40,120,255]),.02)
    return Image.fromarray(img)
cars=[os.path.basename(f)[:-4] for f in sorted(glob.glob(D+'/*.tri'))];want=[c for c in (sys.argv[1].split(',') if len(sys.argv)>1 else []) if c];cars=[c for c in cars if not want or c in want]
CW=[300,460,420];RH=250
for k in range(0,len(cars),6):
    S=Image.new('RGB',(sum(CW)+20,RH*len(cars[k:k+6])),'white');d=ImageDraw.Draw(S)
    for r,c in enumerate(cars[k:k+6]):
        t=np.fromfile(f'{D}/{c}.tri',np.float32);e=np.fromfile(f'{D}/{c}.dec',np.float32)
        a=draw(t,e,math.pi,.12,CW[0],RH-6,(-1.15,1.15,-.1,1.75));b=draw(t,e,math.pi/2,.02,CW[1],RH-6,(-2.7,2.7,-.1,2.6));g=draw(t,e,.7,.35,CW[2],RH-6,(-2.6,2.6,-.9,2.4));x=0
        for im in(a,b,g):S.paste(im,(x,r*RH));x+=im.width+8
        d.text((5,r*RH+4),c,fill=(0,0,160))
    S.save(f'{D}/sheet_{k//6}.png');print(f'sheet_{k//6}',cars[k:k+6])
