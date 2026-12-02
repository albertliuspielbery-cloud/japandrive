# [1.3-HITCH] probe.js 的 JSON 摘要：每種畫質×情境，第一次撞擊／之後撞擊（中位數）的撞擊幀 CPU、平常幀中位數、倍數、之後 10 幀最大、shader 編譯數
# python3 tools/hitch/compare.py 改前.json 改後.json
import json,sys,statistics as st
def load(f):
    d=json.load(open(f));out={}
    for hq,v in d.items():
        for k,s in v['sc'].items():
            sc,rep=k.split('#');c=s['crash'] or {}
            out.setdefault((hq,sc),[]).append(dict(rep=int(rep),tot=c.get('tot',0),med=s['medPre'] or 0,n10=max([x['tot'] for x in s['next']] or [0]),comp=s['glCompile'],dmg=c.get('dmg',0),render=c.get('render',0)))
        out[(hq,'_load')]=v.get('loadMs')
    return out
A=[load(f) for f in sys.argv[1:]];names=[f.split('/')[-1] for f in sys.argv[1:]]
keys=sorted({k for a in A for k in a if k[1]!='_load'})
print('畫質 情境 | '+' | '.join(f'{n}: 第一次 ms(倍) / 之後中位 ms(倍) / 平常 / 後10幀max / 損壞 / 繪製 / 編譯' for n in names))
for k in keys:
    row=[]
    for a in A:
        L=a.get(k)
        if not L: row.append('-');continue
        f=L[0];rest=L[1:] or L
        m=st.median([x['med'] for x in L]);lt=st.median([x['tot'] for x in rest])
        row.append(f"{f['tot']:.1f}({f['tot']/m:.1f}x) / {lt:.1f}({lt/m:.1f}x) / {m:.1f} / {st.median([x['n10'] for x in L]):.1f} / {f['dmg']:.1f}→{st.median([x['dmg'] for x in rest]):.1f} / {f['render']:.1f} / {sum(x['comp'] for x in L)}")
    print(k[0],k[1],'|',' | '.join(row))
for a,n in zip(A,names):print(n,'load ms',{k[0]:v for k,v in a.items() if k[1]=='_load'})
