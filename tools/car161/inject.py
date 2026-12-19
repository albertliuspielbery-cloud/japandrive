# [1.6.1-CAR] 把 tools/car161/car161.js 放到 index.html 檔尾（最後一個區塊之後；已有就整段換掉）
import os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read();src=open(os.path.join(H,'car161.js'),encoding='utf8').read()
if not src.endswith('\n'):src+='\n'
a='/* ===== [1.6.1-CAR]';b='/* ===== [1.6.1-CAR] end ===== */\n'
if a in s:
    i=s.index(a);j=s.index(b)+len(b);s=s[:i]+src+s[j:]
else:
    mk='\n\n})();\n</script>\n</body>';assert s.count(mk)==1;s=s.replace(mk,'\n'+src+mk,1)
open(p,'w',encoding='utf8').write(s);print('ok',len(src))
