# [2.0-SPEED] 把 tools/speed20/speed.js 放進 index.html，位置固定在 [1.8.1-FLICK] 前面（那一段要包在最外層）；已有就先拿掉再放
import os
D=os.path.dirname(os.path.abspath(__file__));idx=os.path.join(D,'..','..','index.html')
src=open(os.path.join(D,'speed.js'),encoding='utf8').read().rstrip('\n')+'\n'
s=open(idx,encoding='utf8').read();A='/* ===== [2.0-SPEED] ';E='/* ===== [2.0-SPEED] end ===== */';F='/* ===== [1.8.1-FLICK] '
if A in s:
    a=s.index(A);b=s.index(E)+len(E);b+=s[b:b+1]=='\n';s=s[:a]+s[b:]
i=s.index(F);s=s[:i]+src+s[i:]
open(idx,'w',encoding='utf8').write(s);print('ok',len(s),len(src))
