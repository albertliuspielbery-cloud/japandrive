# 八甲田群山的遠景圖（傘松峠～睡蓮沼看過去）：自己寫的高度場＋日照＋樹點，離線算一次 → mtn.webp（inject.py 轉成 base64 放進 index.html）
# 不是照片、不是描真實照片：山的相對位置與高度照公開標高（高田大岳 1552、小岳 1478、大岳 1585、硫黄岳 1360 m），細節是雜訊
import numpy as np,os,sys
from PIL import Image
W,H=2560,512;AZ=48.0;E0,E1=-3.0,16.0          # 方位 ±48°、仰角 −3°～16°
EYE=1052.0;SS=2
rs=np.random.RandomState(1818)
G=rs.rand(8,256,256).astype(np.float32)
def vn(x,y,k):
    i=np.floor(x).astype(int);j=np.floor(y).astype(int);fx=x-i;fy=y-j;u=fx*fx*(3-2*fx);v=fy*fy*(3-2*fy);g=G[k%8]
    a=g[i&255,j&255];b=g[(i+1)&255,j&255];c=g[i&255,(j+1)&255];d=g[(i+1)&255,(j+1)&255];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
def fbm(x,y,o,s=0):
    t=0;a=.5;n=0
    for k in range(o):t=t+a*vn(x+k*17.3,y-k*9.1,s+k);n+=a;a*=.5;x=x*2.03;y=y*2.03
    return t/n
def ridg(x,y,o,s=0):
    t=0;a=.5;n=0;w=1
    for k in range(o):
        q=vn(x+k*5.1,y+k*9.7,s+k)*2-1;v=1.12-np.sqrt(q*q+(.10+.10*k)**2);v=v*v*w;w=np.clip(v*1.8,0,1);t=t+a*v;n+=a;a*=.5;x=x*2.1;y=y*2.1
    return t/n
D=np.pi/180
# 方位（度，左為正）、距離 m、標高 m、半徑 m、尖的程度、山頂削平（m）
PK=[(25,3300,1360,1500,1.45,0),(13.5,2900,1552,2000,1.22,0),(1.5,3500,1478,1450,1.35,0),(-12,3900,1585,2300,1.12,45),(-20.5,3300,1450,1350,1.5,0),(-31,2900,1360,1500,1.4,0),(38,3600,1230,1700,1.6,0),(-43,4200,1300,1900,1.6,0)]
def hgt(x,y):   # x：往左 m，y：往前 m
    base=880+95*fbm(x/1500+3,y/1500+7,3,1)+30*fbm(x/420,y/420,3,2)
    h=base
    for a,r,e,R,p,ft in PK:
        cx,cy=np.sin(a*D)*r,np.cos(a*D)*r;dx,dy=x-cx,y-cy;d=np.sqrt(dx*dx+dy*dy);an=np.arctan2(dy,dx)
        wob=1+.16*(fbm(np.cos(an)*1.6+a,np.sin(an)*1.6-a,2,3)-.5)*2
        t=np.clip(1-d/(R*wob),0,1);cone=np.power(t,p)*(e+ft-900);cone=np.minimum(cone,(e-900)+.12*np.maximum(cone-(e-900),0))
        gul=ridg(np.cos(an)*4.2+a*.7,np.sin(an)*4.2+d/1100,3,4)          # 往下放射的溝
        cone=cone*(1-.30*(1-gul)*np.clip(d/420,0,1)*(1-np.clip(d/R,0,1)**2))
        h=np.maximum(h,base*.25+(900+cone)*.75+(46*(ridg(x/520,y/520,4,5)-.45)+16*(fbm(x/90,y/90,3,6)-.5))*np.clip(cone/160,0,1))
    return h
nc=W*SS//1;az=np.linspace(AZ,-AZ,nc)*D
r=np.concatenate([np.linspace(260,1500,280),np.linspace(1500,5200,1500)[1:]])
A,Rr=np.meshgrid(az,r)            # [nr,nc]
X=np.sin(A)*Rr;Y=np.cos(A)*Rr;Z=hgt(X,Y).astype(np.float32)
dr=np.gradient(r)[:,None];da=(az[1]-az[0]);Zr=np.gradient(Z,axis=0)/dr;Za=np.gradient(Z,axis=1)/da/Rr      # 坡度：往外、往左（方位遞增方向）
sinA,cosA=np.sin(A),np.cos(A);hx=Zr*sinA+Za*cosA;hy=Zr*cosA-Za*sinA
nx,ny,nz=-hx,-hy,np.ones_like(hx);l=np.sqrt(nx*nx+ny*ny+1);nx/=l;ny/=l;nz/=l
# 太陽：相對於山的中心方向，從右後方（−103°）照，仰角 34°（山的溝比較清楚）
sa=-(103)*D;se=34*D;S=(np.sin(sa)*np.cos(se),np.cos(sa)*np.cos(se),np.sin(se))
ndl=np.clip(nx*S[0]+ny*S[1]+nz*S[2],0,1);t=np.clip((ndl-.14)/.66,0,1);t=(t*t*(3-2*t))[...,None]
col=np.array([.36,.50,.76])*(1-t)+np.array([.965,.975,.985])*t
steep=np.clip((.80-nz)/.14,0,1)*np.clip(fbm(X/60,Y/60,3,6)*2.4-.8,0,1);rock=np.array([.30,.31,.35])
col=col*(1-.38*steep[...,None])+rock*.38*steep[...,None]
# 空氣：遠的偏淡藍
air=(1-np.exp(-np.maximum(Rr-500,0)/9500))[...,None];col=col*(1-air)+np.array([.66,.77,.90])*air
el=np.arctan2(Z-EYE,Rr)/D;py=((E1-el)/(E1-E0)*(H*SS)).astype(int)
img=np.zeros((H*SS,nc,3),np.float32);al=np.zeros((H*SS,nc),np.float32)
top=np.full(nc,H*SS,int)
# 近的先畫：每一欄從近到遠，只畫比目前最高點還高的部分；兩列之間再細分 8 份（山脊才不會有鋸齒）
pf=(E1-el)/(E1-E0)*(H*SS);SUB=3
for k in range(len(r)-1):
    if not (np.minimum(pf[k],pf[k+1])<top).any():continue
    for j in range(1,SUB+1):
        f=j/SUB;yy=(pf[k]*(1-f)+pf[k+1]*f).astype(int)
        for c in np.nonzero(yy<top)[0]:
            a=max(0,yy[c]);img[a:top[c],c]=col[k,c]*(1-f)+col[k+1,c]*f;al[a:top[c],c]=1;top[c]=a
# 樹（オオシラビソ）：一棵一棵點上去，低的地方密、溝裡和山頂沒有；被前面的山擋住的不畫
mn=np.minimum.accumulate(py,axis=0);cz=np.array([.10,.17,.17]);n=60000
kk=(rs.rand(n)**.8*(len(r)-2)).astype(int);cc=rs.randint(0,nc,n);zz=Z[kk,cc];dn=np.clip((1300-zz)/330,0,1)**1.2*np.clip(fbm(X[kk,cc]/380,Y[kk,cc]/380,3,7)*3.0-1.05,0,1)
ok=(rs.rand(n)<dn)&(py[kk,cc]<=mn[kk,cc]+2);kk,cc=kk[ok],cc[ok];o=np.argsort(-kk);kk,cc=kk[o],cc[o]
ppm=(H*SS)/((E1-E0)*D)
for k,c in zip(kk,cc):
    hh=(6.5+4*rs.rand())/r[k]*ppm;wd=hh*.21;yb=py[k,c]+1;a=1-np.exp(-max(r[k]-500,0)/9500);tc=(cz*(.75+.5*rs.rand()))*(1-a)+np.array([.60,.72,.88])*a
    for y in range(int(yb-hh),int(yb)+1):
        if 0<=y<H*SS:
            q=wd*(y-(yb-hh))/hh+.45;x0=max(0,int(round(c-q)));x1=min(nc,int(round(c+q))+1);img[y,x0:x1]=img[y,x0:x1]*.12+tc*.88;al[y,x0:x1]=1
print('樹',len(kk))
im=np.concatenate([np.clip(img,0,1),al[...,None]],-1)
# 兩端、底部淡出，接到遊戲原本的遠山與雪原
xx=np.linspace(-1,1,nc);fx=np.clip((1-np.abs(xx))/.10,0,1);fx=fx*fx*(3-2*fx);elr=E1-(np.arange(H*SS)+.5)/(H*SS)*(E1-E0);fy=np.clip((elr+2.6)/2.2,0,1);im[...,3]*=fx[None]*fy[:,None]
rgb=im[...,:3]*255;out=np.concatenate([rgb,im[...,3:]*255],-1)
# 縮小（先乘 alpha）
a=out[...,3:]/255;pm=out[...,:3]*a;q=lambda t:t.reshape(H,SS,W,SS,-1).mean((1,3));pa=q(a);pc=q(pm)/np.maximum(pa,1e-3)
# 透明的地方填最上面那一格的顏色（mipmap 不會滲黑）
for c in range(W):
    ys=np.nonzero(pa[:,c,0]>.4*max(pa[:,c,0].max(),.02))[0];t=ys[0] if len(ys) else H-1;pc[:t,c]=pc[t,c]
res=np.concatenate([pc,pa*255],-1).clip(0,255).astype(np.uint8)
d=os.path.dirname(os.path.abspath(__file__));I=Image.fromarray(res,'RGBA');I.save(d+'/mtn.webp',quality=72,alpha_quality=70,method=6);print('mtn.webp',os.path.getsize(d+'/mtn.webp'))
bg=Image.new('RGBA',(W,H),(140,178,222,255));bg.alpha_composite(I);bg.convert('RGB').save('/tmp/mtn_prev.png')
