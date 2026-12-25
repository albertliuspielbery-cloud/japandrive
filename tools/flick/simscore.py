# [1.8.1-FLICK] 模擬器截圖（flick-results 分支）算分數：舊版、新版都跟新版的參考圖比，並看有沒有整片一格一格交替
# 用法：python3 tools/flick/simscore.py <資料夾（裡面有 base/frames、new/frames）> [熱圖資料夾]
import sys,os,glob,subprocess
D=os.path.abspath(sys.argv[1]);H=sys.argv[2] if len(sys.argv)>2 else D+'/heat';T=os.path.dirname(os.path.abspath(__file__));M=D+'/mix';os.makedirs(M,exist_ok=True);pairs=set()
for v,n in(('base','old'),('new','new')):
    for d in glob.glob(f'{D}/{v}/frames/*'):
        k,c=os.path.basename(d).rsplit('_',1);r=c.endswith('+ref')
        if r and v=='base':continue
        t=f'{M}/{k}_{"ref" if r else n}-{c.replace("+ref","")}'
        if not os.path.lexists(t):os.symlink(d,t)
        if not r:pairs.add(f'{n}-{c}:ref-{c}')
for p in sorted(pairs,key=lambda s:(s.split('-')[1],s)):subprocess.run(['python3',T+'/flick.py',M,'all',p,H])
for n in sorted({p.split(':')[0] for p in pairs}):print('== 整片交替',n);subprocess.run(['python3',T+'/parity.py',M,n])
