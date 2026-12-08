# [1.4-MOVE] 改前／改後對照圖（每張 ≤1080×1920、直式、繁中）＋效能表
# 用法：python3 tools/move/compose.py  （截圖在 tools/work/move/shots/before|after/<hq>_<場景>.png，數字在 tools/work/move/*.json）
import os, sys, json
os.environ.setdefault('OUT14', '/home/claude/out14/look/after')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bear14'))
from board import *  # noqa
SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'move', 'shots')
WK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'move')
GAP = 6; PW = (W - GAP) // 2
ORA = (196, 98, 24); BLU = (30, 90, 170)

def shot(tag, fn): return Image.open(os.path.join(SH, tag, fn)).convert('RGB')
def panel(tag, fn, h, cy=.5, cap=None):
    im = crop_h(fitw(shot(tag, fn), PW), h, cy)
    if cap: tag_(im, cap)
    return im
def tag_(im, txt): return tag(im, txt, 30, (150, 40, 36) if txt.startswith('改前') else (28, 120, 80), (10, 10))
def label(txt, sub=''):
    im = Image.new('RGB', (W, 58), BG); d = ImageDraw.Draw(im)
    d.rectangle([PAD - 14, 14, PAD - 6, 46], fill=NAVY); d.text((PAD, 8), txt, font=font(34), fill=INK)
    if sub:
        x = PAD + d.textlength(txt, font=font(34)) + 18; d.text((x, 16), sub, font=font(25, 'Regular'), fill=SUB)
    return im
def pair(fn, h, cy=.5, hqb='on', hqa='on', cyb=None):
    a = panel('before', f'{hqb}_{fn}.png', h, cyb if cyb is not None else cy, '改前'); b = panel('after', f'{hqa}_{fn}.png', h, cy, '改後')
    im = Image.new('RGB', (W, h), BG); im.paste(a, (0, 0)); im.paste(b, (PW + GAP, 0)); return im
def fig(name, t1, t2, rows, notes, k=1.0):
    parts = [title_bar(t1, t2)]
    for r in rows: parts += [label(*r[0]), pair(r[1], int(r[2] * k), *r[3:])]
    parts += [Image.new('RGB', (W, 8), BG), textrows(notes, 29), foot()]
    im = stack(parts)
    if im.height > MAXH:   # 太高：每列等比例縮矮再排一次
        over = im.height - MAXH; tot = sum(r[2] for r in rows) * k
        return fig(name, t1, t2, rows, notes, k * (tot - over - 2) / tot)
    save(im, name)

def U(tag, hq):
    try: return json.load(open(os.path.join(WK, f'unit_{tag}_{hq}.json')))
    except Exception: return {}

def perf_fig():
    # 單一物件場景（整個畫面的 draw call，QL0 白天）＋各關平均（perf_all）
    names = [('train_rules', '火車・規則關（2 節）'), ('train_kyoto', '火車・京都（1 節）'), ('bike_kyoto', '腳踏車・京都 3 台'), ('bike_rules', '腳踏車・規則關'),
             ('rick_kyoto', '人力車＋車夫'), ('bus_kyoto', '公車（京都）'), ('truck_kyoto', '貨車（京都）'), ('car_rules', '規則關的車')]
    hqs = [('off', '標準'), ('on', '高畫質'), ('ultra', '極高')]
    B = {q: U('before', q) for q, _ in hqs}; A = {q: U('after', q) for q, _ in hqs}
    im = Image.new('RGB', (W, 1700), BG); d = ImageDraw.Draw(im); y = 14
    d.text((PAD, y), '整個畫面的 draw call（改前 → 改後，白天、陰影圖每幀更新）', font=font(30), fill=INK); y += 52
    cx = [PAD, 400, 630, 860]; f = font(27, 'Regular'); fb = font(27)
    for i, (_, t) in enumerate(hqs): d.text((cx[i + 1], y), t, font=fb, fill=SUB)
    y += 42
    for k, t in names:
        d.text((cx[0], y), t, font=f, fill=INK)
        for i, (q, _) in enumerate(hqs):
            b = B[q].get(k + '@ql0'); a = A[q].get(k + '@ql0')
            if not b or not a: continue
            x0, x1 = b['tot'][0], a['tot'][0]; col = GRN if x1 < x0 else INK if x1 == x0 else RED
            d.text((cx[i + 1], y), f'{x0} → {x1}', font=fb, fill=col)
        y += 44
    y += 10
    d.text((PAD, y), '這個東西本身（主畫面＋陰影 pass）', font=font(30), fill=INK); y += 52
    rows = []
    for k, t in names:
        r = []
        for q, _ in hqs:
            b = B[q].get(k + '@ql0'); a = A[q].get(k + '@ql0')
            if not b or not a: r.append(''); continue
            bc = b['acc']['m'] + b['acc']['s']; ac = a['acc']['m'] + a['acc']['s']
            r.append(f"{bc} → {ac} call")
        rows.append((t, r))
    for i, (_, t) in enumerate(hqs): d.text((cx[i + 1], y), t, font=fb, fill=SUB)
    y += 42
    for t, r in rows:
        d.text((cx[0], y), t, font=f, fill=INK)
        for i, v in enumerate(r): d.text((cx[i + 1], y), v, font=f, fill=INK)
        y += 44
    y += 10
    P = {}
    for tag in ['move_before_off', 'move_after_off', 'move_before_on', 'move_after_on', 'move_before_ultra', 'move_after_ultra']:
        try: P[tag] = json.load(open(os.path.join(WK, '..', 'hq2_shots', 'perf', tag + '.json')))
        except Exception: P[tag] = {}
    LV = [('rules', '規則關'), ('kyoto', '京都'), ('fuji', '富士'), ('free', '自由練習'), ('endless', '無限雪路'), ('karuizawa', '輕井澤'), ('sapporo', '札幌'), ('city', '市區'), ('citysnow', '市區大雪')]
    if P['move_before_off']:
        d.text((PAD, y), '各關平均（perf_all，改前 → 改後）', font=font(30), fill=INK); y += 52
        cz = [PAD, 300, 500, 720, 900]
        for i, t in enumerate(['標準 call', '標準 三角形', '高畫質 call', '極高 call']): d.text((cz[i + 1], y), t, font=font(25), fill=SUB)
        y += 42
        for k, t in LV:
            if k not in P['move_before_off']: continue
            d.text((cz[0], y), t, font=f, fill=INK)
            for i, (q, kind) in enumerate([('off', 'c'), ('off', 't'), ('on', 'c'), ('ultra', 'c')]):
                b = P['move_before_' + q].get(k); a = P['move_after_' + q].get(k)
                if not b or not a: continue
                if kind == 'c':
                    col = GRN if a['callsAvg'] < b['callsAvg'] else INK if a['callsAvg'] == b['callsAvg'] else RED
                    d.text((cz[i + 1], y), f"{b['callsAvg']} → {a['callsAvg']}", font=fb, fill=col)
                else:
                    d.text((cz[i + 1], y + 2), f"{b['trisAvg']/1000:.0f}k → {a['trisAvg']/1000:.0f}k", font=font(25, 'Regular'), fill=SUB)
            y += 44
    im = im.crop((0, 0, W, y + 10))
    notes = textrows(['綠色＝變少、黑色＝一樣、紅色＝變多。三角形只在這些東西出現時增加（火車、腳踏車、人力車的新模型）。',
                      '單一物件：火車原本 8–9 個網格、規則關腳踏車 8 個 → 都變 1 個（＋影子）；公車、貨車、車子投影取代暗影（淨 0）。'], 27)
    save(stack([title_bar('⑤ 效能數字：改前／改後', 'draw call 與三角形（swiftshader 量的，數字只看相對變化）'), im, notes, foot()]), 'MOVE_5_效能.png')

def ground_fig():
    # 補：腳踏車柔影貼在實際地面上（改前＝回報時的固定高度：代理 y＋3.5 cm；改後＝射線取地面高度）
    rows = [(('規則關・路口鋪面（從上面看）', '鋪面比路面高 6 cm，改前被蓋住'), 'gr_rules_640t', 420, .45), (('規則關・雪地', ''), 'gr_rules_snow', 400, .6), (('京都・柏油', ''), 'gr_kyoto', 400, .55)]
    parts = [title_bar('②b 腳踏車柔影：貼在實際地面', '改前：代理高度＋3.5 cm；改後：射線取實際地面（含鋪面、雪層）＋3 cm')]
    for (t, sub), fn, h, cy in rows:
        a = crop_h(fitw(shot('v1b', f'on_{fn}.png'), PW), h, cy); tag_(a, '改前'); b = crop_h(fitw(shot('v2', f'on_{fn}.png'), PW), h, cy); tag_(b, '改後')
        im = Image.new('RGB', (W, h), BG); im.paste(a, (0, 0)); im.paste(b, (PW + GAP, 0)); parts += [label(t, sub), im]
    parts += [textrows(['每台每移動 0.5 m 或過 1 秒才重打一次射線（不算會動的 NPC），draw call 不變（柔影還是併在路人的柔影裡）。'], 28), foot()]
    save(stack(parts), 'MOVE_2b_雪地柔影.png')

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'perf': perf_fig(); sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == 'ground': ground_fig(); sys.exit()
    fig('MOVE_1_火車.png', '① 平交道的火車：改前／改後', '原創通勤電車（一般關 2 節、京都 1 節小型車）；1 個網格＋地面影子',
        [(('近看・一般關 2 節', '高畫質'), 'tr_rules_near', 430, .45),
         (('近看・京都 1 節小型電車', '高畫質'), 'tr_ky_near', 430, .45),
         (('遊戲中・京都平交道', '正常距離'), 'tr_ky_game', 400, .42)],
        ['車頭、前窗、方向幕、頭燈／尾燈、車門、側窗、轉向架、集電弓、冷氣、車底機器；配色是虛構的公司色（藍綠＋珊瑚色線、京都：青瓷色＋深藍綠＋銅色線）。',
         '標準：9 → 2 call（車身＋地面影子），約 1.1k 三角形；高畫質加玻璃反射、會轉的車輪、頭燈光暈；25 m 內真投影。',
         '碰撞跟車身一致：2 節照原本（每節 19.5 m）；京都 1 節時不會撞到看不見的第 2 節。'])
    fig('MOVE_2_腳踏車.png', '② 腳踏車＋騎士：改前／改後', '全部合成 1 批（instanced）：踩踏、車輪在 shader 裡動；3 種騎士',
        [(('近看・京都窄巷', '高畫質：輻條輪、籃子'), 'bk_ky_near', 450, .3),
         (('規則關左轉的腳踏車', '標準畫質'), 'bk_rules_near', 430, .55, 'off', 'off'),
         (('遊戲中・京都窄巷', '正常距離'), 'bk_ky_game', 380, .42)],
        ['騎士照人形系統的畫法（頭、髮色、外套配色）；媽媽車（前籃、兒童座椅）、學生（安全帽、後背包）、觀光租借車（亮色車架）。',
         '京都 3 台、富士 1 台、規則關 1 台全部 1 個 draw call；標準每台約 740 三角形、高畫質約 2.4k（規則關原本 8 call 的細桿人一起換掉）。',
         '影子：柔影併進路人的柔影（0 call）、往太陽反方向偏；極高最近 2 台 25 m 內真投影。碰撞、事件照舊（原物件當代理）。'])
    fig('MOVE_3_車影.png', '③ 車影：改前／改後', '公車、貨車、規則關／一般關的車、火車接上真影子（跟玩家車一樣）',
        [(('京都公車', '白天、25 m 內：影子落在人行道'), 'sh_bus', 360, .5),
         (('規則關的車', '白天、25 m 內'), 'sh_rules_car', 360, .5),
         (('平交道的火車', '白天'), 'tr_side', 360, .5),
         (('手機降級（陰影圖降頻 QL1）', '太陽方向的地面影子'), 'sh_rules_car_ql1', 330, .5)],
        ['25 m 內真陰影、手機降級時改成太陽方向的地面影子、遠處和夜裡用原本的暗影（規則同玩家車、車流）。',
         '只讓車身那 1 個網格投影，取代暗影的 1 個 call：標準、高畫質淨 0 call。'])
    fig('MOVE_4_人力車.png', '④ 人力車＋車夫：改前／改後', '車身重做（輻條車輪、折疊車篷、梶棒放地上等客人）；車夫改用人形系統',
        [(('近看', '高畫質'), 'rk_near', 470, .5),
         (('近看', '標準畫質'), 'rk_near', 420, .5, 'off', 'off'),
         (('遊戲中・渡月橋北詰', '正常距離'), 'rk_game', 380, .42)],
        ['車夫：人形系統的深色衣、柔影、造型變化；站在梶棒前，偶爾左右走兩步招呼客人，站著時轉頭看車。',
         '人力車車身：標準約 0.8k、高畫質約 2.2k 三角形（1 個 call）；車夫跟路人同一批 draw call（0 call）。碰撞盒照舊（車身、車夫都在盒子裡）。'])
    perf_fig()
