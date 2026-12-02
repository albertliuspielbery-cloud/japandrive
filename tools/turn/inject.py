# [1.3-TURN] 把 tools/turn/turn13.js 放進 index.html 檔尾 [1.3-MERGE2] end 之後（已有就整段換掉）
import os,re
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
idx=os.path.join(R,'index.html');src=open(os.path.join(R,'tools','turn','turn13.js'),encoding='utf8').read().rstrip('\n')+'\n'
h=open(idx,encoding='utf8').read()
a=h.find('/* ===== [1.3-TURN] ');b=h.find('/* ===== [1.3-TURN] end ===== */')
if a>=0 and b>a:
    b=h.index('\n',b)+1;h=h[:a]+src+h[b:]
else:
    m='/* ===== [1.3-MERGE2] end ===== */\n';i=h.index(m)+len(m);h=h[:i]+src+h[i:]
open(idx,'w',encoding='utf8').write(h);print('ok',len(src))
