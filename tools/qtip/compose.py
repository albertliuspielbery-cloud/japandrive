# [1.3-QTIP] 畫質與流暢度提示：改前／改後對照圖＋方案總覽（直式、寬 1080、字大）
# 用法：python3 tools/qtip/compose.py [截圖資料夾＝tools/work/qtip] [輸出＝/home/claude/out13/qtip]
import sys, os
from PIL import Image, ImageDraw, ImageFont

SH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'work', 'qtip')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out13/qtip'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def F(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
BG, CARD, FG, MUT, Y, RED = '#0b131b', '#13202c', '#eef3f7', '#a9bccb', '#ffd100', '#ff6b5b'
W, M = 1080, 36

def P(tag, name): return os.path.join(SH, tag, name + '.png')
def wrap(d, text, font, width):
    lines, cur = [], ''
    for ch in text:
        if ch == '\n': lines.append(cur); cur = ''; continue
        if d.textlength(cur + ch, font=font) > width: lines.append(cur); cur = ch
        else: cur += ch
    if cur: lines.append(cur)
    return lines
def shot(path, w):
    im = Image.open(path).convert('RGB'); h = round(im.height * w / im.width)
    return im.resize((w, h), Image.LANCZOS)
def framed(im, color='#3a4b5a', r=22, bw=4):
    w, h = im.size
    out = Image.new('RGBA', (w + bw * 2, h + bw * 2), (0, 0, 0, 0))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    ImageDraw.Draw(out).rounded_rectangle((0, 0, w + bw * 2 - 1, h + bw * 2 - 1), r + bw, fill=color)
    out.paste(im, (bw, bw), m); return out
def tag(d, x, y, after):
    t = '改後' if after else '改前'; f = F(34); tw = d.textlength(t, font=f)
    d.rounded_rectangle((x, y, x + tw + 36, y + 54), 14, fill=Y if after else '#4a5866')
    d.text((x + 18, y + 4), t, font=f, fill='#111' if after else 'white')
    return tw + 36
def head(d, title, sub, y=34):
    f = F(50); 
    for ln in wrap(d, title, f, W - 2 * M): d.text((M, y), ln, font=f, fill=FG); y += 66
    if sub:
        f2 = F(30, 'Regular')
        for ln in wrap(d, sub, f2, W - 2 * M): d.text((M, y), ln, font=f2, fill=MUT); y += 42
    return y + 14
def notes(d, y, items, f=None, col=FG, width=W - 2 * M, x=M):
    f = f or F(30, 'Medium')
    for it in items:
        lines = wrap(d, it, f, width - 34)
        d.ellipse((x + 4, y + 16, x + 18, y + 30), fill=Y)
        for ln in lines: d.text((x + 34, y), ln, font=f, fill=col); y += 44
        y += 8
    return y
def board(name, title, sub, blocks, bullets, H=1920):
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im); y = head(d, title, sub)
    for b in blocks:
        kind = b[0]
        if kind == 'pair':  # 直拿：左改前、右改後
            _, a, c, cap = b; cw = (W - 2 * M - 28) // 2
            tag(d, M, y, False); tag(d, M + cw + 28, y, True)
            if cap:
                f = F(26, 'Regular'); d.text((M + 110, y + 12), cap[0], font=f, fill=MUT); d.text((M + cw + 28 + 110, y + 12), cap[1], font=f, fill=MUT)
            y += 66; ia, ic = framed(shot(a, cw - 8)), framed(shot(c, cw - 8))
            im.paste(ia, (M, y), ia); im.paste(ic, (M + cw + 28, y), ic); y += max(ia.height, ic.height) + 26
        elif kind == 'one':  # 橫拿：一張全寬
            _, p, after, cap = b; tw = tag(d, M, y, after)
            if cap: d.text((M + tw + 16, y + 10), cap, font=F(28, 'Regular'), fill=MUT)
            y += 66; i = framed(shot(p, W - 2 * M - 8)); im.paste(i, (M, y), i); y += i.height + 24
    d.line((M, y, W - M, y), fill='#2a3a48', width=2); y += 20
    y = notes(d, y, bullets)
    im = im.crop((0, 0, W, min(H, y + 30)))
    im.save(os.path.join(OUT, name + '.png')); print(name, im.size)

N, A = 'now', 'ABC'
# ---------- A ----------
board('A1_設定頁_直拿_改前改後', '方案 A：設定頁整理成「畫質與流暢度」一區', '直拿 393×852｜設定 → 畫質（放第一區）',
 [('pair', P(N, 'p_set1'), P(A, 'p_set1'), ('畫面區最上面', '新的第一區'))],
 ['三個預設：流暢優先／平衡（建議）／畫面優先，每個一句白話。', '「怎麼選」：卡卡 → 流暢優先；發燙、電量少 → 省電模式；新手機 → 畫面優先。', '只用現有設定組合，沒有新增畫質等級，不會宣稱做不到的事。'])
board('A2_設定頁_狀態與省電_改前改後', '方案 A：現在的狀態一眼看到、省電放在旁邊', '直拿｜改前：省電、畫面更新在「時段」「天氣」下面，要往下滑；改後：同一區',
 [('pair', P(N, 'p_set2'), P(A, 'p_set_state'), ('省電、畫面更新在最下面', '省電＋現在的狀態'))],
 ['「現在的狀態」：畫質（自動 → 標準）、解析度與雪花量、每秒最多幾張、剛剛開車平均每秒幾張（圖中 48 是示意值，實際由 App 量）。', '原本三個細項（畫質／流暢度／畫面更新）收進「自己調（進階）」，組合不符預設時顯示「自訂」。', '「流暢度」改叫「解析度與雪花量」：原本「流暢度：高」其實是最吃力的，名字跟效果相反。'])
board('A3_設定分頁_直拿_改前改後', '方案 A：底部「設定」分頁也有一列快捷', '直拿｜改前：要點「更多：教練說話、畫面、操作」才找得到',
 [('pair', P(N, 'p_pane'), P(A, 'p_pane'), ('看不到畫質', '畫質三選一＋說明連結'))],
 ['在「設定」分頁第二組就能三選一，不用進「更多」。', '「說明、省電與進階」直接跳到新的「畫質與流暢度」區。', '按鈕高 44pt 以上。'])
board('A4_設定頁_橫拿_改前改後', '方案 A：橫拿也一樣', '橫拿 852×393',
 [('one', P(N, 'l_set1'), False, '畫質、流暢度兩排技術說明'), ('one', P(A, 'l_set1'), True, '三個預設橫排，一眼比較')],
 ['橫拿時三個預設並排，選中的有黃框和實心圓點。'])
# ---------- B ----------
board('B1_首頁提示條_改前改後', '方案 B：第一次回首頁的小提示（只出現一次）', '直拿｜不蓋任何按鈕，放在「下一步」上面',
 [('pair', P(N, 'p_menu'), P(A, 'p_menu'), ('沒有任何提示', '一次性提示'))],
 ['「去調整」→ 設定 → 畫質與流暢度；「知道了」關掉。', '只出現一次；按過「去調整」或自己選過預設，就不再出現任何畫質提示。', '建議時機：第一次練完一關回到首頁（不和同意條款、拿手機方式、教學擠在一起）。'])
board('B2_開車中提示_橫拿_改前改後', '方案 B：開車中自動降畫質時，提示一次', '橫拿 852×393｜放在工具列正下方、導航與檔位之間，不蓋速度、踏板、方向盤',
 [('one', P(N, 'l_hud_drop'), False, '右上小字 2.8 秒就消失、蓋住檔位'), ('one', P(A, 'l_hud_drop'), True, '一行＋「調整」「×」')],
 ['只在 App 真的自動降畫質（或解析度降到低檔）時出現；9 秒自動消失。', '同一次開啟最多 1 次、總共最多 2 次；按過「調整」就不再出現。', '「調整」會先暫停再打開設定，不會開車中跳頁。'])
board('B3_開車中提示_直拿_改前改後', '方案 B：直拿時放在方向盤和踏板上面', '直拿 393×852',
 [('pair', P(N, 'p_hud_drop'), P(A, 'p_hud_drop'), ('小字蓋在檔位旁', '方向盤上方一條'))],
 ['不蓋速度、導航、教練提示和檔位；按鈕 44pt。'])
# ---------- C ----------
board('C1_暫停選單畫質_直拿_改前改後', '方案 C：暫停選單直接切換畫質', '直拿｜按了馬上套用（圖為按下「流暢優先」後）',
 [('pair', P(N, 'p_pause'), P(A, 'p_pause_fast'), ('只有「設定」', '畫質三選一'))],
 ['開車中切換會重建車子、頓一下，所以放在暫停；繼續開就看到效果。', '房子與街景要下一關才換，會寫出來，不誤導。', '缺點：直拿時暫停面板蓋住大半畫面，背後看得到的差別有限。'])
board('C2_暫停選單畫質_橫拿_改前改後', '方案 C：橫拿暫停選單', '橫拿 852×393',
 [('one', P(N, 'l_pause'), False, None), ('one', P(A, 'l_pause'), True, '「畫質」放在主要按鈕上方')],
 ['橫拿時暫停面板本來就要捲動，多一塊會把「目標」再往上推。'])

# ---------- 總覽 ----------
im = Image.new('RGB', (W, 1920), BG); d = ImageDraw.Draw(im)
y = head(d, '畫質與流暢度：三個方案總覽', '使用者回饋「要找個地方跟大家說可以調整畫質與流暢度」')
d.text((M, y), '現況問題', font=F(38), fill=Y); y += 56
y = notes(d, y, ['藏得深：設定 → 更多 → 畫面，省電和每秒張數還在時段、天氣下面。',
                 '四個開關分開，「流暢度：高」其實最吃力，名字和效果相反；說明都是技術詞。',
                 '自動降畫質只閃 2.8 秒小字，橫拿還蓋住檔位，也沒說去哪調。',
                 '看不到現在用哪一級、每秒幾張；「畫面卡」提示只在低階手機出現。'], f=F(29, 'Medium'))
y += 6; cw = (W - 2 * M - 2 * 20) // 3
cards = [('A', '設定頁整理', P(A, 'p_set1'), '一區放齊三個預設、怎麼選、現在狀態，細項收進進階'),
         ('B', '提示條', P(A, 'p_hud_drop'), '首頁一次、自動降畫質時一次，點了直接去 A'),
         ('C', '暫停捷徑', P(A, 'p_pause_fast'), '暫停選單三選一，馬上套用')]
for i, (k, t, p, s) in enumerate(cards):
    x = M + i * (cw + 20)
    d.rounded_rectangle((x, y, x + cw, y + 830), 20, fill=CARD, outline='#ffd100' if k in 'AB' else '#2a3a48', width=3)
    d.text((x + 18, y + 12), k + '  ' + t, font=F(34), fill=Y if k in 'AB' else FG)
    th = framed(shot(p, cw - 44)); th = th.crop((0, 0, th.width, min(th.height, 600)))
    im.paste(th, (x + 18, y + 66), th); yy = y + 66 + th.height + 12
    for ln in wrap(d, s, F(27, 'Medium'), cw - 36): d.text((x + 18, yy), ln, font=F(27, 'Medium'), fill=FG); yy += 38
y += 850
d.rounded_rectangle((M, y, W - M, y + 215), 20, fill='#2a2610', outline=Y, width=3)
d.text((M + 24, y + 16), '推薦：A＋B（C 之後再加）', font=F(40), fill=Y)
notes(d, y + 80, ['A 是「地方」，B 是「跟大家說」；B 的「去調整」直接打開 A。', 'C 成本低，但暫停面板會變長、直拿時看不太到效果，先不做。'], f=F(29, 'Medium'), width=W - 2 * M - 40, x=M + 20)
y += 235
im = im.crop((0, 0, W, min(1920, y + 10))); im.save(os.path.join(OUT, '00_方案總覽.png')); print('00', im.size)
