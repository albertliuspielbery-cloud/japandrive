# [1.8.1-FLICK] 深度打架（z-fighting）：同一格、只有近平面不同（遊戲用的 對 1.0 m＝深度準很多）的兩張圖，不一樣的像素就是深度分不開的地方
# 用法：python3 tools/flick/zf.py <資料夾> <場景,…> <設定> <參考設定> [熱圖資料夾]     例：out city,hwy hi hi+near1
import sys,os,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from flick import load,frames
D,SC,A,B=sys.argv[1:5];H=sys.argv[5] if len(sys.argv)>5 else None
for k in SC.split(','):
    r=[];acc=None
    for a,b in zip(frames(f'{D}/{k}_{A}'),frames(f'{D}/{k}_{B}')):
        x,y=load(a).astype(np.int16),load(b).astype(np.int16);d=np.abs(x-y).max(2);r.append((d>16).mean()*1e4);m=(d>16).astype(np.float32);acc=m if acc is None else acc+m;im=x
    print(f'{k:12s} {A} 對 {B}：每萬像素有 {np.mean(r):.2f} 個不同（最多 {np.max(r):.2f}）')
    if H:
        os.makedirs(H,exist_ok=True);g=(im[:,:,::-1]*.45).astype(np.uint8);p=cv2.dilate((acc>0).astype(np.uint8),np.ones((5,5)))>0;g[p]=(60,60,255);cv2.imwrite(f'{H}/{k}_zf_{A}.jpg',g,[1,88])
