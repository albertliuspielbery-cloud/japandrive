#!/usr/bin/env python3
"""[1.6.1-NCB] 把 tools/ncb161/ncb.js（＋thumbs.js 選車小圖、i18n.js 英文）放到 index.html 檔尾（最後一個區塊之後；已有就整段換掉）。
用法（repo 根目錄）：python3 tools/ncb161/inject.py"""
import os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read()
src=open(os.path.join(H,'ncb.js'),encoding='utf8').read().rstrip('\n')+'\n'
for f in ('thumbs.js','i18n.js'):
    q=os.path.join(H,f)
    if os.path.exists(q): src+=open(q,encoding='utf8').read().rstrip('\n')+'\n'
b='/* ===== [1.6.1-NCB] end ===== */\n';src+=b
a='/* ===== [1.6.1-NCB] '
if a in s:
    i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+src+s[j:]
else:
    mk='\n\n})();\n</script>\n</body>';assert s.count(mk)==1;s=s.replace(mk,'\n'+src+mk,1)
open(p,'w',encoding='utf8').write(s);print('injected',len(src))
