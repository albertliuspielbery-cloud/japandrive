# [1.9-ANI] 把 tools/ani19/p*.js 接起來放進 index.html；已有就整段換掉。放在 [1.8.1-FLICK] 前面（那一段要在最後）
import os,glob
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
HD=open(os.path.join(D,'head.txt'),encoding='utf8').read().rstrip('\n')
src=HD+'\n'+'\n'.join(open(f,encoding='utf8').read().rstrip('\n') for f in sorted(glob.glob(os.path.join(D,'p[0-9]_*.js'))))+'\n/* ===== [1.9-ANI] end ===== */\n'
s=open(idx,encoding='utf8').read();A='/* ===== [1.9-ANI] ';E='/* ===== [1.9-ANI] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+s[b:]
i=s.index('/* ===== [1.8.1-FLICK] ');s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
