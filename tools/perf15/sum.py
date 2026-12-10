# [1.5-PERF] 整理 measure.js 的結果：每關每視角的代理指標、最重的場景、JS 熱點與配置熱點
# 用法：python3 tools/perf15/sum.py <tag_hq>[,<tag_hq>…] [TOP]
import json, sys, os, collections
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'perf15')
names = sys.argv[1].split(',')
TOP = int(sys.argv[2]) if len(sys.argv) > 2 else 5
rows = []
selfT = collections.Counter(); totT = collections.Counter(); heapT = collections.Counter(); nfr = 0
for nm in names:
    d = json.load(open(os.path.join(P, nm + '.json')))
    hq = nm.split('_')[-1]
    for lv, r in d.items():
        for v, vr in r['views'].items():
            for p in vr['pts']:
                if 'info' not in p: continue
                t = p['time']; n = max(1, t['n'])
                rows.append(dict(hq=hq, lv=lv, v=v, s=p['s'], calls=p['info']['calls'], tris=p['info']['tris'], prog=p['info']['prog'],
                                 sh=p['shCalls'], cast=p['casters'], o=p.get('oCalls', 0), trN=p['trN'], trCov=p['trCov'],
                                 run=t['run']['avg'], frm=t['frame']['avg'], rnd=t['render']['avg'], kb=t.get('heap', {}).get('perFrameKB', 0),
                                 topCalls=p['topCalls'][:4], topTris=p['topTris'][:3], topTr=p['topTr'][:3]))
                if 'prof' in t:
                    nfr += n
                    for k, ms in t['prof']['self']: selfT[k] += ms
                    for k, ms in t['prof']['total']: totT[k] += ms
                    for k, kb in t['heap']['top']: heapT[k] += kb
print('hq   關卡        視角  s     calls  tris    prog sh  cast 其他 透明 覆蓋   run  frame render  配置KB/幀')
for r in rows:
    print(f"{r['hq']:5}{r['lv']:12}{r['v']:4}{r['s']:6}{r['calls']:6}{r['tris']:8}{r['prog']:5}{r['sh']:4}{r['cast']:5}{r['o']:4}{r['trN']:5}{r['trCov']:6} {r['run']:5}{r['frm']:6}{r['rnd']:7}{r['kb']:8}")
# 最重的場景：依 draw call（同分看三角形）
print('\n== 最重的場景（draw call）')
for r in sorted(rows, key=lambda r: (-r['calls'], -r['tris']))[:TOP * 2]:
    print(r['hq'], r['lv'], r['v'], r['s'], r['calls'], r['tris'], 'top', r['topCalls'], 'tris', r['topTris'], 'tr', r['topTr'])
print('\n== 最重的場景（三角形）')
for r in sorted(rows, key=lambda r: -r['tris'])[:TOP]:
    print(r['hq'], r['lv'], r['v'], r['s'], r['calls'], r['tris'], 'tris', r['topTris'])
if nfr:
    print(f'\n== JS self（ms／幀，{nfr} 幀）')
    for k, ms in selfT.most_common(30): print(f'  {ms / nfr:6.3f}  {k}')
    print('\n== JS total（ms／幀，不含包裝）')
    for k, ms in totT.most_common(30): print(f'  {ms / nfr:6.3f}  {k}')
    print('\n== 配置（KB／幀）')
    for k, kb in heapT.most_common(20): print(f'  {kb / nfr:6.1f}  {k}')
