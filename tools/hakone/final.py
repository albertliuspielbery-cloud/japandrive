# [1.6-HAKONE] 完成圖（直式 1080×1920，繁中）→ /home/claude/out16/hak/final/
# 用法：先 flock … node tools/hakone/shots.js g on 390x844 G1,G2,G3,G4,G5,G6（正式關卡），tmap13 用 SHOT=tools/work/hakone/map 存地圖，thakone 存 tools/work/hakone/drive.json；再 python3 tools/hakone/final.py
import os, json, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import compose as C
from PIL import Image
C.OUT = os.environ.get('OUT', '/home/claude/out16/hak/final'); os.makedirs(C.OUT, exist_ok=True)
C.FOOT = '完成畫面・2026-12-17・星光工作室 Starlight Studio 原創設計（日本自駕道場）'
W = C.W
def two(fname, title, sub, panels, items):
    C.proto(fname, title, sub, panels, items)
two('01_溫泉街與髮夾彎.png', '箱根：溫泉街與髮夾彎', '1.6 新路線「箱根湯本 → 芦ノ湖」｜冬天清晨、無雪｜遊戲畫面（高畫質）',
    [('g_on_G1.png', '湯本：斑馬線的行人'), ('g_on_G2.png', '大平台：對向巴士轉彎')],
    ['溫泉街速限 30，斑馬線有人就停（紅燈前有車在等）。',
     '國道 1 號是雙向道：對向的登山巴士轉彎會壓過中線，教練示範在彎前停住等它轉完；開進彎裡會被扣分。',
     '巴士出現時對向車流會跟在後面，不會和巴士重疊。'])
two('02_平交道與看板.png', '箱根：平交道與電光看板', '小涌谷平交道（原創配色 2 節登山小電車）｜芦之湯「すべり止め必要」',
    [('g_on_G3.png', '小涌谷：登山小電車通過'), ('g_on_G5.png', '看板「すべり止め必要」')],
    ['警報響、柵欄放下，停在停止線前等電車過；電車是深綠＋象牙白＋金線的原創配色。',
     '平交道過去就在塞車：對面沒空間時要在停止線前等，開進去會被扣分（不能停在軌道上）。',
     '電光看板「すべり止め必要」：前面清晨背陰處結冰，夏季胎要很慢。'])
two('03_結冰與芦ノ湖.png', '箱根：結冰路面與芦ノ湖', '芦之湯的背陰處結冰（路面發白）｜元箱根湖畔，對岸是富士山',
    [('g_on_G6.png', '芦之湯：背陰處結冰'), ('g_on_G4.png', '芦ノ湖畔：對岸的富士山')],
    ['冬天但沒有雪：沒有北海道那種雪牆，路面大多是乾的，只有清晨背陰處結冰（儀表顯示「結霜」）。',
     '湖畔是「駐停車禁止」：看到富士山也不能停在路上拍照，終點是湖畔停車場。',
     '空氣比日光、富士清，遠處看得到外輪山的山坡（原型的白色破綻已修）。'])
# 4 地圖＋成績
im, g = C.page('箱根：地圖圖釘與成績', '關卡地圖多一個「箱根 冬」圖釘（引線指回箱根）｜教練示範拿 A 的成績')
mp = Image.open(os.path.join(C.HERE, '..', 'work', 'hakone', 'map', 'zh_393x852_graded.png')).convert('RGB')
mp = mp.crop((0, 40, mp.size[0], 880)); sw = 1000; sh = int(mp.size[1] * sw / mp.size[0]); mp = mp.resize((sw, sh), Image.LANCZOS); im.paste(mp, (40, 160))
y = 160 + sh + 24
try:
    d = json.load(open(os.path.join(C.HERE, '..', 'work', 'hakone', 'drive.json')))
    lines = [l for l in d.get('lines', []) if '簡化模型' not in l][:9]
    g.text((40, y), '成績：A（教練示範，約 %d 秒）' % d.get('t', 0), font=C.font(40), fill=C.ACC); y += 64
    C.bullets(g, lines, 36, y, W - 60, C.font(28, 'Medium'), gap=2)
except Exception as e:
    print('no drive.json', e)
im.save(os.path.join(C.OUT, '04_地圖與成績.png')); print('04')
