# [1.8.1-FLICK] 閃爍計②：把 cap.js 拍的測試畫面跟參考畫面（同一格、3 倍解析度＋4x MSAA）比，算「不該有的閃爍」
#   螢幕上看到的樣子：每張先放大到手機原生 3 倍（雙線性，跟 iOS 放大畫布一樣）再輕微模糊（σ＝1 個原生像素，約等於人眼在 30 公分看的極限）
#   誤差 E_t＝測試−參考（sRGB 亮度 0–255）；閃爍 F＝相鄰兩格誤差的變化 |E_t−E_(t−1)|：參考裡本來就有的變化（車在前進）會抵消，只剩爬動、閃點、跳動
#   分數：mean＝全畫面平均、p99＝最嚴重 1% 的平均、big＝變化 >24（一眼看得出）的面積 %
# 用法：python3 tools/flick/flick.py <拍的資料夾> <場景,…|all> <設定:參考,…> [熱圖資料夾]     例：out city std:std+ref,hi:hi+ref heat
import sys,os,json,glob
import numpy as np,cv2
def load(p):   # .bin＝cap.js 的原始像素；.jpg/.png＝模擬器的截圖
    if not p.endswith('.bin'):return cv2.imread(p)[:,:,::-1]
    b=open(p,'rb').read();w,h=np.frombuffer(b[:8],np.uint32);return np.frombuffer(b[8:],np.uint8).reshape(h,w,3)
GW,GH=None,None
def disp(im,W,H):
    if im.shape[1]!=W:im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LINEAR)
    g=im.astype(np.float32)@np.array([.2126,.7152,.0722],np.float32);return cv2.GaussianBlur(g,(0,0),1.0)
def frames(d):return sorted(glob.glob(d+'/f*.bin'))or sorted(glob.glob(d+'/f*.jpg'))or sorted(glob.glob(d+'/f*.png'))
def score(test,ref,heat=None):
    ft,fr=frames(test),frames(ref);n=min(len(ft),len(fr));W,H=1179,2556
    H,W=load(fr[0]).shape[:2];pe=None;acc=np.zeros((H//3,W//3),np.float32);m=[];p=[];b=[];st=[]
    for a,c in zip(ft[:n],fr[:n]):
        e=disp(load(a),W,H)-disp(load(c),W,H);st.append(float(np.abs(e).mean()))
        if pe is not None:
            f=np.abs(e-pe);q=cv2.resize(f,(W//3,H//3),interpolation=cv2.INTER_AREA);acc+=q;m.append(float(f.mean()));s=np.sort(f.ravel());p.append(float(s[-len(s)//100:].mean()));b.append(float((f>24).mean()*100))
        pe=e
    acc/=max(1,n-1);r=dict(mean=np.mean(m),p99=np.mean(p),big=np.mean(b),err=np.mean(st))
    if heat:
        base=cv2.resize(load(ft[n//2]),(W//3,H//3),interpolation=cv2.INTER_AREA)[:,:,::-1];g=cv2.cvtColor(cv2.cvtColor(base,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)*.45
        k=np.clip(acc/12,0,1);col=cv2.applyColorMap((k*255).astype(np.uint8),cv2.COLORMAP_JET).astype(np.float32);al=np.clip(k*3,0,1)[...,None]
        cv2.imwrite(heat,np.hstack([base,(g*(1-al)+col*al).astype(np.uint8)]),[cv2.IMWRITE_JPEG_QUALITY,88])
    return r
if __name__=='__main__':
    D,SC,PAIRS=sys.argv[1],sys.argv[2],[p.split(':') for p in sys.argv[3].split(',')];HEAT=sys.argv[4] if len(sys.argv)>4 else None
    ks=SC.split(',') if SC!='all' else sorted({os.path.basename(p).rsplit('_',1)[0] for p in glob.glob(D+'/*') if os.path.isdir(p)})
    if HEAT:os.makedirs(HEAT,exist_ok=True)
    res={};f=D+'/scores.json'
    if os.path.exists(f):res=json.load(open(f))
    for t,rf in PAIRS:
        tot=[]
        for k in ks:
            a,c=f'{D}/{k}_{t}',f'{D}/{k}_{rf}'
            if not(os.path.isdir(a) and os.path.isdir(c)):continue
            r=score(a,c,HEAT and f'{HEAT}/{k}_{t}.jpg');res[k+'|'+t]=r;tot.append(r);print(f"{k:14s} {t:16s} 平均 {r['mean']:.3f}  最糟1% {r['p99']:.1f}  >24 面積 {r['big']:.2f}%  靜態誤差 {r['err']:.2f}")
        if tot:print(f"{'== 平均':14s} {t:16s} 平均 {np.mean([r['mean'] for r in tot]):.3f}  最糟1% {np.mean([r['p99'] for r in tot]):.1f}  >24 面積 {np.mean([r['big'] for r in tot]):.2f}%  靜態誤差 {np.mean([r['err'] for r in tot]):.2f}")
    json.dump(res,open(f,'w'),indent=1)
