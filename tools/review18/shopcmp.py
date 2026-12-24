import json,sys
d='/home/claude/wk/R18/tools/work/review18/';h=sys.argv[1];c=sys.argv[2] if len(sys.argv)>2 else 'camper';N=json.load(open(d+'shop_new_%s_%s.json'%(h,c)));O=json.load(open(d+'shop_old_%s_%s.json'%(h,c)));tn=to=0
for k in N:
    n={tuple(q['g']):q for q in N[k]['o']};o={tuple(q['g']):q for q in O.get(k,{}).get('o',[])}
    for g,q in n.items():
        p=o.get(g,{'hit':[],'go':99});f=lambda A,B:[x for x in A if not any(abs(x[5]-y[5])<1.2 and abs(x[6]-y[6])<1.2 for y in B)]
        a=f(q['hit'],p['hit']);tn+=len(q['hit']);bad=(q.get('go')is None or q['go']<=6) and (p.get('go') or 0)>6
        if a or bad or q.get('end')!=p.get('end'):print(k,g,'新撞',[x[:5] for x in a][:5],'出來',q.get('out'),'往前',q.get('go'),'舊',p.get('go'),'結束',q.get('end'),'舊',p.get('end'))
    to+=sum(len(q['hit']) for q in o.values())
print('撞到 新',tn,'舊',to)
