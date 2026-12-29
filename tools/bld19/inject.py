# [1.9-BLD] 把 tools/bld19/bld.js 放進 index.html（在 [1.8.1-FLICK] 前面；已有就整段換掉）
import os
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src=open(os.path.join(D,'bld.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(idx,encoding='utf8').read();A='/* ===== [1.9-BLD] ';E='/* ===== [1.9-BLD] end ===== */';K='/* ===== [1.8.1-FLICK] '
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+src+s[b:]
else:
    i=s.index(K);s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('放進去了',len(src),'字')
