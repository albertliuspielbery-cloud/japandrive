# [1.7-FORK]／[1.7-NAV]／[1.7-EXIT]：把 tools/p17c/*.js 放到 index.html 檔尾（最後一段之後；已有就整段換掉）
import os,re
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read()
for tag,fn in [('1.7-FORK','fork17.js'),('1.7-NAV','nav17.js'),('1.7-EXIT','exit17.js')]:
    fp=os.path.join(H,fn)
    if not os.path.exists(fp):continue
    src=open(fp,encoding='utf8').read()
    if not src.endswith('\n'):src+='\n'
    a='/* ===== ['+tag+']';b='/* ===== ['+tag+'] end ===== */\n'
    if a in s:
        i=s.index(a);j=s.index(b)+len(b);s=s[:i]+src+s[j:]
    else:
        mk='\n})();\n</script>\n</body>'
        assert s.count(mk)==1,'tail'
        s=s.replace(mk,'\n'+src.rstrip('\n')+mk,1)
    print('ok',tag,len(src))
open(p,'w',encoding='utf8').write(s)
