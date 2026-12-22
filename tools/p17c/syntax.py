# 不開瀏覽器先檢查：把 index.html 裡的 <script> 抽出來跑 node --check。python3 tools/p17c/syntax.py
import re,subprocess,pathlib,sys
R=pathlib.Path(__file__).resolve().parents[2];s=(R/'index.html').read_text(encoding='utf8');bad=0
for i,m in enumerate(re.finditer(r'<script>(.*?)</script>',s,re.S)):
    off=s[:m.start(1)].count('\n');p=pathlib.Path('/tmp/p17c_syn_%d.js'%i);p.write_text('\n'*off+m.group(1),encoding='utf8')
    r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    if r.returncode: bad=1;print('SYNTAX',r.stderr[:900])
    p.unlink()
print('syntax ok' if not bad else 'syntax BAD');sys.exit(bad)
