# [1.3-QTIP] 畫質與流暢度（正式實作 A＋B）：最終改前／改後對照圖，中英各一套（直式、寬 1080、字大）
# 用法：python3 tools/qtip/compose.py [截圖資料夾＝tools/work/qtip] [輸出＝/home/claude/out13/qtip/final]
#   截圖：now／now_en＝改前（tools/qtip/base.sh 產生的改前測試頁），final／final_en＝改後（tools/qtip/shots.js）
import sys, os
from PIL import Image, ImageDraw, ImageFont

SH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'work', 'qtip')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out13/qtip/final'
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


for lang in ('zh', 'en'):
    sfx = '' if lang == 'zh' else '_en'; N, A = 'now' + sfx, 'final' + sfx; L = '中文' if lang == 'zh' else '英文'; pre = lang + '_'
    board(pre + 'A1_設定頁_直拿_改前改後', 'A 設定頁「畫質與流暢度」（%s）' % L, '直拿 393×852｜設定頁第一區、第一個頁籤「畫質」',
     [('pair', P(N, 'p_set1'), P(A, 'p_set1'), ('畫面區：技術說明', '三個預設＋怎麼選'))],
     ['流暢優先＝畫質標準；平衡（建議）＝全自動；畫面優先＝依機型上限（高畫質或極高）。', '老玩家的設定不會被重設：符合預設就標出來，其他組合顯示「自訂」。'])
    board(pre + 'A2_現在的狀態_改前改後', 'A 省電放旁邊、現在的狀態（%s）' % L, '直拿｜改前：省電、畫面更新在時段、天氣下面',
     [('pair', P(N, 'p_set2'), P(A, 'p_set_state_run'), ('要往下滑才看得到', '省電＋現在的狀態'))],
     ['「剛剛開車」的每秒張數是 App 開車時實際量的；還沒開過就不顯示這一列。', '圖裡的數字是雲端測試機（軟體繪圖，很慢）的實測，手機上會高很多。'])
    board(pre + 'A3_進階與改名_改前改後', 'A 細項收進「自己調（進階）」（%s）' % L, '直拿｜「流暢度」改名「解析度與雪花量」',
     [('pair', P(N, 'p_set1'), P(A, 'p_set_detail'), ('「流暢度：高」其實最吃力', '改名＋一句說明'))],
     ['畫質、解析度與雪花量、畫面更新三個細項照舊可以分開調。'])
    board(pre + 'A4_設定分頁快捷_改前改後', 'A 底部「設定」分頁快捷（%s）' % L, '直拿｜改前要點「更多」才找得到',
     [('pair', P(N, 'p_pane'), P(A, 'p_pane'), ('看不到畫質', '三選一＋說明連結'))],
     ['按鈕高 44pt 以上；「說明、省電與進階」直接跳到 A 那一區。'])
    board(pre + 'A5_設定頁_橫拿_改前改後', 'A 橫拿設定頁（%s）' % L, '橫拿 852×393',
     [('one', P(N, 'l_set1'), False, None), ('one', P(A, 'l_set1'), True, '三個預設橫排')], ['選中的有黃框和實心圓點。'])
    board(pre + 'B1_首頁提示_改前改後', 'B 第一次練完一關回到首頁（%s）' % L, '直拿｜放在標題下面，不蓋「下一步」',
     [('pair', P(N, 'p_menu'), P(A, 'p_menu'), ('沒有提示', '提示卡（只一次）'))],
     ['「去調整」→ 設定 → 畫質與流暢度；「知道了」關掉。', '提示總共最多 2 次；按過「調整」或自己選過預設就不再出現。'])
    board(pre + 'B2_開車中提示_橫拿_改前改後', 'B 開車中自動降畫質（%s，橫拿）' % L, '橫拿 852×393｜放在工具列下面、左右元件中間的空隙',
     [('one', P(N, 'l_hud_drop'), False, '原本小字 2.8 秒、蓋住檔位'), ('one', P(A, 'l_hud_drop'), True, '取代原本小字')],
     ['每次開 App 最多 1 次、9 秒自動消失；次數用完後照原本的小字。', '「調整」＝先暫停，再打開設定頁「畫質與流暢度」。'])
    board(pre + 'B3_開車中提示_直拿_改前改後', 'B 開車中自動降畫質（%s，直拿）' % L, '直拿 393×852｜方向盤和踏板上面',
     [('pair', P(N, 'p_hud_drop'), P(A, 'p_hud_drop'), ('小字在右上', '方向盤上方一條'))],
     ['不蓋速度、導航、檔位、方向盤、踏板（測試量過 4 種螢幕尺寸）。'])
