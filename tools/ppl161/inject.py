# [1.6.1-PPL] 把 tools/ppl161/ppl161.js 放進 index.html 檔尾（最後一段之後；已有 [1.6.1-PPL] 就整段換掉）
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
idx=os.path.join(R,'index.html');src=open(os.path.join(R,'tools','ppl161','ppl161.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(idx,encoding='utf8').read()
A='/* ===== [1.6.1-PPL]';E='/* ===== [1.6.1-PPL] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E)
    if s[b:b+1]=='\n':b+=1
    s=s[:a]+src+s[b:]
else:
    K='\n})();\n</script>\n</body>';i=s.rindex(K);
    while s[i-1]=='\n':i-=1
    s=s[:i]+'\n'+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s))
