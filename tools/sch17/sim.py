# [1.7-SCH] 離線評估街景剔除規則：python3 tools/sch17/sim.py <off|on> <px 門檻> [格子 m] [r＝連像素差一起算]（先跑 dump.js；r 要先 gcc -O2 -o /tmp/ras tools/sch17/ras.c -lm）
import json,numpy as np,os,subprocess,sys
Q=sys.argv[1];TAU=float(sys.argv[2]);CELL=float(sys.argv[3]) if len(sys.argv)>3 else 16;RASTER=len(sys.argv)>4
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work','sch17','dump',Q);m=json.load(open(D+'/meta.json'));pts=np.array(m['pts']);M=m['mesh']
# 哪些網格納入剔除：房子(v25)、街道雜物(v21s)、樹(s2)
sel=[i for i,x in enumerate(M) if ('v21s' in x['ud'] or 's2' in x['ud'])]
A=[np.fromfile(f'{D}/{i}.bin','f4').reshape(-1,12) for i in range(len(M))]
off=np.cumsum([0]+[len(a) for a in A]);T=np.concatenate(A);mid=np.concatenate([np.full(len(a),i) for i,a in enumerate(A)])
P=T[:,:9].reshape(-1,3,3);size=np.sqrt(np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1));C=P.mean(1)
isel=np.isin(mid,sel);f=702.;LV=np.array([18,32,55,90,150,1e9])   # 各級的最遠距離
dmax=size*f/TAU;cls=np.searchsorted(LV,dmax);  # dmax<=LV[k] → 第 k 級（能看到的最遠 LV[k]）
cls=np.where(size<1e-4,9,cls)
key=(np.floor(C[:,0]/CELL).astype(int)*100003+np.floor(C[:,2]/CELL).astype(int))*100+mid
idx=np.where(isel)[0];ks,inv=np.unique(key[idx],return_inverse=True);nc=len(ks)
lo=np.full((nc,2),1e9);hi=np.full((nc,2),-1e9)
for k in range(3):
    for j,a in((0,0),(1,2)):
        np.minimum.at(lo[:,j],inv,P[idx,k,a]);np.maximum.at(hi[:,j],inv,P[idx,k,a])
cc=(lo+hi)/2;cr=np.hypot(*(hi-lo).T)/2
cnt=np.zeros((nc,10),int);np.add.at(cnt,(inv,cls[idx]),1)
def cams(mode):
    out=[]
    for s in range(14,1075,20):
        p=pts[s];h=p[3];fx,fz=np.sin(h),np.cos(h);lx,lz=np.cos(h),-np.sin(h)
        if mode=='chase': x=p[0]+lx*.9-fx*7.5;z=p[2]+lz*.9-fz*7.5;y=p[1]+3.0;pit=-.12
        else: x=p[0]+lx*.55;z=p[2]+lz*.55;y=p[1]+1.25;pit=-.03
        out.append((x,y,z,h,pit,f,s))
    return out
def vis(c,marg=3.):
    dx,dz=cc[:,0]-c[0],cc[:,1]-c[2];ux,uz=np.sin(c[3]),np.cos(c[3]);F=dx*ux+dz*uz;Lt=np.abs(dx*uz-dz*ux);t=195/f+.12
    ok=(F>-cr-marg)&(Lt<np.maximum(F+cr,0)*t+(cr+marg)*np.hypot(1,t));dd=np.maximum(0,np.hypot(dx,dz)-cr);return ok,dd
for mode in('chase','cock'):
    CS=cams(mode);tot=[];full=[]
    for c in CS:
        ok,dd=vis(c);n=0
        for k in range(6):
            n+=cnt[(ok)&(dd<=min(LV[k],270)),k].sum()
        tot.append(n)
    tot=np.array(tot);print(Q,mode,'tau',TAU,'cells',nc,'sel tris max',tot.max(),'mean',int(tot.mean()),'at',CS[int(tot.argmax())][6])
if RASTER:
    CS=cams('chase')[::3]+cams('cock')[1::3]
    inp='\n'.join(' '.join(map(str,c[:6])) for c in CS)
    subprocess.run(['/tmp/ras',D,str(len(M)),'/tmp/ids_'+Q],input=inp,text=True,check=True)
    I=np.fromfile('/tmp/ids_'+Q,'i4').reshape(len(CS),844,390);cid=np.full(len(T),-1);cid[idx]=inv
    bad=[]
    for c,im in zip(CS,I):
        ok,dd=vis(c,0.);t=im[im>=0];s=isel[t];ti=t[s];ce=cid[ti];lv=cls[ti];shown=ok[ce]&(dd[ce]<=np.append(LV,[0,0,0,0])[lv]);bad.append((~shown).sum()/im.size*100)
        if c is CS[0] or max(bad)==bad[-1]: worst=(c[6],bad[-1])
    print('lost pixels % mean',round(np.mean(bad),3),'max',round(max(bad),3),'at',worst)
    # 永遠看不到的三角形（這些相機）
    seen=np.unique(I[I>=0]);print('distinct visible tris/cam mean',int(np.mean([len(np.unique(i)) for i in I])))
