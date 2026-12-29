# [1.9-ANI] 動物模型產生器：把「骨架＋肌肉零件」融成一張平滑的皮，再減面成近、中、遠三級
# 只在做模型時跑（結果存成 tools/ani19/mesh.json，塞進 index.html）；座標 +z 往前、+y 往上、公尺
import numpy as np, ctypes, os, math
from skimage import measure
HERE=os.path.dirname(os.path.abspath(__file__));TMP=os.environ.get('ANITMP','/home/claude/anitmp')
L=ctypes.CDLL(os.path.join(TMP,'core.so'));DP=ctypes.POINTER(ctypes.c_double);IP=ctypes.POINTER(ctypes.c_int);FP=ctypes.POINTER(ctypes.c_float)
class Prim(ctypes.Structure):
    _fields_=[(n,ctypes.c_int) for n in('type','op','mir','n')]+[('k',ctypes.c_double),('pad',ctypes.c_double),('a',ctypes.c_double*3),('b',ctypes.c_double*3)]+[(n,ctypes.c_double) for n in('ra','rb','sx','sz')]+[('rot',ctypes.c_double*9)]+[(n,ctypes.c_double) for n in('ox','oy','oz','ca','sa')]+[('st',(ctypes.c_double*7)*24)]
assert L.prim_size()==ctypes.sizeof(Prim)
d2=lambda a:a.ctypes.data_as(DP)
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lerp(a,b,t):return a+(b-a)*t
def rotm(p,y=0,r=0):  # 先繞 x（俯仰）、再繞 y、再繞 z
    cx,sx,cy,sy,cz,sz=math.cos(p),math.sin(p),math.cos(y),math.sin(y),math.cos(r),math.sin(r)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
class Model:
    def __init__(s,name):s.name=name;s.p=[];s.w=[];s.tag=[];s.J={};s.par={};s.order=[];s.extra=[];s.disp=None;s.floor=True;s.dn=1.;s._k=1.
    # 關節：名字、上一節、位置（左右成對的用 L／R，R 自動鏡射）
    def joint(s,n,par,x,y,z):
        s.J[n]=np.array([x,y,z],float);s.par[n]=par;s.order.append(n)
    def joints(s,n,par,x,y,z):
        s.joint(n+'L',par if par in s.J else par+'L',x,y,z);s.joint(n+'R',par if par in s.J else par+'R',-x,y,z)
    def _add(s,q,bone,tag):s.p.append(q);s.w.append(bone);s.tag.append(tag)
    def rc(s,a,b,ra,rb,bone,sx=1,k=.05,mir=1,op=0,tag='',pad=0):
        q=Prim();q.type=0;q.op=op;q.mir=mir;q.k=k;q.pad=pad;q.a[:]=a;q.b[:]=b;q.ra=ra;q.rb=rb;q.sx=sx;s._add(q,bone,tag)
    def el(s,c,r,bone,p=0,y=0,z=0,k=.05,mir=1,op=0,tag=''):
        q=Prim();q.type=1;q.op=op;q.mir=mir;q.k=k;q.a[:]=c;q.b[:]=r;q.rot[:]=rotm(p,y,z).T.flatten();s._add(q,bone,tag)
    def lo(s,o,ang,st,bone,k=.05,mir=0,op=0,tag=''):
        q=Prim();q.type=2;q.op=op;q.mir=mir;q.k=k;q.ox,q.oy,q.oz=o;q.ca=math.cos(ang);q.sa=math.sin(ang);q.n=len(st)
        for i,r in enumerate(st):
            for j,v in enumerate(r):q.st[i][j]=v
        s._add(q,bone,tag)
    def arr(s):return (Prim*len(s.p))(*s.p)
    def sdf(s,P,each=False):
        P=np.ascontiguousarray(P,float);m=len(P);d=np.zeros(m);e=np.zeros((m,len(s.p))) if each else None
        L.sdf_pts(s.arr(),len(s.p),d2(P),m,d2(d),d2(e) if each else None)
        if s.disp is not None and s._k>0:d=d-s.disp(P)*s._k
        return (d,e) if each else d
    def normal(s,P,h=.003):
        s._k=s.dn;g=np.stack([s.sdf(P+h*e)-s.sdf(P-h*e) for e in np.eye(3)],1);s._k=1.;return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-12)
    def mesh(s,v,lo,hi):
        lo=np.array(lo,float);n=np.ceil((np.array(hi)-lo)/v).astype(int)+1;G=np.zeros(n,np.float32)
        L.sdf_grid(s.arr(),len(s.p),d2(lo),ctypes.c_double(v),*map(int,n),G.ctypes.data_as(FP))
        if s.disp is not None:
            m=np.abs(G)<v*3+.05;I=np.argwhere(m);G[m]-=s.disp(lo+I*v).astype(np.float32)
        if s.floor:
            y=lo[1]+np.arange(n[1])*v;G=np.maximum(G,(-y)[None,:,None].astype(np.float32))
        V,F,_,_=measure.marching_cubes(G,0,spacing=(v,)*3);V=V+lo;F=F[:,::-1].astype(np.int32)
        # 只留最大的一塊（丟掉零星碎片）
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
        c=cc(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(len(V),)*2),False)[1]
        big=np.bincount(c).argmax();keep=c==big;s.frag=(~keep).sum();m=np.cumsum(keep)-1;F=m[F[keep[F[:,0]]]].astype(np.int32);V=V[keep]
        for _ in range(2):   # 貼回真正的表面
            N=s.normal(V);V=V-np.clip(s.sdf(V),-v,v)[:,None]*N*(V[:,1]>.004)[:,None]
        V[:,1]=np.maximum(V[:,1],0);return V,F
    # 骨頭權重：離哪個零件近就跟哪根骨頭，交界漸變
    def weights(s,P,soft=.022):
        _,E=s.sdf(P,True);ok=[i for i in range(len(s.p)) if s.p[i].op==0 and s.w[i]];E=E[:,ok];m=E.min(1,keepdims=True);Wp=np.exp(-(E-m)/soft);B={n:i for i,n in enumerate(s.order)};W=np.zeros((len(P),len(s.order)))
        for c,i in enumerate(ok):
            b=s.w[i];q=s.p[i]
            if isinstance(b,str):
                if b in B:W[:,B[b]]+=Wp[:,c]
                else:
                    R=P[:,0]<0;W[~R,B[b+'L']]+=Wp[~R,c];W[R,B[b+'R']]+=Wp[R,c]
            else:  # 一條軸上分給幾根骨頭：[(t,骨頭),…]
                t=(P[:,2]-q.oz)*q.ca+(P[:,1]-q.oy)*q.sa if q.type==2 else P[:,2];T=[x[0] for x in b]
                for j,(tj,bn) in enumerate(b):
                    y=[0]*len(b);y[j]=1;W[:,B[bn]]+=Wp[:,c]*np.interp(t,T,y)
        return W/np.maximum(W.sum(1,keepdims=True),1e-9)
    def ao(s,P,N,sc):
        o=np.zeros(len(P))
        for i,h in enumerate([.03,.07,.14,.26]):o+=np.clip(h*sc-s.sdf(P+N*h*sc),0,None)/(h*sc)*.62**i
        g=np.clip((P[:,1]+.02*sc)/(.4*sc),0,1);return np.clip(1-.42*o,.18,1)*(.8+.2*g)
def decimate(V,F,W,C,targets,colw=.02):
    nv=len(V);V=np.ascontiguousarray(V,float);F=np.ascontiguousarray(F,np.int32).copy();W=np.ascontiguousarray(np.r_[np.ones(nv)*W,np.ones(nv)*colw],float);C=np.ascontiguousarray(C,float);t=np.array(targets,np.int32);out=np.zeros((int(sum(targets))+len(F),3),np.int32);n=np.zeros(len(t),np.int32)
    L.decimate(d2(V),nv,F.ctypes.data_as(IP),len(F),d2(W),d2(C),t.ctypes.data_as(IP),len(t),out.ctypes.data_as(IP),n.ctypes.data_as(IP));r=[];p=0
    for c in n:r.append(out[p:p+c].copy());p+=c
    return r
# 雜訊
_R=np.random.RandomState(7);_G=_R.rand(64,64,64)
def noise(P):
    P=np.asarray(P,float);i=np.floor(P).astype(int);f=P-i;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+_G[(i[:,0]+a)&63,(i[:,1]+b)&63,(i[:,2]+c)&63]*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return r
def fbm(P,o=3):return sum(noise(np.asarray(P)*2**i+i*7.3)*.5**i for i in range(o))/sum(.5**i for i in range(o))
lin=lambda h:np.array([((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(h.strip('#'))])
def srgb(c):c=np.clip(c,0,1);return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
# 預覽：cam＝(方位角°, 仰角°, 距離, 看的點, 視角°)
def render(V,F,N,C,cam,W=900,H=700,ss=2,sun=(.45,.75,.5),ao=None,gloss=None,bg=(.62,.68,.74),pat=None,rest=None):
    az,el,dist,tg,fov=cam;az,el=math.radians(az),math.radians(el);tg=np.array(tg,float);W*=ss;H*=ss
    fw=-np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)]);eye=tg-fw*dist;rt=np.cross(fw,[0,1,0]);rt/=np.linalg.norm(rt);up=np.cross(rt,fw);Q=V-eye;z=Q@fw;f=H/2/math.tan(math.radians(fov)/2)
    S=np.stack([W/2+Q@rt*f/z,H/2-Q@up*f/z,np.where(z>.01,1/np.maximum(z,.01),-1)],1);zb=np.zeros((H,W),np.float32);idb=np.full((H,W),-1,np.int32);ba=np.zeros((H,W,2),np.float32);F=np.ascontiguousarray(F,np.int32)
    L.raster(d2(np.ascontiguousarray(S)),F.ctypes.data_as(IP),len(F),W,H,zb.ctypes.data_as(FP),idb.ctypes.data_as(IP),ba.ctypes.data_as(FP))
    img=np.zeros((H,W,3));yy=np.linspace(1,0,H)[:,None,None];img[:]=np.array(bg)*(.75+.25*yy);m=idb>=0;f3=F[idb[m]//2];b=np.c_[ba[m],1-ba[m].sum(1)]
    ip=lambda A:(A[f3]*b[:,:,None]).sum(1);n=ip(N);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);p=ip(V);vd=eye-p;vd/=np.linalg.norm(vd,axis=1,keepdims=True);n=np.where((n*vd).sum(1,keepdims=True)<-.2,-n,n);c=ip(C);a=ip(ao[:,None])[:,0] if ao is not None else 1.
    if pat is not None:c=pat(ip(rest if rest is not None else V),n,c)
    s=np.array(sun,float);s/=np.linalg.norm(s);dl=np.clip(n@s,0,1);hv=s+vd;hv/=np.linalg.norm(hv,axis=1,keepdims=True);g=ip(gloss[:,None])[:,0] if gloss is not None else 0.
    hemi=.5+.5*n[:,1];amb=np.array([.40,.47,.56])*hemi[:,None]+np.array([.20,.19,.12])*(1-hemi)[:,None];rim=(1-np.clip((n*vd).sum(1),0,1))**3
    L1=c*(amb*np.reshape(a,(-1,1))*1.05+np.array([1.25,1.17,1.02])*dl[:,None]*(.45+.55*np.reshape(a,(-1,1))))
    sp=np.clip((n*hv).sum(1),0,1);L1+=(.05*sp**12*(dl>0))[:,None]+(np.reshape(g,-1)*.6*sp**90)[:,None]+c*rim[:,None]*.25
    img[m]=srgb(L1);img=img.reshape(H//ss,ss,W//ss,ss,3).mean((1,3));return (np.clip(img,0,1)*255).astype(np.uint8)
def sheet(ims,cols):
    from PIL import Image
    rows=[np.concatenate(ims[i:i+cols],1) for i in range(0,len(ims),cols)];return Image.fromarray(np.concatenate(rows,0))
# ---------- 另外做的小零件：耳朵、眼睛、尾巴、角（跟身體一起減面） ----------
class Part:
    def __init__(s):s.V=[];s.F=[];s.C=[];s.B=[];s.G=[];s.I=[];s.n=0;s.M=[]
    def add(s,V,F,C,B,gl=0.,imp=1.,mat=(0,0)):   # B：每個頂點 {骨頭:權重}
        s.V.append(np.asarray(V,float));s.F.append(np.asarray(F,int)+s.n);n=len(V);s.C.append(np.broadcast_to(C,(n,3)));s.B+=B;s.G.append(np.ones(n)*gl);s.I.append(np.ones(n)*imp);s.M.append(np.broadcast_to(mat,(n,2)));s.n+=n
    # 管子：pts 中心線、r 半徑（或 (橫,直)）、cols 顏色、bones 每一圈的權重
    def tube(s,pts,r,cols,bones,seg=8,gl=0.,imp=1.,mat=(0,0),ref=(1,0,0)):
        P=np.array(pts,float);n=len(P);V=[];C=[];B=[];R=[x if np.ndim(x) else(x,x) for x in r]
        for i in range(n):
            t=P[min(n-1,i+1)]-P[max(0,i-1)];t/=np.linalg.norm(t);X=np.array(ref,float);X-=t*(X@t);X/=np.linalg.norm(X);Y=np.cross(t,X)
            for k in range(seg):
                a=2*math.pi*k/seg;V.append(P[i]+X*math.cos(a)*R[i][0]+Y*math.sin(a)*R[i][1]);C.append(cols[i] if np.ndim(cols[0]) else cols);B.append(bones[i] if isinstance(bones,list) else bones)
        F=[]
        for i in range(n-1):
            for k in range(seg):
                a,b,c,d=i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+k,(i+1)*seg+(k+1)%seg;F+=[[a,b,c],[b,d,c]]
        for i,fl in((0,1),(n-1,0)):
            V.append(P[i]);C.append(C[i*seg]);B.append(B[i*seg]);j=len(V)-1
            for k in range(seg):a,b=i*seg+k,i*seg+(k+1)%seg;F.append([j,b,a] if fl else [j,a,b])
        s.add(V,F,np.array(C),B,gl,imp,mat)
    # 耳朵：葉子形、往前凹；base 耳根、d 朝向、up 凹面朝向
    def ear(s,base,d,up,l,w,cup,co,ci,bone,nu=6,nt=8,th=.007,pw=.80,tipw=0.,imp=3.,edge=None,root=.45,tri=0):
        d=np.array(d,float);d/=np.linalg.norm(d);up=np.array(up,float);up-=d*(up@d);up/=np.linalg.norm(up);sd=np.cross(d,up);V=[];C=[];F=[]
        def pt(u,t,o):
            ww=w*(1-t)**.72*(1+.35*t)+.0008 if tri else w*max(root*(1-t)**1.5,(1-abs(2*t**pw-1)**2.6)**.62*(1-tipw*t));h=-cup*(1-u*u)*(1-t)**.5*1.2+cup*.35*t;return np.array(base)+d*l*t+sd*u*ww+up*(h+cup*.6*abs(u)**2-o)
        for o in(0,1):
            for j in range(nt+1):
                for i in range(nu+1):
                    u,t=i/nu*2-1,j/nt;e=(1-abs(u))*4;V.append(pt(u,t,o*th*min(1,e)*(1-.6*t)));c=ci if o==0 else co
                    if o==0:c=lerp(np.array(co),np.array(ci),smooth(1.0,.62,abs(u))*smooth(1,.78,t))
                    if edge is not None and (abs(u)>.8 or t>.85):c=np.array(edge)
                    C.append(c)
        m=(nt+1)*(nu+1);g=lambda i,j,o:o*m+j*(nu+1)+i
        for j in range(nt):
            for i in range(nu):
                a,b,c,e=g(i,j,0),g(i+1,j,0),g(i,j+1,0),g(i+1,j+1,0);F+=[[a,b,c],[b,e,c]];a,b,c,e=a+m,b+m,c+m,e+m;F+=[[a,c,b],[b,c,e]]
        for j in range(nt):
            for i,q in((0,0),(nu,1)):
                a,b,c,e=g(i,j,0),g(i,j+1,0),g(i,j,1),g(i,j+1,1);F+=[[a,b,c],[b,e,c]] if q==0 else [[a,c,b],[b,c,e]]
        for i in range(nu):a,b,c,e=g(i,nt,0),g(i+1,nt,0),g(i,nt,1),g(i+1,nt,1);F+=[[a,b,c],[b,e,c]]
        V=np.array(V);n=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])
        if n@up<0:F=[[a,c,b] for a,b,c in F]
        s.add(V,F,np.array(C),[{bone:1.}]*len(V),0.,imp)
    def ball(s,c,r,col,bone,seg=10,rings=6,gl=1.,imp=4.,rot=None,cf=None,mat=(0,0)):
        V=[];F=[];r=np.array(r if np.ndim(r) else(r,)*3,float);Rm=np.eye(3) if rot is None else rot
        U=[[0,1,0]]+[[math.sin(math.pi*j/rings)*math.cos(2*math.pi*k/seg),math.cos(math.pi*j/rings),math.sin(math.pi*j/rings)*math.sin(2*math.pi*k/seg)] for j in range(1,rings) for k in range(seg)]+[[0,-1,0]];U=np.array(U);V=np.array(c)+(U*r)@Rm.T
        for k in range(seg):F.append([0,1+(k+1)%seg,1+k]);e=len(U)-1;b=1+(rings-2)*seg;F.append([e,b+k,b+(k+1)%seg])
        for j in range(rings-2):
            for k in range(seg):a,b=1+j*seg+k,1+j*seg+(k+1)%seg;F+=[[a,b,a+seg],[b,b+seg,a+seg]]
        s.add(V,F,np.array([cf(u) for u in U]) if cf else col,[{bone:1.}]*len(V),gl,imp,mat)
    def done(s,order):
        if not s.n:return None
        V=np.concatenate(s.V);o=0;fs=[]
        for v,f in zip(s.V,s.F):   # 零件：從零件中心往外
            q=f-o;c=v.mean(0);n=np.cross(v[q[:,1]]-v[q[:,0]],v[q[:,2]]-v[q[:,0]]);vol=((v[q].mean(1)-c)*n).sum();fs.append(f if vol>0 else f[:,::-1]);o+=len(v)
        F=np.concatenate(fs);W=np.zeros((len(V),len(order)))
        for i,b in enumerate(s.B):
            for k,v in b.items():W[i,order.index(k)]+=v
        return V,F,np.concatenate(s.C),W,np.concatenate(s.G),np.concatenate(s.I),np.concatenate(s.M)
def vnormals(V,F):
    n=np.zeros_like(V);f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for i in range(3):np.add.at(n,F[:,i],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def orient(V,F,N):   # 一整塊的三角形方向是一致的：看大多數朝哪邊，整塊一起翻（一片一片判斷，鼻孔、皮膚皺褶會翻錯 → 看穿的小洞）
    g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);return F if (g*N[F].mean(1)).sum()>0 else F[:,::-1].copy()
# 身體＋小零件 → 一份網格（col、imp、mat 由各動物的函式給）
def assemble(m,part,v,lo,hi,colf,impf,matf,targets,sc=1.,nh=.006,colw=.02,soft=.022):
    V,F=m.mesh(v,lo,hi);N=m.normal(V,nh);W=m.weights(V,soft);A=m.ao(V,N,sc);C=colf(V,N,A);G,Mx=matf(V,N);I=impf(V);F=np.ascontiguousarray(orient(V,F,N),np.int32);P=part.done(m.order)
    if hasattr(m,'eye'):e=np.array(m.eye[0]);I=I+2.2*smooth(4.2*m.eye[1],2.*m.eye[1],np.linalg.norm(np.c_[np.abs(V[:,0]),V[:,1:]]-e,axis=1))   # 眼睛旁邊的皮不要被簡化到蓋住眼睛
    if P:
        o=len(V);n2=vnormals(P[0],P[1]);A2=np.clip(m.ao(P[0],n2,sc)*1.1,.45,1);V=np.r_[V,P[0]];F=np.r_[F,P[1]+o].astype(np.int32);N=np.r_[N,n2];C=np.r_[C,P[2]];W=np.r_[W,P[3]];A=np.r_[A,A2];G=np.r_[G,P[4]];I=np.r_[I,P[5]];Mx=np.r_[Mx,P[6]]
    q=smooth(.09*sc,.02*sc,V[:,1]);N=N.copy();N[:,1]=np.where(q>0,lerp(N[:,1],np.maximum(N[:,1],-.12),q),N[:,1]);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);A=np.maximum(A,q*.55)   # 腳底邊緣不要一圈黑（看起來像鞋底）
    lods=decimate(V/sc,F,I,C,targets,colw);u=np.unique(lods[0]);mp=np.full(len(V),-1);mp[u]=np.arange(len(u));lods=[mp[f] for f in lods]
    return dict(E=(G[u]>=.999)*1.,V=V[u],N=N[u],C=C[u],A=A[u],W=W[u],G=G[u],M=Mx[u],lods=lods,order=m.order,J=m.J,par=m.par,hi=(V,F,N,C,A,G))

# ---------- 擺姿勢（用遊戲同一份 p2_rig.js 算） ----------
import json,subprocess
def pose(D,spec,qs):
    a,b,c=(TMP+'/_%s.json'%k for k in'abc');names=D['order'];json.dump(dict(names=names,J=[float(v) for n in names for v in D['J'][n]],P=[names.index(D['par'][n]) if D['par'][n] else -1 for n in names],spec=spec),open(a,'w'));json.dump(qs,open(b,'w'))
    subprocess.check_call(['node',os.path.join(HERE,'pose.js'),a,b,c]);return [np.array(x).reshape(-1,3,4) for x in json.load(open(c))]
def skin(D,M):
    W=D['W'].copy();k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);T=(M[k]*w[:,:,None,None]).sum(1);return np.einsum('nij,nj->ni',T[:,:,:3],D['V'])+T[:,:,3],np.einsum('nij,nj->ni',T[:,:,:3],D['N'])
def view(D,M,cam,lod=0,pat=None,W=560,H=480,bg=(.62,.68,.74)):
    V,N=skin(D,M) if M is not None else (D['V'],D['N']);r=np.c_[D['V'],D['M'][:,1]];fn=(lambda R,n,c:pat(R[:,:3],n,c,R[:,3])) if pat else None
    return render(V,D['lods'][lod],N,D['C'],cam,W,H,2,ao=D['A'],gloss=D['G'],pat=fn,rest=r,bg=bg)
def onskin(m,p,inside,ax=0,far=.5):   # 從外面沿 x 往內找到皮膚，回傳凹進去 inside 的點
    p=np.array(p,float);xs=np.linspace(far,0,400);P=np.tile(p,(400,1));P[:,ax]=xs;d=m.sdf(P);i=np.argmax(d<0);p[ax]=xs[i]-inside;return p

# ---------- 毛簇：貼著皮長出去的小三角（只放在最近一級，讓輪廓不要一條滑線） ----------
def tufts(D,m,n,maskf,lenf,flowf,seed=5,wd=.55,sc=1.,lift=.55):
    R=np.random.RandomState(seed);V,F,N,C,A,G=D['hi'];w=maskf(V)*1.;w=np.clip(w,0,None);f3=F;ar=np.linalg.norm(np.cross(V[f3[:,1]]-V[f3[:,0]],V[f3[:,2]]-V[f3[:,0]]),axis=1)*w[f3].mean(1);k=R.choice(len(f3),n,p=ar/ar.sum());i=f3[k,0];P,Nn,Cc,Aa=V[i],N[i],C[i],A[i]
    fl=flowf(P);fl=fl-Nn*(fl*Nn).sum(1,keepdims=True);fl/=np.maximum(np.linalg.norm(fl,axis=1,keepdims=True),1e-6);sd=np.cross(Nn,fl);an=(R.rand(n)-.5)*1.5;fl=fl*np.cos(an)[:,None]+sd*np.sin(an)[:,None];L=(lenf(P)*(.6+.8*R.rand(n)))[:,None]
    a=P-Nn*.006*sc-fl*L*.15;b=P-Nn*.006*sc+fl*L*wd;c=P+fl*L+Nn*L*lift*(.35+.5*R.rand(n))[:,None];v=np.stack([a,b,c],1).reshape(-1,3);o=len(D['V']);D['nb']=o;W=m.weights(P);
    r=lambda x:np.repeat(x,3,0);cc=r(Cc).reshape(-1,3,3)*np.array([.95,.98,1.10])[None,:,None];nn=r(Nn).reshape(-1,3,3).copy();nn[:,2]+=fl*.35;nn=nn.reshape(-1,3);nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    D['V']=np.r_[D['V'],v];D['N']=np.r_[D['N'],nn];D['C']=np.r_[D['C'],np.clip(cc.reshape(-1,3),0,1)];D['A']=np.r_[D['A'],r(Aa)*np.tile([.9,.95,1.05],n)];D['W']=np.r_[D['W'],r(W)];D['G']=np.r_[D['G'],np.zeros(n*3)];D['E']=np.r_[D['E'],np.zeros(n*3)];D['M']=np.r_[D['M'],np.tile([.5,0.],(n*3,1))]
    t=np.arange(n*3).reshape(-1,3)+o;D['lods'][0]=np.r_[D['lods'][0],t,t[:,::-1]];return D
def scaled(D,s):D['V']=D['V']*s;D['J']={k:v*s for k,v in D['J'].items()};return D
