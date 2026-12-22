# [1.6.1-BIG] 大型車與二輪升級：改前／改後對照（手機直式 ≤1080×1920，繁中）→ /home/claude/out161/big/
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ['OUT14'] = os.environ.get('OUT161', '/home/claude/out161/big')
import board
from board import *
from PIL import Image
board.DATE = '2026-12-22'
RAW = os.path.join(HERE, '..', 'work', 'big161')
def ld(tag, n): return Image.open(os.path.join(RAW, tag, n + '.png')).convert('RGB')
def tri(k):
    try: return json.load(open(os.path.join(RAW, 'tris_on.json')))[k]
    except Exception: return None
def pair(n, label, h=318, cy=.52, nb=None):
    a = crop_h(fitw(ld('before', nb or n), 537), h, cy); b = crop_h(fitw(ld('after', n), 537), h, cy)
    return stack([row([tag(a, '改前', 26, (120, 124, 130)), tag(b, '改後', 26, (34, 140, 96))]), lab(label)])
def lab(t):
    im = Image.new('RGB', (W, 50), BG); ImageDraw.Draw(im).text((PAD, 6), t, font=font(30), fill=INK); return im
from PIL import ImageDraw
def fmt(k):
    t = tri(k); return format(t['tot'], ',') if isinstance(t, dict) else '—'
def mid(k):
    t = tri(k); return format(t, ',') if isinstance(t, int) else '—'
im = stack([title_bar('大型車升級：貨車（改前／改後）', '遊戲引擎實際渲染｜駕駛艙用跟救護車同一套參數化車殼'),
            pair('truck4_f', '4t 箱型貨車：圓角駕駛艙、大型後照鏡、保險桿上大燈、側護欄、油箱'),
            pair('truck4_r', '貨箱後門閂桿與鉸鏈、組合尾燈、後輪雙胎、擋泥板'),
            pair('truck10_f', '10t 大貨車：三軸、琥珀色示廓燈、遮陽板'),
            pair('truck2_f', '2t 箱型貨車（一般駕駛關的慢車）：比例、車燈、補助鏡'),
            textrows(['三角形（近景／中距離）：4t %s／%s、10t %s／%s、2t %s／%s；遠景約 200。中距離 38 m 起、遠景 110 m 起換簡化模型（同一車型共用幾何）。' % (fmt('t42'), mid('t4mid'), fmt('t102'), mid('t10mid'), fmt('t22'), mid('t2mid')),
                      '文字只有「地域配送」「長距離輸送」「安全運転」等一般字；車牌虛構；原創車形，不像任何真實車款。'], 26), foot()], 4)
save(im, '1_貨車_改前改後.png')
im = stack([title_bar('大型車升級：巴士（改前／改後）', '路線巴士（市區大雪、京都）＋觀光巴士（富士、日光、箱根）'),
            pair('bus_f', '路線巴士：大擋風玻璃、LED 行先「駅前」、摺疊車門、兔耳後照鏡'),
            pair('bus_r', '後面：直立尾燈、引擎百葉、後窗、高位煞車燈'),
            pair('busnikko_f', '觀光巴士：酒紅＋金色斜線（原創）、「貸切」牌、只有前門'),
            pair('buskyoto_s', '側面：車窗一整排、乘車口／降車口標示、後輪雙胎', 300, .55),
            textrows(['三角形（近景／中距離／遠景）：路線巴士 %s／%s、觀光巴士 %s／%s。每台近景 9 個 draw call。' % (fmt('bus2'), mid('busmid'), fmt('coach2'), mid('coachmid')),
                      '原創塗裝與文字，沒有任何真實巴士公司名稱或標誌。'], 26), foot()], 4)
save(im, '2_巴士_改前改後.png')
im = stack([title_bar('大型車升級：除雪車與撒鹽車（改前／改後）', '冬天路線的作業車；黃燈、噴雪粒子、碰撞範圍都不變'),
            pair('plow_f', '除雪車：曲面斜置除雪板（背面補強肋）、連接架、側翼板、車頂燈架'),
            pair('plow_r', '後面：黃黑斜紋、傾卸斗補強肋、積雪、三軸雪鏈輪胎'),
            pair('salt_f', '撒鹽車：V 形散布斗、斗裡的鹽、「凍結防止剤散布車」'),
            pair('salt_r', '後方旋轉散布盤、尾燈、擋泥簾'),
            textrows(['三角形（近景／中距離）：除雪車 %s／%s、撒鹽車 %s／%s；跟在後面 50 m 是常見畫面，所以這兩台 60 m 內都用近景模型。' % (fmt('plow2'), mid('plowmid'), fmt('salt2'), mid('saltmid'))], 26), foot()], 4)
save(im, '3_除雪車撒鹽車_改前改後.png')
im = stack([title_bar('二輪升級：腳踏車、路邊機車（改前／改後）', '騎士人形另一組在改，這裡只改車體'),
            pair('bike_f', '腳踏車：成形坐墊、煞車把手與線、車鈴、後輪鎖、立架、32 根輻條', 330, .6),
            pair('moto_okinawa', '路邊速克達（沖繩）：原本是幾個方塊 → 圓弧斷面車殼、垂直路邊並排', 248, .5),
            pair('moto_okinawa2', '另一個角度：圓弧前擋板、把手罩＋圓頭燈、坐墊、輪子、後照鏡', 248, .5),
            pair('bike_s', '腳踏車另一側：鏈條、立架、後反光片', 318, .6),
            foot()], 4)
save(im, '4_二輪_改前改後.png')
# 5：電車
try:
    tr = json.load(open(os.path.join(RAW, 'tr_tris.json')))
except Exception:
    tr = {}
def tt(k):
    a = tr.get('after', {}).get(k); b = tr.get('before', {}).get(k)
    return ('%s → %s' % (format(b, ','), format(a, ','))) if a and b else '—'
im = stack([title_bar('電車升級（改前／改後）', '平交道電車、箱根登山電車、京都小電車｜70 m 內高細節，遠處用原本模型'),
            pair('tr_emu_f', '通勤電車：圓弧車頭、窗框、雨刷、排障器、連結器、扶手'),
            pair('tr_emu_s', '側面：立體車門框、轉向架軸箱與煞車缸、車底機器散熱肋'),
            pair('tr_hk_f', '箱根登山電車：原創深梅紫＋象牙白窗帶＋金線（換掉原本的深綠）'),
            pair('tr_tram_f', '京都小電車：圓弧車頭；屋頂集電弓加底框與羊角、圓角冷氣'),
            textrows(['三角形（改前 → 改後近景）：通勤電車 2 節 %s、京都小電車 %s。只有鏡頭 70 m 內才用近景，遠處跟原本一樣。' % (tt('tr_emu'), tt('tr_tram')),
                      '塗裝、車號、標示都是原創，不像任何真實鐵道公司。'], 26), foot()], 4)
save(im, '5_電車_改前改後.png')
