# [1.5-NIKKO] 把 tools/nikko/nikko.js 放到 index.html 檔尾（[1.4.1-WARM] end 之後；已有就整段換掉）
import os,re
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read();src=open(os.path.join(H,'nikko.js'),encoding='utf8').read()
a='/* ===== [1.5-NIKKO]';b='/* ===== [1.5-NIKKO] end ===== */\n'
if a in s:
    i=s.index(a);j=s.index(b)+len(b);s=s[:i]+src+s[j:]
else:
    mk='/* ===== [1.4.1-WARM] end ===== */\n';assert s.count(mk)==1;s=s.replace(mk,mk+src,1)
open(p,'w',encoding='utf8').write(s);print('ok',len(src))
