# 新舊版貼邊開的差別：python3 edgecmp.py off|on
import json,sys
d='/home/claude/wk/R18/tools/work/review18/';h=sys.argv[1];N=json.load(open(d+'edge_new_%s.json'%h));O=json.load(open(d+'edge_old_%s.json'%h))
for k in N:
    if k not in O:continue
    n,o=N[k],O[k];f=lambda a,B:[x for x in a if not any(abs(x[0]-y[0])<9 for y in B)]
    a=f(n['hit'],o['hit']);b=f(o['hit'],n['hit']);c=f(n['stuck'],o['stuck']);e=f(n['end'],o['end'])
    if a or b or c or (n.get('far')or 0)>(o.get('far')or 0)+1:print(k,'新撞',a[:10],'少撞',b[:6],'新卡',c[:6],'新結束',e[:5],'far',n.get('far'),o.get('far'))
print('關數',len(N),'新版撞到',sum(len(r['hit'])for r in N.values()),'舊版',sum(len(r['hit'])for r in O.values()),'卡',sum(len(r['stuck'])for r in N.values()),sum(len(r['stuck'])for r in O.values()))
