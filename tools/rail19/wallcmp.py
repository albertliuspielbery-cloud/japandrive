# 改前改後的碰撞指紋比一比：python3 wallcmp.py 改前.json 改後.json
import json,sys
a,b=[json.load(open(f)) for f in sys.argv[1:3]];bad=0
for k in a:
    if k not in b:print(k,'改後沒有');continue
    w=a[k]['wall']==b[k]['wall'];x=a[k]['boxh']==b[k]['boxh'];A,B=set(a[k]['st']),set(b[k]['st']);bad+=not(w and x)
    print(k.ljust(10),'牆一樣' if w else '牆不一樣 !!','護欄點',a[k]['rail'],b[k]['rail'],'| 路邊盒子',a[k]['box'],b[k]['box'],'一樣' if x else '少 %d 多 %d'%(len(A-B),len(B-A)),'' if x else str(sorted(A-B)[:3])+str(sorted(B-A)[:3]))
print('有差的關',bad)
