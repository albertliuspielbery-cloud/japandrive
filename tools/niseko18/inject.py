# [1.8-NIS] 把 tools/niseko18/p*.js 接起來放進 index.html 檔尾（最後一段之後；已有 [1.8-NIS] 就整段換掉）
import os,glob
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src='\n'.join(open(f,encoding='utf8').read().rstrip('\n') for f in sorted(glob.glob(os.path.join(D,'p[0-9]_*.js'))))+'\n'
s=open(idx,encoding='utf8').read();A='/* ===== [1.8-NIS]';E='/* ===== [1.8-NIS] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+src+s[b:]
else:
    K='\n})();\n</script>\n</body>';i=s.rindex(K)
    while s[i-1]=='\n':i-=1
    s=s[:i]+'\n'+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
