# [1.9-START] 把 tools/start19/start19.js 放到 index.html [1.8.1-FLICK] 前面（已有就整段換掉）
import os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read();src=open(os.path.join(H,'start19.js'),encoding='utf8').read()
if not src.endswith('\n'):src+='\n'
a='/* ===== [1.9-START]';b='/* ===== [1.9-START] end ===== */\n'
if a in s:
    i=s.index(a);j=s.index(b)+len(b);s=s[:i]+src+s[j:]
else:
    mk='/* ===== [1.8.1-FLICK]'   # 1.9 的段落都放在這一段前面
    assert s.count(mk)>=1;i=s.index(mk);s=s[:i]+src+s[i:]
open(p,'w',encoding='utf8').write(s);print('ok',len(src))
