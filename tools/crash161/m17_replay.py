# [1.6.1-CRASH] 給整合版：重播時被撞的人到撞擊那一刻才坐下（[1.7-MERGE] 的 M17.dn 記時間）＋ tmerge17 的字樣（騎腳踏車的人＝「撞到人」）
# 用法：python3 tools/crash161/m17_replay.py <整合版資料夾>，再跑該資料夾的 python3 tools/m17/merge17.py block。每一處都要剛好找到一次，已經改過就不動。
import os, sys
R = sys.argv[1]
def edit(f, pairs):
    p = os.path.join(R, f); s = open(p, encoding='utf8').read()
    for a, b in pairs:
        if b in s: print('已經改過', f, b[:40]); continue
        assert s.count(a) == 1, (f, s.count(a), a); s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s); print('ok', f)
edit('tools/m17/merge17_block.js', [
    ('dn:new Set()', 'dn:new Map()'),
    ('if(b&&!b.down)M17.dn.add(b.key);', 'if(b&&!b.down)M17.dn.set(b.key,stats.t);'),
    ('&&M17.dn.has(a.key))', '&&M17.dn.has(a.key)&&c161After(M17.dn.get(a.key)))'),
    # 站著等的人（V23C.stat）每幀用同一筆紀錄：設了 down、挪過位置沒人還原 → 重播、拖回車道後還坐著。每幀先還原，再照時間決定
    ('v23Gather=function(){const out=_g.apply(this,arguments);if(M17.dn.size)try{', 'v23Gather=function(){const out=_g.apply(this,arguments),W=V23C.stat;if(W)for(const a of W)if(a.m17){a.x=a.m17[0];a.z=a.m17[1];a.down=false;a.m17=null;}if(M17.dn.size)try{'),
    ('{a.down=true;pplDownPrep(a);PPL.downs.push(a);}}catch(e){m17Log(e,', '{if(W&&W.includes(a))a.m17=[a.x,a.z];a.down=true;pplDownPrep(a);PPL.downs.push(a);}}catch(e){m17Log(e,')])
edit('tools/suites/tmerge17.js', [('b.soft>0&&/行人/.test(b.banTxt),b);', 'b.soft>0&&/撞到人/.test(b.banTxt),b);')])
