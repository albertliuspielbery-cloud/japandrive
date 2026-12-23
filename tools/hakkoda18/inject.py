# [1.8-HKD] 把 tools/hakkoda18/p1、p2、p2b、p2c、p3 接起來（遠山圖 mtn.webp 轉 base64）放進 index.html 檔尾；已有就整段換掉
import os,base64
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src='\n'.join(open(os.path.join(D,f),encoding='utf8').read().rstrip('\n') for f in ['p1_data.js','p2_world.js','p2b_coach.js','p2c_full.js','p3_run.js'])+'\n'
src=src.replace('__HD_MTN__','data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,'mtn.webp'),'rb').read()).decode())
s=open(idx,encoding='utf8').read();A='/* ===== [1.8-HKD]';E='/* ===== [1.8-HKD] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E)
    if s[b:b+1]=='\n':b+=1
    s=s[:a]+src+s[b:]
else:
    K='\n})();\n</script>\n</body>';i=s.rindex(K)
    while s[i-1]=='\n':i-=1
    s=s[:i]+'\n'+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
