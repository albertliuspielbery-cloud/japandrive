# [1.8.1-FLICK] 整片一起閃：量每一格路面左下、車內、天空的平均顏色，看有沒有一格一格交替（|第 t 格 −（前一格＋後一格）/2|，越接近 0 越好；0.3 以上就看得出）
# 用法：python3 tools/flick/parity.py <資料夾> <設定>
import sys,glob,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from flick import load,frames
D,C=sys.argv[1:3]
for d in sorted(glob.glob(f'{D}/*_{C}')):
    a=[]
    for f in frames(d):
        im=load(f).astype(np.float32);h,w,_=im.shape;g=[im[int(y0*h):int(y1*h),int(x0*w):int(x1*w)].mean((0,1)) for x0,x1,y0,y1 in((0,.35,.7,1),(0,1,.3,.5),(0,1,0,.2))];a.append(g)
    a=np.array(a);z=np.abs(a[1:-1]-(a[:-2]+a[2:])/2).max(2).mean(0);print(f"{os.path.basename(d):24s} 路面 {z[0]:.2f}  街景 {z[1]:.2f}  天空 {z[2]:.2f}")
