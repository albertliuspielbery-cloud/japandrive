# 阿蘇的遠景圖：從外輪山往南看，破火山口盆地（水田、村子）＋五岳輪廓＋兩側一座一座往後退的外輪山岬角。
# 自己寫的高度場算一次 → pano.webp（1024×1024：上半＝左半邊、下半＝右半邊），inject.py 轉 base64 放進 index.html
# 不是照片、沒有描照片。山的左右順序照 https://tabi-mag.jp/ku0083（根子岳＝頭、高岳＝胸、中岳冒煙、烏帽子岳與杵島岳＝腳）；高度為了手機看得清楚放大過。
# 用法：python3 pano.py [預覽倍率]
import numpy as np,os,sys
from PIL import Image,ImageFilter
D=np.pi/180;SS=2
NC,NR=2040,512                      # 總欄數（兩半各 1024，中間重疊 8 欄）、列數
def az_of(u):                       # u 0～1（左→右）→ 方位（度，左為正）：中間 ±22° 用 55% 的欄（全寬 ±80°），比較細
    c=2*u-1;s=np.sign(c);c=np.abs(c);return -s*np.where(c<.55,c/.55*22,22+(c-.55)/.45*58)
def el_of(v):                       # v 0～1（下→上）→ 仰角（度）：−4°～+10° 用 62% 的列
    return np.where(v<.38,-21+v/.38*17,-4+(v-.38)/.62*14)
def v_of(e):return np.where(e<-4,(e+21)/17*.38,.38+(e+4)/14*.62)
rs=np.random.RandomState(1919);G=rs.rand(8,256,256).astype(np.float32)
def vn(x,y,k):
    i=np.floor(x).astype(np.int64);j=np.floor(y).astype(np.int64);fx=(x-i).astype(np.float32);fy=(y-j).astype(np.float32);u=fx*fx*(3-2*fx);v=fy*fy*(3-2*fy);g=G[k%8]
    a=g[i&255,j&255];b=g[(i+1)&255,j&255];c=g[i&255,(j+1)&255];d=g[(i+1)&255,(j+1)&255];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
def fbm(x,y,o,s=0):
    t=0;a=.5;n=0
    for k in range(o):t=t+a*vn(x+k*17.3,y-k*9.1,s+k);n+=a;a*=.5;x=x*2.03;y=y*2.03
    return t/n
def rid(x,y,o,s=0):
    t=0;a=.5;n=0;w=1
    for k in range(o):
        q=vn(x+k*5.1,y+k*9.7,s+k)*2-1;v=1.1-np.sqrt(q*q+(.08+.07*k)**2);v=v*v*w;w=np.clip(v*1.7,0,1);t=t+a*v;n+=a;a*=.5;x=x*2.1;y=y*2.1
    return t/n
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
EYE=936.;FL=492.;RIM=905.
P=lambda a,r:(np.sin(a*D)*r,np.cos(a*D)*r)
# 外輪山的岬角：從根部往盆地伸出去的長條（起點、終點、半寬、強度）
HL=[(P(52,3300),P(33,3900),620,.62),(P(56,5200),P(31,5600),800,.60),(P(52,8200),P(26,8300),900,.42),(P(-52,3000),P(-34,3600),560,.62),(P(-58,4600),P(-33,5200),800,.62),(P(-54,7600),P(-25,7900),900,.42)]
def cone(d,R,p):t=np.clip(1-d/R,0,1);return np.power(t,p)
def seg(x,y,a,b):
    vx,vy=b[0]-a[0],b[1]-a[1];t=np.clip(((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy),0,1);return np.sqrt((x-a[0]-t*vx)**2+(y-a[1]-t*vy)**2),t
def smax(a,b,k=90.):return .5*(a+b+np.sqrt((a-b)**2+k*k))-k*.18
def hgt(x,y):
    wx=x+260*(fbm(x/1300,y/1300,2,6)-.5);wy=y+260*(fbm(x/1300+7,y/1300,2,6)-.5)
    q=1-((x/9800)**2+((y-11600)/11900)**2)
    for A0,B0,w0,am in HL:
        d,t=seg(wx,wy,A0,B0);q=q-am*np.exp(-(d/(w0*(1.25-.55*t)))**2)
    q=q+.10*(fbm(x/1500,y/1500,2,1)-.5)*2+.20*(rid(x/560,y/560,4,1)-.45)*np.clip(1.6-q*2.2,0,1)
    w=np.clip((q+.04)/.25,0,1);w=.35*w+.65*ss(0,.85,w)                                     # 0＝外輪山上、1＝盆地
    gul=rid(x/520+.3*(fbm(x/300,y/300,2,2)),y/520,4,3);mid=np.clip(w*(1-w)*4,0,1)
    top=RIM+70*(fbm(x/1500+3,y/1500,3,2)-.45)+26*(fbm(x/330,y/330,3,4)-.5)
    h=FL+(top-FL)*np.power(1-w,1.25)-120*(1-gul)*mid+5*fbm(x/600,y/600,2,4)
    cx,cy=P(1.0,10700);dx,dy=x-cx,y-cy;dd=np.sqrt((dx/5600)**2+(dy/3300)**2);m=430*np.power(np.clip(1-dd,0,1),1.35)     # 五岳的裙擺
    r2=rid(x/900+.35*fbm(x/400,y/400,2,1),y/900,5,5);r3=rid(x/330,y/330,4,2);f2=fbm(x/260,y/260,4,6)
    def put(a,r,H0,R0,p,ex=1.,gu=.26):
        cx,cy=P(a,r);dx,dy=(x-cx)/ex,y-cy;d=np.sqrt(dx*dx+dy*dy);an=np.arctan2(dy,dx)+.5*(fbm(x/700,y/700,2,4)-.5);wob=1+.30*(fbm(np.cos(an)*1.7+a,np.sin(an)*1.7-a,2,3)-.5)*2
        g=rid(np.cos(an)*2.6+a*.7+x/2600,np.sin(an)*2.6+d/900,3,4);c=cone(d,R0*wob,p);return H0*c*(1-gu*(1-g)*ss(120,800,d)*(1-np.clip(d/R0,0,1)**2)),d
    # 根子岳：一排高低不一的岩峰，山腳寬
    neko=put(13.6,10400,820,2600,1.25,1.25)[0]
    for a0,h0,R0 in[(15.7,960,620),(14.7,1120,560),(13.9,1255,600),(13.0,1130,520),(12.2,1010,620),(11.2,850,650)]:neko=smax(neko,put(a0,10350,h0,R0*2.3,1.35,1.,.35)[0],40.)
    neko=neko+np.clip(neko/1200-.45,0,.5)*420*(r3-.40)
    taka=put(4.6,10900,1330,3500,1.28,1.25)[0];taka=smax(taka,put(7.2,10800,1090,2300,1.2,1.2)[0],160.);taka=smax(taka,put(2.2,10800,1160,2300,1.2,1.15)[0],160.)
    taka=np.minimum(taka,1330+.30*np.maximum(taka-1330,0))
    naka=put(-1.8,10500,1240,2700,1.15,1.2)[0];naka=np.minimum(naka,1010+.12*np.maximum(naka-1010,0));fx,fy=P(-2.1,10300);naka=naka-170*np.exp(-(((x-fx)/360)**2+((y-fy)/380)**2))
    ebo=put(-9.0,10800,1090,2300,1.30,1.05)[0];ebo=np.minimum(ebo,985+.35*np.maximum(ebo-985,0))
    kis=put(-14.0,9900,980,2100,1.12,1.1,.16)[0];kis=np.minimum(kis,820+.20*np.maximum(kis-820,0))
    for q2 in(neko,taka,naka,ebo,kis):m=smax(m,q2,120.)
    m=np.maximum(m-30,0);am=np.clip(m/300,0,1);m=m+am*(190*(r2-.45)+70*(r3-.45)+46*(f2-.5))
    ins=ss(.26,.46,q);m=np.maximum(m,0)*ins*1.24
    return (h+m).astype(np.float32),w.astype(np.float32),m.astype(np.float32)
u=(np.arange(NC*SS)+.5)/(NC*SS);az=az_of(u)*D
r=np.concatenate([np.geomspace(700,8000,1500),np.linspace(8000,13500,900)[1:],np.geomspace(13500,26000,260)[1:]])
def block(azb):
    A,R=np.meshgrid(azb.astype(np.float32),r.astype(np.float32));X=np.sin(A)*R;Y=np.cos(A)*R
    Z=np.empty(A.shape,np.float32);W=np.empty_like(Z);M=np.empty_like(Z)
    for a in range(0,len(r),200):Z[a:a+200],W[a:a+200],M[a:a+200]=hgt(X[a:a+200],Y[a:a+200])
    dr=np.gradient(r)[:,None].astype(np.float32);da=np.gradient(azb)[None].astype(np.float32);Zr=np.gradient(Z,axis=0)/dr;Za=np.gradient(Z,axis=1)/da/R
    sA,cA=np.sin(A),np.cos(A);hx=Zr*sA+Za*cA;hy=Zr*cA-Za*sA;ln=np.sqrt(hx*hx+hy*hy+1);nx,ny,nz=-hx/ln,-hy/ln,1/ln
    sa,se=108*D,37*D;S=(np.sin(sa)*np.cos(se),np.cos(sa)*np.cos(se),np.sin(se));nd=np.clip(nx*S[0]+ny*S[1]+nz*S[2],0,1)     # 早上的太陽：左後方
    c=lambda *v:np.array(v,np.float32)
    # 顏色（畫面色）
    n1=fbm(X/500,Y/500,3,1)[...,None];n2=fbm(X/130,Y/130,3,2)[...,None];n3=fbm(X/1600+4,Y/1600,2,3)[...,None]
    gr=c(.42,.60,.24)*(1-n1)+c(.60,.71,.33)*n1;fo=c(.13,.27,.15)*(1-n2)+c(.20,.36,.18)*n2;rk=c(.45,.40,.34)*(1-n2)+c(.63,.56,.46)*n2
    # 盆地：一塊一塊的水田、村子、樹林
    zx=X+420*(fbm(X/800,Y/800,2,2)-.5);zy=Y+420*(fbm(X/800+5,Y/800,2,2)-.5);zn=G[2][np.floor(zx/760).astype(np.int64)&255,np.floor(zy/980).astype(np.int64)&255];th=.25+1.1*zn;xr=zx*np.cos(th)+zy*np.sin(th);yr=-zx*np.sin(th)+zy*np.cos(th);PX,PY=88.,36.;cx,cy=np.floor(xr/PX),np.floor(yr/PY)
    hs=lambda a,b,k:G[k][(a.astype(np.int64)*7+b.astype(np.int64)*3)&255,(b.astype(np.int64)*11-a.astype(np.int64))&255]
    h1,h2=hs(cx,cy,1)[...,None],hs(cx,cy,2)[...,None];pad=np.where(h1<.42,c(.50,.68,.33),np.where(h1<.68,c(.40,.60,.27),np.where(h1<.86,c(.64,.74,.72),c(.70,.70,.44))))*(.92+.14*h2)
    ed=np.minimum(np.minimum(xr/PX-cx,cx+1-xr/PX)*PX,np.minimum(yr/PY-cy,cy+1-yr/PY)*PY)[...,None];pad=pad*(1-.20*(1-np.clip(ed/5,0,1))*np.clip(3600/R[...,None],0,1));pad=pad*.62+c(.50,.66,.36)*.38
    wd=ss(.57,.63,fbm(X/520+9,Y/420,4,5))[...,None];tw=(ss(.62,.72,fbm(X/800+2,Y/600+5,3,6))*(M<25)*ss(2600,3600,R))[...,None]
    vs=G[4][(X/19).astype(np.int64)&255,(Y/30).astype(np.int64)&255][...,None];town=np.where(vs<.34,c(.80,.80,.78),np.where(vs<.5,c(.42,.46,.54),np.where(vs<.62,c(.62,.44,.38),c(.42,.57,.30))))
    fl=pad*(1-wd)+fo*wd;fl=fl*(1-.85*tw)+town*.85*tw
    st=1-nz[...,None];on=ss(.02,.22,1-W)[...,None]                       # on：外輪山上
    wallf=np.clip(ss(.10,.26,st)*(1.15-.6*n1)*(.75+.5*fbm(X/70,Y/70,3,4)[...,None]),0,1)                            # 陡的崖壁：樹林
    rim=gr*(1-wallf)+fo*wallf
    mt=np.clip(M/140,0,1)[...,None];hh=M[...,None]/1.24
    n4=fbm(X/70,Y/70,3,4)[...,None];tq=ss(.44,.56,n2*.45+n1*.30+n4*.25);low=fo*tq+gr*(1-tq);high=np.clip((hh-600+260*(n1-.5))/360,0,1)
    mc=low*(1-ss(220,520,hh+240*(n1-.5)))+gr*ss(220,520,hh+240*(n1-.5));bare=np.clip(high*.95+ss(.22,.40,st)*np.clip((hh-460)/300,0,1)*.75,0,1)*(.65+.5*n2)
    neka=np.exp(-((X-P(14.2,10300)[0])/1900)**2)[...,None]     # 根子岳樹多、岩壁深
    mc=mc*(1-bare)+(rk*(1-.45*neka)+fo*.30*neka)*bare
    col=fl*(1-on)+rim*on;col=col*(1-mt)+mc*mt
    # 光：陽光＋天光；雲影
    cl=ss(.46,.74,fbm(X/2300+1.7,Y/3400+8.2,4,7))[...,None]*.22;lit=nd[...,None]*(1-cl)
    amb=c(.50,.60,.76);sunc=c(1.02,.96,.84);col=col**1.9*(amb*(.40+.24*nz[...,None])+sunc*1.42*lit);col=np.clip(col,0,4)
    air=(1-np.exp(-np.maximum(R-900,0)/14000))[...,None]*(1-.18*np.clip((Z[...,None]-900)/1100,0,1));hz=c(.62,.755,.905)**2.0;col=col*(1-air)+hz*air
    col=np.clip(col,0,1)**(1/2.0)

    return col.astype(np.float32),Z
# 畫：每一欄近到遠
H=NR*SS;N=NC*SS
img=np.zeros((H,N,3),np.float32);al=np.zeros((H,N),np.float32);top=np.full(N,H,int);BW=255;mxe=-99
for b0 in range(0,N,BW):
    lo,hi=max(0,b0-1),min(N,b0+BW+1);col,Z=block(az[lo:hi]);o=b0-lo;n=min(BW,N-b0);col=col[:,o:o+n];Z=Z[:,o:o+n]
    el=np.arctan2(Z-EYE,r[:,None])/D;mxe=max(mxe,float(el.max()));pf=(1-v_of(el))*H;tp=np.full(n,H,int)
    for k in range(len(r)-1):
        if not(np.minimum(pf[k],pf[k+1])<tp).any():continue
        for j in(1,2):
            f=j/2;yy=np.floor(pf[k]*(1-f)+pf[k+1]*f).astype(int)
            for i in np.nonzero(yy<tp)[0]:
                a=max(0,yy[i])
                if a<tp[i]:img[a:tp[i],b0+i]=col[k,i]*(1-f)+col[k+1,i]*f;al[a:tp[i],b0+i]=1;tp[i]=a
    top[b0:b0+n]=tp
print('稜線最高',mxe)
# 中岳的噴氣（淡淡一縷，往左飄）
pu=np.zeros((H,N),np.float32);yy,xx=np.mgrid[0:H,0:N];azc=lambda a:np.interp(-a,-az_of(u),np.arange(N))
q0=1-v_of(np.arctan2(1500-EYE+250,10400)/D)
kr=np.argmin(np.abs(az/D+1.9));base=top[kr]
for i in range(46):
    t=i/45;a=-1.9+t*t*5.2+.35*np.sin(i*1.7)*t;px=azc(a);py=base+6-t**.8*92*SS/2*1.0-6*np.sin(i*2.3)*t;rad=(5+34*t)*SS*.62;g=np.exp(-(((xx[::1]-px)/(rad*1.35))**2+((yy-py)/rad)**2));pu=np.maximum(pu,g*(.80*(1-t)**.8+.05)*(.75+.25*np.sin(i*3.1)))
pu*=.7+.6*(fbm(xx/70.,yy/46.,3,2)-.3);pu=np.clip(pu,0,.8)[...,None]
pc=np.array([.95,.97,1.]);na=pu+al[...,None]*(1-pu);img=np.where(na>1e-4,(pc*pu+img*al[...,None]*(1-pu))/np.maximum(na,1e-4),0);al=na[...,0]
# 左右兩端淡出（接遊戲原本的遠山）
xx=np.abs(np.linspace(-1,1,N));fx=np.clip((1-xx)/.07,0,1);fx=fx*fx*(3-2*fx);al=al*fx[None]
pm=img*al[...,None];q=lambda t:t.reshape(NR,SS,NC,SS,-1).mean((1,3));pa=q(al[...,None]);pc=q(pm)/np.maximum(pa,1e-3)
for i in range(NC):                                       # 透明處填稜線的顏色（取樣不滲黑）
    ys=np.nonzero(pa[:,i,0]>.9*max(pa[:,i,0].max(),.02))[0];t=ys[0] if len(ys) else NR-1;m0=pa[:t,i,0]<.03;pc[:t,i][m0]=pc[t,i]
full=np.concatenate([pc*255,pa*255],-1).clip(0,255).astype(np.uint8)
at=np.concatenate([full[:,:1024],full[:,1016:]],0);d=os.path.dirname(os.path.abspath(__file__))
I=Image.fromarray(at,'RGBA');I.save(d+'/pano.webp',quality=78,alpha_quality=80,method=6);print('pano.webp',os.path.getsize(d+'/pano.webp'),at.shape)
os.makedirs(d+'/tmp',exist_ok=True);bg=Image.new('RGBA',(NC,NR),(150,190,232,255));bg.alpha_composite(Image.fromarray(full,'RGBA'));bg.convert('RGB').save(d+'/tmp/pano_prev.png')
