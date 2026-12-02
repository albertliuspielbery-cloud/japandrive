# [1.3-STREET2] 把 tools/street2/street2.js 放到 index.html 檔尾 [1.3-CARS] end 之後（已有就整段換掉）
import os,re
H=os.path.dirname(os.path.abspath(__file__));IDX=os.path.join(H,'..','..','index.html')
src=open(os.path.join(H,'street2.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(IDX,encoding='utf8').read()
a=s.find('/* ===== [1.3-STREET2]');
if a>=0:
    e='/* ===== [1.3-STREET2] end ===== */';b=s.find(e,a)+len(e)
    s=s[:a]+src.rstrip('\n')+s[b:]
else:
    m='/* ===== [1.3-CARS] end ===== */\n';i=s.find(m);assert i>=0
    s=s[:i+len(m)]+src+s[i+len(m):]
open(IDX,'w',encoding='utf8').write(s);print('ok',len(src))
