#!/usr/bin/env python3
# [1.6.1-SEL] 把 tools/sel161/sel161.js 放到 index.html 檔尾（最後一個段落之後；已有就整段換掉）
import os,re,sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
idx=os.path.join(ROOT,'index.html');src=open(os.path.join(ROOT,'tools','sel161','sel161.js'),encoding='utf-8').read().rstrip('\n')
h=open(idx,encoding='utf-8').read()
A='/* ===== [1.6.1-SEL] 選車介面精緻化';B='/* ===== [1.6.1-SEL] end ===== */'
if A in h:
  i=h.index(A);j=h.index(B,i)+len(B);h=h[:i]+src+h[j:]
else:
  tail='\n\n})();\n</script>'
  k=h.rindex(tail);h=h[:k]+'\n'+src+h[k:]
open(idx,'w',encoding='utf-8').write(h);print('ok',len(src))
