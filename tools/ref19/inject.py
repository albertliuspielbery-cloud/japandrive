# [1.9-REF] 把 tools/ref19/ref.js 放進 index.html 檔尾（已有就整段換掉）
import os
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src=open(os.path.join(D,'ref.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(idx,encoding='utf8').read();A='/* ===== [1.9-REF] ';E='/* ===== [1.9-REF] end ===== */';K='\n})();\n</script>\n</body>'
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+src+s[b:]
else:
    i=s.rindex(K)+1;s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
