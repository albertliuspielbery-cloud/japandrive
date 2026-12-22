# [1.7-SCH]／[1.7-KYT] 把 tools/sch17/sch17.js、tools/kyt17/kyt17.js 依序放進 index.html 檔尾（最後一段之後；已有就整段換掉）
import os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
idx=os.path.join(R,'index.html')
s=open(idx,encoding='utf8').read()
for tag,rel in [('1.7-SCH','tools/sch17/sch17.js'),('1.7-KYT','tools/kyt17/kyt17.js')]:
    fp=os.path.join(R,rel)
    if not os.path.exists(fp): continue
    src=open(fp,encoding='utf8').read().rstrip('\n')+'\n'
    A='/* ===== ['+tag+']';E='/* ===== ['+tag+'] end ===== */'
    if A in s:
        a=s.index(A);b=s.index(E)+len(E)
        if s[b:b+1]=='\n':b+=1
        s=s[:a]+src+s[b:]
    else:
        K='\n\n})();\n</script>\n</body>\n</html>';i=s.rindex(K);s=s[:i]+'\n'+src.rstrip('\n')+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s))
