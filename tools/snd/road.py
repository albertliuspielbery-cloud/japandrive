# [1.3-SND] 整車錄音（tools/snd/road.js）的改前／改後對照：各段音量、引擎對路噪、高頻比例、效果音比背景大多少；
# 輸出手機能播的 m4a（每個檔案＝改前 → 1 秒靜音 → 改後）與直式頻譜對照圖
# 用法：python3 tools/snd/road.py <改前資料夾> <改後資料夾> <輸出資料夾>
import sys, os, json, subprocess, numpy as np
from scipy import signal
BEF, AFT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
SR = 44100
CARS = os.environ.get('CARS', 'prius,yaris,alphard,hiace').split(',')
SURFS = os.environ.get('SURFS', 'dry,snow').split(',')
NAME = {'prius': '油電轎車 prius', 'yaris': '小型休旅 yaris', 'alphard': '大型保母車 alphard', 'hiace': '柴油廂型車 hiace',
        'aqua': '小型油電 aqua', 'kei': '輕自動車', 'fit': '小型掀背', 'forester': '四驅休旅', 'freed': 'freed', 'sienta': 'sienta', 'noah': 'noah', 'serena': 'serena'}
SN = {'dry': '乾路', 'snow': '雪路', 'wet': '濕路', 'ice': '冰面', 'gravel': '碎石'}
SEG = {'怠速': (.3, 1.4), '加速40-60': (3.6, 4.9), '巡航60': (6.0, 8.9), '鬆油門': (9.6, 11.6)}


def load(d, n):
    p = os.path.join(d, n + '.f32')
    return np.fromfile(p, dtype=np.float32).astype(np.float64) if os.path.exists(p) else None


def seg(x, a, b): return x[int(a * SR):int(b * SR)]
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


def band(x, lo, hi):
    sos = signal.butter(4, [lo, hi], btype='band', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def hf(x):  # 2.5 kHz 以上占全部（80 Hz 以上）能量的比例（dB）
    f, P = signal.welch(x, SR, nperseg=4096); return 10 * np.log10(P[f >= 2500].sum() / (P[f >= 80].sum() + 1e-20) + 1e-12)


L = []
L.append('## 各段音量（整體 RMS dBFS，改前 → 改後）')
L.append('| 車 | 路面 | ' + ' | '.join(SEG) + ' | 加速 − 巡航 |')
L.append('|---|---|' + '---|' * (len(SEG) + 1))
for c in CARS:
    for s in SURFS:
        b, a = load(BEF, f'{c}_{s}'), load(AFT, f'{c}_{s}')
        if b is None or a is None: continue
        cells = [f'{db(seg(b, *SEG[k])):.1f} → {db(seg(a, *SEG[k])):.1f}' for k in SEG]
        da = db(seg(a, *SEG['加速40-60'])) - db(seg(a, *SEG['巡航60'])); dbb = db(seg(b, *SEG['加速40-60'])) - db(seg(b, *SEG['巡航60']))
        L.append(f'| {NAME.get(c, c)} | {SN.get(s, s)} | ' + ' | '.join(cells) + f' | {dbb:.1f} → {da:.1f} |')
L.append('')
L.append('## 引擎 vs 路噪（改後，dB；正值＝引擎比路噪大）')
L.append('| 車 | 路面 | 怠速 | 加速40-60 | 巡航60 | 鬆油門 | 引擎高頻比例（≥2.5 kHz，加速）改前 → 改後 |')
L.append('|---|---|---|---|---|---|---|')
for c in CARS:
    for s in SURFS:
        e, r = load(AFT, f'{c}_{s}_eng'), load(AFT, f'{c}_{s}_road')
        if e is None or r is None: continue
        eb = load(BEF, f'{c}_{s}_eng')
        cells = [f'{db(seg(e, *SEG[k])) - db(seg(r, *SEG[k])):+.1f}' for k in SEG]
        h = f"{hf(seg(eb, *SEG['加速40-60'])):.1f} → {hf(seg(e, *SEG['加速40-60'])):.1f}" if eb is not None else f"— → {hf(seg(e, *SEG['加速40-60'])):.1f}"
        L.append(f'| {NAME.get(c, c)} | {SN.get(s, s)} | ' + ' | '.join(cells) + f' | {h} |')
# 效果音：只有效果音的那份（PART=fx，效果音跟車款、路面無關，用第一個找得到的），在自己頻帶裡比背景（巡航 60）大多少
# 改前背景＝改前整車；改後背景＝改後引擎＋路噪（效果音響時路噪壓低：撞擊／喇叭 ×0.5、盲點嗶聲／速度提示音 ×0.25）
FXW = [('撞擊（車）', 5.6, .35, 400, 3000, .5), ('對向車喇叭', 6.6, .4, 380, 2200, .5), ('盲點嗶聲', 7.6, .22, 1580, 1720, .25), ('速度提示音', 8.4, .28, 820, 1420, .25)]
fx = None
for c in CARS:
    for s in SURFS:
        if fx is None: fx = load(AFT, f'{c}_{s}_fx')
def pw(x): return np.mean(x ** 2) + 1e-20
rows = []
if fx is not None:
    for c in CARS:
        for s in SURFS:
            b, e, r = load(BEF, f'{c}_{s}'), load(AFT, f'{c}_{s}_eng'), load(AFT, f'{c}_{s}_road')
            if b is None or e is None or r is None: continue
            cells = []
            for nm, t0, du, lo, hi, dk in FXW:
                S = pw(seg(band(fx, lo, hi), t0, t0 + du))
                Nb = pw(seg(band(b, lo, hi), 6, 8.9)); Ne = pw(seg(band(e, lo, hi), 6, 8.9)); Nr = pw(seg(band(r, lo, hi), 6, 8.9))
                cells.append(f'{10*np.log10(S/Nb):+.0f} → {10*np.log10(S/(Ne+Nr)):+.0f} → {10*np.log10(S/(Ne+Nr*dk*dk)):+.0f}')
            rows.append(f'| {NAME.get(c, c)} | {SN.get(s, s)} | ' + ' | '.join(cells) + ' |')
if rows:
    L.append('')
    L.append('## 效果音在自己頻帶裡比背景大多少（dB，巡航 60 km/h）：改前 → 改後（沒壓低）→ 改後（效果音響時路噪壓低）')
    L.append('| 車 | 路面 | ' + ' | '.join(w[0] for w in FXW) + ' |'); L.append('|---|---|' + '---|' * len(FXW))
    L += rows
txt = '\n'.join(L); print(txt); open(os.path.join(OUT, 'road_table.md'), 'w').write(txt + '\n')

# m4a：改前 → 1 秒靜音 → 改後（同一個增益，保留改前改後的音量差）
for c in CARS:
    for s in SURFS:
        b, a = load(BEF, f'{c}_{s}'), load(AFT, f'{c}_{s}')
        if b is None or a is None: continue
        g = 0.9 / max(1e-9, np.abs(b).max(), np.abs(a).max())
        y = np.concatenate([b * g, np.zeros(SR), a * g]).astype(np.float32)
        raw = os.path.join(OUT, '_t.f32'); y.tofile(raw)
        fn = os.path.join(OUT, f'{c}_{SN.get(s, s)}_先改前_後改後.m4a')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', fn], check=True)
        os.remove(raw)

# 同一台車各路面（只有改後；改前沒有碎石，濕路／冰面幾乎聽不出差別）：乾路 → 濕路 → 雪路 → 冰面 → 碎石，中間 1 秒靜音
for c in CARS:
    xs = [(k, load(AFT, f'{c}_{k}')) for k in ('dry', 'wet', 'snow', 'ice', 'gravel')]
    xs = [(k, x) for k, x in xs if x is not None]
    if len(xs) < 4: continue
    g = 0.9 / max(np.abs(x).max() for k, x in xs)
    y = np.concatenate(sum([[x * g, np.zeros(SR)] for k, x in xs], [])[:-1]).astype(np.float32)
    raw = os.path.join(OUT, '_t.f32'); y.tofile(raw)
    fn = os.path.join(OUT, f'{c}_各路面_改後_依序' + ''.join(SN[k] for k, x in xs) + '.m4a')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', fn], check=True)
    os.remove(raw)

# 頻譜對照圖（直式，每種路面一張）：左改前、右改後
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc']:
    if os.path.exists(p): fm.fontManager.addfont(p)
plt.rcParams['font.family'] = ['Noto Sans CJK JP', 'Noto Sans CJK TC', 'sans-serif']
for s in SURFS:
    cs = [c for c in CARS if load(BEF, f'{c}_{s}') is not None and load(AFT, f'{c}_{s}') is not None]
    if not cs: continue
    fig, ax = plt.subplots(len(cs), 2, figsize=(9, 3.1 * len(cs) + 1.6), sharex=True, sharey=True)
    ax = np.atleast_2d(ax)
    Z = {}
    for c in cs:
        for j, d in enumerate((BEF, AFT)):
            f, t, S = signal.spectrogram(load(d, f'{c}_{s}'), SR, nperseg=2048, noverlap=1536)
            m = f <= 6000; Z[(c, j)] = (t, f[m], 10 * np.log10(S[m] + 1e-14))
    top = max(z[2].max() for z in Z.values())
    for i, c in enumerate(cs):
        for j in range(2):
            t, f, z = Z[(c, j)]; a = ax[i, j]
            a.pcolormesh(t, f / 1000, np.maximum(z, top - 70), vmin=top - 70, vmax=top, shading='auto', cmap='magma')
            for x in (1.5, 9): a.axvline(x, color='w', lw=.8, ls='--')
            a.set_yticks([0, 2, 4, 6]); a.tick_params(labelsize=12)
            if i == 0: a.set_title('改前' if j == 0 else '改後', fontsize=20, fontweight='bold')
            if j == 0: a.set_ylabel(NAME.get(c, c) + '\nkHz', fontsize=13)
    for j in range(2): ax[-1, j].set_xlabel('秒', fontsize=13)
    fig.suptitle(f'{SN.get(s, s)}：怠速 → 加速到 60 → 巡航 60 → 鬆油門\n（顏色越亮越大聲；虛線＝開始加速、鬆油門）', fontsize=17)
    fig.tight_layout(rect=(0, 0, 1, .97)); fig.savefig(os.path.join(OUT, f'頻譜對照_{SN.get(s, s)}.png'), dpi=110); plt.close(fig)
print('done', OUT)
