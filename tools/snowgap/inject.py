# [1.5-SNOWGAP] 把 tools/snowgap/snowgap.js 放進 index.html 檔尾（[1.4.1-SIGNPOLE] end 之後；已有 [1.5-SNOWGAP] 就整段換掉）
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
idx=os.path.join(R,'index.html');src=open(os.path.join(R,'tools','snowgap','snowgap.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(idx,encoding='utf8').read()
A='/* ===== [1.5-SNOWGAP]';E='/* ===== [1.5-SNOWGAP] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E)
    if s[b:b+1]=='\n':b+=1
    s=s[:a]+src+s[b:]
else:
    K='/* ===== [1.4.1-SIGNPOLE] end ===== */\n';i=s.index(K)+len(K);s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s))
