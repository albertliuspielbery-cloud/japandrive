# [1.7-FERRY] 把 tools/ferry17/p1～p6 接起來放進 index.html 檔尾（最後一段之後；已有 [1.7-FERRY] 就整段換掉）
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');D=os.path.dirname(os.path.abspath(__file__))
idx=os.path.join(R,'index.html')
src='\n'.join(open(os.path.join(D,f),encoding='utf8').read().rstrip('\n') for f in ['p1_data.js','p2_world.js','p3_build.js','p4_run.js','p5_ui.js','p6_css.js'])+'\n'
s=open(idx,encoding='utf8').read()
A='/* ===== [1.7-FERRY]';E='/* ===== [1.7-FERRY] end ===== */'
if A in s:
    a=s.index(A);b=s.index(E)+len(E)
    if s[b:b+1]=='\n':b+=1
    s=s[:a]+src+s[b:]
else:
    K='\n})();\n</script>\n</body>';i=s.rindex(K)
    while s[i-1]=='\n':i-=1
    s=s[:i]+'\n'+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
