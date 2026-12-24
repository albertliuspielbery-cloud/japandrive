# [1.8-FIX] 把 tools/fix18/p*.js 放進 index.html：[1.8-MERGE]（一定是最後一段）的前面；已有 [1.8-FIX] 就整段換掉。REMOVE=1＝拿掉（看修之前的樣子）
import os,glob
D=os.path.dirname(os.path.abspath(__file__));idx=os.environ.get('IDX') or os.path.join(D,'..','..','index.html')
src='\n'.join(open(f,encoding='utf8').read().rstrip('\n') for f in sorted(glob.glob(os.path.join(D,'p[0-9]*_*.js'))))+'\n'
s=open(idx,encoding='utf8').read();A='/* ===== [1.8-FIX]';E='/* ===== [1.8-FIX] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+s[b:]
if not os.environ.get('REMOVE'):
    i=s.index('/* ===== [1.8-MERGE]');s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
