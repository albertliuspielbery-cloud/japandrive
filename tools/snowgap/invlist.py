# [1.5-SNOWGAP] 盤點清單：讀 tsnowgap 的 JSON（JSON=… 存的），列出每關每個入口（關卡、s、左右、種類、原本雪牆高、碰撞擋住、開口寬、測試結果）
# 用法：python3 tools/snowgap/invlist.py <tsg_off.json> [<tsg_on.json> …] > 清單.csv
import json,sys,csv
NAME={'konbini':'便利商店','gas':'加油站','store':'店家停車場','garage':'民宅車庫'}
LV={'free':'自由練習','white':'地吹雪','cross':'路口鏡面冰','endless':'無限雪路','karuizawa':'成田→輕井澤','sapporo':'新千歲→札幌','citysnow':'市區大雪','biei':'旭川→美瑛','gifu':'名古屋→白川鄉','down':'長下坡','over':'車尾滑出'}
w=csv.writer(sys.stdout);w.writerow(['畫質','關卡','s(m)','左右','設施','原本雪牆高(m)','改前碰撞','開口(m)','開口寬(m)','結果'])
for f in sys.argv[1:]:
    D=json.load(open(f,encoding='utf8'))
    for k,r in D.items():
        hq,lv=k.split(':');q='標準' if hq=='off' else '高畫質'
        for g in r.get('gaps',[]):
            ok=g['shape']['bad']==0 and g['in90']['wall']==0 and g['in45']['wall']==0 and all((e['hit'] and e['vis'] and e['pen']<=.8) or (not e['hit'] and e.get('n5') and e['n5'].get('kind')=='static') for e in g['ends']) and g.get('ghost',{}).get('unc',1)==0
            w.writerow([q,LV.get(lv,lv),g['s'],'左' if g['sd']>0 else '右',NAME.get(g['k'],g['k'])+('(HQ)' if g['hq'] else ''),g['wall0'],'整段擋住(100%)','%.1f～%.1f'%tuple(g['c']),round(g['c'][1]-g['c'][0],1),'通過' if ok else '有問題'])
        for s in r.get('skip',[]):
            w.writerow([q,LV.get(lv,lv),s['s'],'左' if s['sd']>0 else '右',NAME.get(s['k'],s['k']),'','整段擋住(100%)','—','—','沒開（'+s['why']+'）'])
