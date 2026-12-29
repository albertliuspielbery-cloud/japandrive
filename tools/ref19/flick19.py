# [1.9-REF] 閃爍：跟 tools/flick/flick.py 同一個算法（測試圖減同一版的高倍參考圖，看誤差在相鄰兩格之間變多少）。
#   倒影跟著車子移動：測試圖和參考圖都一樣在動，相減就抵消；留下來的才是閃。另外分「整張」「車身附近」「路面（下半張）」三塊看。
# 用法：python3 tools/ref19/flick19.py <標籤=資料夾,…> <地點,…> <畫質,…>
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','flick'))
import numpy as np,flick as F
def run(t,r,box):
    ft,fr=F.frames(t),F.frames(r);n=min(len(ft),len(fr));H,W=F.load(fr[0]).shape[:2];pe=None;m=[];p=[];b=[]
    y0,y1,x0,x1=int(box[0]*H),int(box[1]*H),int(box[2]*W),int(box[3]*W)
    for a,c in zip(ft[:n],fr[:n]):
        e=(F.disp(F.load(a),W,H)-F.disp(F.load(c),W,H))[y0:y1,x0:x1]
        if pe is not None:f=np.abs(e-pe);s=np.sort(f.ravel());m.append(f.mean());p.append(s[-len(s)//100:].mean());b.append((f>24).mean()*100)
        pe=e
    return np.mean(m),np.mean(p),np.mean(b)
BOX={'整張':(0,1,0,1),'車身':(.5,.652,.28,.72),'路面':(.45,.9,0,1)}
for q in sys.argv[3].split(','):
    for k in sys.argv[2].split(','):
        for d in sys.argv[1].split(','):
            n,p=d.split('=');print(k,q,n.ljust(6),'　'.join('%s 平均 %.3f 最糟1%% %.1f 閃的面積 %.3f%%'%((z,)+run(f'{p}/{k}_{q}',f'{p}/{k}_{q}+ref',b)) for z,b in BOX.items()))
