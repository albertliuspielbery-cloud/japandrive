# [1.4-BEAR] 熊的設計圖（手機直式，每張 ≤1080×1920）
# 用法：python3 tools/bear14/compose.py（輸出 /home/claude/out14/models，OUT14= 可改）；讀 tools/work/bear14/（shots.js 的輸出）
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from board import *
RAW = os.path.join(HERE, '..', 'work', 'bear14')
TRI = json.load(open(os.path.join(RAW, 'info.json')))
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')

def species(sp, n, t2, lines, fn):
    side = tag(crop_h(fitw(ld(f'studio_{sp}_side'), W), 400, .5), '側面（高畫質）')
    lo = fitw(ld(f'studio_{sp}_lo_side'), 330); lo = lo.crop((0, int(lo.height * .2), 330, int(lo.height * .8)))
    side.paste(lo, (W - 330 - 14, 400 - lo.height - 12)); ImageDraw.Draw(side).rectangle([W - 344, 400 - lo.height - 12, W - 14, 388], outline=(255, 255, 255), width=3)
    tag(side, '標準畫質', 24, (60, 66, 76), (W - 330 - 6, 400 - lo.height - 6))
    fr = row([tag(crop_h(fitw(ld(f'studio_{sp}_front'), 1600), 900, .5).resize((800, 450)), '正面', 30), tag(crop_h(fitw(ld(f'studio_{sp}_q34'), 1600), 900, .5).resize((800, 450)), '斜前方', 30)])
    rd = tag(fitw(ld(f'{sp}_close'), W), '在路上：橫越車道（遊戲畫面）')
    tri = f"高畫質約 {TRI[sp]:,} 三角形、標準畫質約 {TRI[sp + '_lo']:,} 三角形，模型各 1 個 draw call（另有地面圓影，跟鹿一樣）"
    im = stack([title_bar(n, t2), side, fr, rd, textrows(lines + [tri], 29), foot()], 8)
    save(im, fn)

species('higuma', '熊①：ヒグマ（北海道的棕熊）', '設計圖｜遊戲引擎渲染（three.js＋遊戲材質）｜原創模型',
 ['只在北海道：成獸身長約 1.9 m、肩高約 1.1 m。肩膀隆起（肩峰）、額頭到口鼻凹進去（凹臉）、耳朵小而圓、前腳淺色長爪。',
  '毛色深咖啡、背上毛尖偏金褐色，腿顏色較深；毛的邊緣做成不平整（看起來是毛不是塑膠）。',
  '會走路（四腳交替、身體上下晃）、轉頭看車；夜裡車燈照到眼睛會反光。'], '熊1_ヒグマ_設計圖.png')
species('tsuki', '熊②：ツキノワグマ（本州的亞洲黑熊）', '設計圖｜遊戲引擎渲染（three.js＋遊戲材質）｜原創模型',
 ['本州山區：身長約 1.4 m、肩高約 0.75 m，比ヒグマ小一圈；背比較平、耳朵大而圓、口鼻淺褐色。',
  '全身黑毛，胸前一道白色月牙紋（ツキノワ＝月之輪），從正面最明顯。',
  '動作和眼睛反光跟ヒグマ相同（共用一套動作）。'], '熊2_ツキノワグマ_設計圖.png')

# ③ 出現路線＋警告牌＋教練提示
def table(rows, cols, size=27):
    f = font(size, 'Regular'); fb = font(size); im = Image.new('RGB', (W, 3000), BG); d = ImageDraw.Draw(im); y = 0
    xs = [PAD];
    for c in cols[:-1]: xs.append(xs[-1] + c)
    for ri, r in enumerate(rows):
        hs = []
        for ci, cell in enumerate(r):
            maxw = (cols[ci] if ci < len(cols) and cols[ci] else W - xs[ci] - PAD) - 14
            hs.append(len(wrap(d, cell, f, maxw)))
        h = max(hs) * int(size * 1.36) + 14
        if ri == 0: d.rectangle([PAD - 8, y, W - PAD + 8, y + h], fill=NAVY)
        elif ri % 2 == 0: d.rectangle([PAD - 8, y, W - PAD + 8, y + h], fill=(232, 234, 238))
        for ci, cell in enumerate(r):
            maxw = (cols[ci] if ci < len(cols) and cols[ci] else W - xs[ci] - PAD) - 14; yy = y + 7
            col = (255, 255, 255) if ri == 0 else (RED if cell.startswith('不放') else INK)
            for l in wrap(d, cell, fb if (ri == 0 or ci == 0) else f, maxw): d.text((xs[ci], yy), l, font=fb if (ri == 0 or ci == 0) else f, fill=col); yy += int(size * 1.36)
        y += h
    return im.crop((0, 0, W, y + 6))
sd0 = Image.open(os.path.join(RAW, 'studio_sign_diamond.png')).convert('RGBA').resize((210, 210)); sd = Image.new('RGBA', (210, 210), BG + (255,)); sd.alpha_composite(sd0); sd = sd.convert('RGB'); sb = ld('studio_sign_board').resize((200, 250))
signs = Image.new('RGB', (W, 272), BG); d = ImageDraw.Draw(signs)
signs.paste(sd, (PAD, 20)); signs.paste(sb, (PAD + 250, 14))
d.text((PAD + 480, 24), '路邊警告牌（原創圖樣）', font=font(32), fill=INK)
for i, l in enumerate(['左：菱形警戒標誌＋副牌「クマ注意」', '右：自治體式看板「クマ出没注意！」', '　白底紅框、原創熊剪影、「車から降りないで」', '放在熊出沒路段前約 150 m']):
    d.text((PAD + 480, 76 + i * 46), l, font=font(25, 'Regular'), fill=SUB)
rows = [['路線', '熊', '放在哪一段', '機率'],
 ['旭川 → 美瑛・富良野', 'ヒグマ', '國道 237 號丘陵到林帶的那段（鹿之後、地吹雪之前）；市區不放', '約 3 成'],
 ['新千歲 → 札幌', '不放', '石狩平原的國道與市區', '—'],
 ['名古屋 → 白川鄉', 'ツキノワ', '白川郷 IC 下來後的山路彎道；高速公路、隧道、合掌村內不放', '約 3 成'],
 ['成田 → 輕井澤', 'ツキノワ', '下交流道後、進輕井澤市區前的森林路段；高速公路不放', '約 3 成'],
 ['山路大雪：碓氷', 'ツキノワ', '後半下坡前的山路（避開卡在坡上的貨車）', '約 2.5 成'],
 ['東京 → 富士山・河口湖', 'ツキノワ', '最後往展望台的紅葉山路（秋天是熊最常出沒的季節）', '約 4 成'],
 ['無限自駕路（其他季節）', '依地區', '北海道＝ヒグマ、中部＝ツキノワ；只在山路／郊外，小鎮不放', '每趟最多 1 次'],
 ['無限雪路（北海道冬）', 'ヒグマ', '郊外路段；鹿照舊', '每 5 km 最多 1 次'],
 ['沖繩、九州、所有高速公路、市區、教學關、練習場', '不放', '沖繩沒有熊；九州的熊環境省已判定滅絕（2012）', '—']]
tb = table(rows, [290, 120, 440, 0], 26)
note = textrows(['※ 冬季路線（美瑛、白川鄉、輕井澤、碓氷）：熊 12～3 月大多在冬眠，近年初冬也有出沒新聞 → 冬天要不要放、機率多少，請使用者決定。'], 25, RED, 1.36, '')
coach = textrows([
 '熊出現：「前方有熊！放慢速度，不要停下來看，保持距離」',
 '很近時：「別按喇叭、別下車：熊受刺激可能衝過來。待在車裡，等牠離開再慢慢開走」',
 '撞到：「撞到熊了」→ 講評「不要下車查看；開雙黃燈，移到安全的地方打 110」',
 '評分（比照鹿）：看到熊後有沒有提早減速、有沒有停太近；遊戲沒有玩家喇叭鍵，「別按喇叭」放在提示和題庫。',
 '依據：環境省釧路自然環境事務所「從車上看到熊，絕對不要下車，迅速離開」；北海道ヒグマ對策室「按喇叭刺激熊很危險、別停車觀看」；秋田縣警「不要大聲、不要轉身跑」。'], 26)
hdr = lambda t: (lambda im: (ImageDraw.Draw(im).text((PAD, 8), t, font=font(34), fill=NAVY), im)[1])(Image.new('RGB', (W, 58), BG))
im = stack([title_bar('熊③：出現路線、警告牌、教練提示', '出現頻率比鹿低（鹿＝每趟都有）；只放在山區、森林路段'), signs, hdr('出現路線（寫實分布）'), tb, note, hdr('教練提示（日本官方建議）'), coach, foot()], 6)
save(im, '熊3_路線_警告牌_提示.png')
