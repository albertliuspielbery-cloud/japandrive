# [1.9-ASO] 把 tools/aso19/p1～p3 接起來（遠景圖 pano.webp 轉 base64）放進 index.html 檔尾；已有就整段換掉
import os,base64
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src='\n'.join(open(os.path.join(D,f),encoding='utf8').read().rstrip('\n') for f in ['p1_data.js','p2_world.js','p2b_fog.js','p3_run.js'])+'\n'
src=src.replace('__AS_PANO__','data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,'pano.webp'),'rb').read()).decode())
s=open(idx,encoding='utf8').read();A='/* ===== [1.9-ASO]';E='/* ===== [1.9-ASO] end ===== */'
if A in s:                                             # 先拿掉舊的，再放到 [1.9-GND]（沒有就 [1.8.1-FLICK]）前面：草地要在地形建好之後算、閃爍那一段要在最後
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+s[b:]
K=next(k for k in('/* ===== [1.9-GND] ','/* ===== [1.8.1-FLICK] ') if k in s);i=s.index(K);s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
