# [1.9-SURF] 改前改後對照表：python3 tools/surf19/table.py（讀 tools/surf19/base181.json，抓地係數照 index.html 的 SURF：雪胎／夏季胎）
import json,os
D=os.path.dirname(os.path.abspath(__file__));B=json.load(open(D+'/base181.json',encoding='utf8'))['out']
MU={'dry':('乾燥柏油','0.85／0.95'),'wet':('濕柏油','0.65／0.72'),'thinice':('薄冰','0.10／0.07'),'black':('黑冰','0.08／0.056'),'mixed':('雪冰混合','0.22／0.12')}
N={'okinawa':'沖繩','kyushu':'由布院・別府','fuji':'富士山・河口湖','nikko':'日光上山','hakone':'箱根','kyoto':'京都嵐山（渡月橋）','endless_夏':'無限自駕路（40 條合計）'};T={'dawn':'清晨','dusk':'黃昏','night':'夜晚'}
print('| 關 | 時段 | 長度 | 1.8.1（雪胎／夏季胎） | 改後 |\n|---|---|---|---|---|')
for k,n in N.items():
    day=B[k]['o']['day'][1];rows={}
    for t,tn in T.items():
        c=B[k]['o'][t][1]
        for x in ('thinice','black','mixed'):
            if c.get(x):rows.setdefault((x,c[x]),[]).append(tn)
    for (x,m),ts in rows.items():
        to='dry' if x=='mixed' else 'wet';print(f"| {n} | {'、'.join(ts)} | {m*2:,} m | {MU[x][0]} {MU[x][1]} | {MU[to][0]} {MU[to][1]} |")
