# [1.8-TREE] 比兩份 hitdump：新增、拿掉、大小改變的碰撞盒。python3 tools/tree18/hitdiff.py 舊.json 新.json
import json,sys
A,B=[json.load(open(f)) for f in sys.argv[1:3]];tot=[0,0,0]
for k in B:
    a,b=[ [tuple(x) for x in (D.get(k) or [])] for D in (A,B)];a2=[x for x in a if x not in b];b2=[x for x in b if x not in a]
    ad,rm,ch=[],[],[]
    for x in b2:
        m=[y for y in a2 if (y[5]-x[5])**2+(y[6]-x[6])**2<.36]
        if m:ch.append((m[0],x));a2.remove(m[0])
        else:ad.append(x)
    rm=a2;tot[0]+=len(ad);tot[1]+=len(rm);tot[2]+=len(ch)
    if ad or rm or ch:print(k,'補',len(ad),'拿掉',len(rm),'改大小或種類',len(ch))
    for n,L in (('補',ad),('拿掉',rm)):
        for x in L[:6]:print('   ',n,x[0],'s',x[1],'d',x[2],f'{x[3]*2:.1f}x{x[4]*2:.1f} m')
    for o,x in ch[:6]:print('    改',o[0],'→',x[0],'s',x[1],'d',x[2],f'{o[3]*2:.1f}x{o[4]*2:.1f} → {x[3]*2:.1f}x{x[4]*2:.1f} m')
print('合計 補/拿掉/改',tot)
