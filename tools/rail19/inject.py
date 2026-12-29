# [1.9-RAIL] 把 tools/rail19/rail.js 放進 index.html（已有就整段換掉）；放在 [1.8.1-FLICK] 前面（那一段要在最後）
import os
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src=open(os.path.join(D,'rail.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(idx,encoding='utf8').read();A='/* ===== [1.9-RAIL] ';E='/* ===== [1.9-RAIL] end ===== */';K='/* ===== [1.8.1-FLICK] '
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+src+s[b:]
else:
    i=s.index(K);s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
