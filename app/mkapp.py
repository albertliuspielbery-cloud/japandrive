# 把網頁版（repo 根目錄的 index.html）做成 App 用的檔案（app/www），完全離線：
#   - <head> 最前面加 window.__APP=1（遊戲用它判斷自己在 App 裡）
#   - three.js 從 cdnjs 改成本地的 three.min.js（app/vendor/three.min.js，npm three@0.128.0）
#   - 拿掉 Google Fonts，改成本地 Barlow Condensed 600/700（app/vendor/fonts/）；中文、日文用系統字型（PingFang TC／Hiragino）
#   - 最後檢查：沒有任何從網路載入的 script / link / fetch
# 用法：
#   python3 mkapp.py              產生 app/www
#   SELFTEST=1 python3 mkapp.py   同上，再把 selftest.js 放進去（雲端模擬器自我測試用）
#   python3 mkapp.py --fix-web    只整理根目錄的 index.html（補 doctype、charset、viewport、圖示），給 GitHub Pages 網頁版用
import os, re, sys, shutil, pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
DST = HERE / 'www'
VENDOR = HERE / 'vendor'

WEB_HEAD = ('<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
            '<meta name="theme-color" content="#0c151d">'
            '<meta name="apple-mobile-web-app-capable" content="yes">'
            '<meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
            '<meta name="apple-mobile-web-app-title" content="日本自駕道場">'
            '<link rel="apple-touch-icon" href="apple-touch-icon.png">'
            '<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">'
            '<link rel="manifest" href="manifest.webmanifest">')
HEAD_TAG = re.compile(r'\s*(<title>.*?</title>|<meta\b[^>]*>|<link\b[^>]*>|<style\b[^>]*>.*?</style>|<!--.*?-->)', re.S | re.I)


def normalize(h):
    """遊戲檔若沒有 <!doctype>/<head>（原本靠外層網頁補），補成完整的 HTML。已經完整就原樣回傳。"""
    if re.match(r'\s*<!doctype html', h, re.I):
        assert re.search(r'<head\b', h, re.I), '有 doctype 但沒有 <head>'
        return h
    i = 0
    while True:  # 開頭連續的 title/meta/link/style 屬於 head
        m = HEAD_TAG.match(h, i)
        if not m:
            break
        i = m.end()
    head, body = h[:i].strip(), h[i:].strip()
    assert '<style' in head and '<div' in body[:200], '找不到 head／body 的分界，請檢查 index.html 開頭'
    return WEB_HEAD + head + '\n</head>\n<body>\n' + body + '\n</body>\n</html>\n'


def fix_web():
    p = ROOT / 'index.html'
    h = p.read_text(encoding='utf-8')
    n = normalize(h)
    if n == h:
        print('index.html 已經是完整的 HTML，不用改')
    else:
        p.write_text(n, encoding='utf-8')
        print('index.html 已補上 doctype／charset／viewport／圖示')


FONT_CSS = ('<style>'
            '@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:600;font-display:swap;'
            'src:url("fonts/barlow-condensed-latin-600-normal.woff2") format("woff2")}'
            '@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:700;font-display:swap;'
            'src:url("fonts/barlow-condensed-latin-700-normal.woff2") format("woff2")}'
            '</style>')
APP_FLAG = '<script>window.__APP=1;</script>'


def build():
    src = (ROOT / 'index.html').read_text(encoding='utf-8')
    if not re.match(r'\s*<!doctype html', src, re.I):
        print('::warning::根目錄 index.html 沒有 <!doctype html>：App 照樣能做，但網頁版請先跑 python3 app/mkapp.py --fix-web')
    h = normalize(src)

    # 1. App 標記放 <head> 最前面
    m = re.search(r'<head\b[^>]*>', h, re.I)
    assert m and len(re.findall(r'<head\b', h, re.I)) == 1, '<head> 應該剛好一個'
    h = h[:m.end()] + APP_FLAG + h[m.end():]

    # 2. three.js 改本地
    h, n = re.subn(r'<script\s+src="https://cdnjs\.cloudflare\.com/ajax/libs/three\.js/r128/three\.min\.js"\s*>\s*</script>',
                   '<script src="three.min.js"></script>', h)
    assert n == 1, f'cdnjs three.min.js 的 <script> 應該剛好一個（找到 {n} 個）；遊戲換了 three.js 版本的話要一起換 app/vendor'

    # 3. 拿掉 Google Fonts（preconnect、stylesheet），換本地 Barlow Condensed
    h, n = re.subn(r'<link\b[^>]*href="https://fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>\s*', '', h)
    assert n >= 1, '找不到 Google Fonts 的 <link>'
    h = h.replace('</head>', FONT_CSS + '</head>', 1)

    # 4. App 不需要網頁版的 manifest、圖示（圖示在 Xcode 的 AppIcon）
    h = re.sub(r'<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>', '', h)

    # 5. 自我測試
    if os.environ.get('SELFTEST'):
        st = (HERE / 'selftest.js').read_text(encoding='utf-8')
        assert h.count('</body>') == 1
        h = h.replace('</body>', '<script>' + st + '</script></body>', 1)

    # 6. 檢查：不能從網路載入任何資源（文字裡的網址、隱私頁連結 <a href> 可以）
    bad = []
    bad += re.findall(r'<script\b[^>]*\bsrc\s*=\s*["\']?(?:https?:)?//[^"\'\s>]+', h, re.I)
    bad += re.findall(r'<link\b[^>]*\bhref\s*=\s*["\']?(?:https?:)?//[^"\'\s>]+', h, re.I)
    bad += re.findall(r'<(?:img|iframe|audio|video|source|embed|object)\b[^>]*\b(?:src|data)\s*=\s*["\']?(?:https?:)?//[^"\'\s>]+', h, re.I)
    bad += re.findall(r'url\(\s*["\']?(?:https?:)?//[^)]+\)', h, re.I)
    bad += re.findall(r'@import\s+(?:url\()?\s*["\']?(?:https?:)?//[^;]+', h, re.I)
    bad += re.findall(r'(?:fetch|importScripts|import)\s*\(\s*["\'`](?:https?:)?//[^"\'`]+', h)
    bad += re.findall(r'\.open\(\s*["\'][A-Z]+["\']\s*,\s*["\'`](?:https?:)?//[^"\'`]+', h)
    bad += re.findall(r'\.src\s*=\s*["\'`](?:https?:)?//[^"\'`]+', h)
    if os.environ.get('SELFTEST'):  # 自我測試只連測試機上的 127.0.0.1
        bad = [b for b in bad if '127.0.0.1' not in b]
    assert not bad, '還有從網路載入的資源：\n  ' + '\n  '.join(bad[:20])
    for need in ('src="three.min.js"', 'fonts/barlow-condensed-latin-600-normal.woff2', 'window.__APP=1'):
        assert need in h, need

    # 7. 寫出 www
    if DST.exists():
        shutil.rmtree(DST)
    (DST / 'fonts').mkdir(parents=True)
    (DST / 'index.html').write_text(h, encoding='utf-8')
    shutil.copy(VENDOR / 'three.min.js', DST / 'three.min.js')
    for f in ('barlow-condensed-latin-600-normal.woff2', 'barlow-condensed-latin-700-normal.woff2'):
        shutil.copy(VENDOR / 'fonts' / f, DST / 'fonts' / f)
    size = sum(p.stat().st_size for p in DST.rglob('*') if p.is_file())
    print(f'app www ok: {DST}  {round(size / 1048576, 2)} MB', '(selftest)' if os.environ.get('SELFTEST') else '')


if __name__ == '__main__':
    if '--fix-web' in sys.argv:
        fix_web()
    else:
        build()
