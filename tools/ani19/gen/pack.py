# [1.9-ANI] 把做好的模型壓成一段文字（tools/ani19/p0_data.js）。用法：python pack.py [名字,…]（沒給＝全部重做；給名字＝只重做那幾個，其他沿用上次）
# 每個模型：頂點照第一次用到的順序排、跟前一個相減，低位元組高位元組分開放 → deflate → base64
import sys,json,zlib,base64,os
from lib import *
OUT=os.path.join(HERE,'..','p0_data.js');CA=TMP+'/pack';os.makedirs(CA,exist_ok=True)
def zz(a):a=np.asarray(a,np.int64);return np.where(a>=0,a*2,-a*2-1).astype(np.uint32)
def planes(a,w):a=zz(np.diff(np.r_[0,a]));assert a.max()<256**w,(a.max(),w);return b''.join(((a>>(8*k))&255).astype(np.uint8).tobytes() for k in range(w))
def outward(D):   # 三角形一律朝外（遊戲只畫朝外的那面；畫反了會看到身體裡面）；毛簇兩面都有，不動
    nb=D.get('nb',len(D['V']));bad=0
    for i,f in enumerate(D['lods']):
        g=np.cross(D['V'][f[:,1]]-D['V'][f[:,0]],D['V'][f[:,2]]-D['V'][f[:,0]]);r=(g*D['N'][f].mean(1)).sum(1)<0;r&=(f<nb).all(1);bad+=r.sum();f=f.copy();f[r]=f[r][:,::-1];D['lods'][i]=f
    return bad
def enc(D,spec):
    print('翻面',outward(D),'共',sum(len(f) for f in D['lods']))
    # 頂點順序
    idx=np.concatenate([f.flatten() for f in D['lods']]);_,first=np.unique(idx,return_index=True);od=idx[np.sort(first)];mp=np.zeros(len(D['V']),int);mp[od]=np.arange(len(od));V,N,C,A,W,G,M=[D[k][od] for k in('V','N','C','A','W','G','M')];L=[mp[f] for f in D['lods']]
    lo=V.min(0);sz=(V.max(0)-lo).max();q=np.round((V-lo)/sz*8191).astype(int);b=b''
    for k in range(3):b+=planes(q[:,k],2)
    n=np.round(N/np.linalg.norm(N,axis=1,keepdims=True)*127).astype(int)
    for k in range(3):b+=planes(n[:,k],1+1)[:len(n)*2]
    c=np.round(srgb(C)*255).astype(int)
    for k in range(3):b+=planes(c[:,k],2)
    for a in(A,G,M[:,0],M[:,1],D['E'][od] if 'E' in D else np.zeros(len(V))):b+=planes(np.round(np.clip(a,0,1)*255).astype(int),2)
    k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w[w<.03]=0;w/=w.sum(1,keepdims=True);wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1);k[wi==0]=0
    for j in range(4):b+=planes(k[:,j],1);
    for j in range(4):b+=planes(wi[:,j],2)
    for j,f in enumerate(L):   # 三角形：最細的一級跟「目前用過的最大編號」相減，其他跟前一個相減
        i=f.flatten()
        if j:b+=planes(i,2);continue
        hi=np.maximum.accumulate(np.r_[-1,i[:-1]]);d=hi+1-i;assert d.min()>=0;b+=(d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
    co=zlib.compressobj(9,zlib.DEFLATED,-15);z=co.compress(b)+co.flush();nm=D['order']
    return dict(nv=len(V),nt=[len(f) for f in L],lo=[round(float(x),4) for x in lo],sz=round(float(sz),5),names=' '.join(nm),P=[nm.index(D['par'][x]) if D['par'][x] else -1 for x in nm],J=[round(float(v),4) for x in nm for v in D['J'][x]],sp=spec,raw=len(b),z=base64.b64encode(z).decode())
def eye(D):   # 眼睛（夜間反光、亮點）
    return D
def allm():
    import cow
    R={'holstein':('cow',lambda:cow.build(0,.009)),'akaushi':('cow',lambda:cow.build(1,.009)),'holsteinL':('cow',lambda:cow.build(0,.009,(2400,800,240),'lie')),'akaushiL':('cow',lambda:cow.build(1,.009,(2400,800,240),'lie'))}
    for m in('deer','bear','monkey','small'):
        try:mod=__import__(m)
        except ImportError as e:
            if m in str(e):continue
            raise
        R.update(mod.MODELS)
    return R
if __name__=='__main__':
    want=sys.argv[1].split(',') if len(sys.argv)>1 else None;R=allm();out={}
    for k,(sp,f) in R.items():
        c=CA+'/'+k+'.json'
        if want is None or k in want or not os.path.exists(c):json.dump(enc(f(),sp),open(c,'w'))
        out[k]=json.load(open(c));print(k,out[k]['nv'],out[k]['nt'],'壓縮後 %.1f KB'%(len(out[k]['z'])/1024))
    s=',\n'.join(' %s:%s'%(k,json.dumps(v,separators=(',',':'),ensure_ascii=False)) for k,v in out.items());open(OUT,'w').write('/* ---------- 0. 模型資料（tools/ani19/gen/pack.py 產生，不要手改）：骨架融成一張皮、近中遠三級共用頂點，deflate＋base64 ---------- */\nconst ANI_DATA={\n'+s+'};\n');print('共 %.0f KB'%(len(s)/1024))
