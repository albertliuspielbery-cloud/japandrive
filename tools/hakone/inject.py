# [1.6-HAKONE] 把 tools/hakone/hakone.js 放到 index.html 檔尾（最後一段 end 之後；已有就整段換掉）
import os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read();src=open(os.path.join(H,'hakone.js'),encoding='utf8').read()
a='/* ===== [1.6-HAKONE]';b='/* ===== [1.6-HAKONE] end ===== */\n'
if a in s:
    i=s.index(a);j=s.index(b)+len(b);s=s[:i]+src+s[j:]
else:
    mk='/* ===== [1.5-SNOWGAP] end ===== */\n';assert s.count(mk)==1;s=s.replace(mk,mk+src,1)
open(p,'w',encoding='utf8').write(s);print('ok',len(src))
