#!/usr/bin/env python3
"""[1.8] 合併一支分支：index.html 一律「取 ours ＋把分支的區塊整塊換掉（沒有就照 ORDER 放進去）」，再套 patches18.py 的修正。
用法（repo 根目錄、工作區乾淨）：python3 tools/m18/merge18.py <first|right|niseko|hakkoda> [commit]   合併＋commit（不推）；commit 不給＝分支最新
  分支有新頭再跑一次就是更新。README 衝突兩邊都留（同一個表格列以分支為準）；long.sh 只把分支新增的項目加進來；其他檔案衝突就停下來。
  python3 tools/m18/merge18.py block        把 merge18_block.js 放進 index.html（[1.8-MERGE]，一定在最後）
  python3 tools/m18/merge18.py check        只檢查目前的 index.html（語法、撞名、區塊順序、區塊＝原始檔）
段落順序：後車 → 第一次開 App → 右轉 → 二世谷 → 八甲田 → 修正 → 樹 → 整合（二世谷＝路線 12、八甲田＝路線 13，照 LEVELS.push 的先後）。"""
import os,re,subprocess,sys,tempfile
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));os.chdir(R)
sys.path.insert(0,os.path.join(R,'tools','m18'));from patches18 import P,T,RE
BR={'fix':('proto-18-fix','1.8-FIX','tools/fix18'),'first':('proto-18-first','1.8-FST','tools/first18'),'right':('proto-18-right','1.8-RT','tools/right18'),
    'niseko':('proto-18-niseko','1.8-NIS','tools/niseko18'),'hakkoda':('proto-18-hakkoda','1.8-HKD','tools/hakkoda18'),'tree':('proto-18-tree','1.8-TREE','tools/tree18')}
OURS=['tools/suites/tmerge17.js']   # 整合者已經改成「照打包裡有的段落算」：分支改的數字、清單不用
ORDER=['1.8-TAIL','1.8-FST','1.8-RT','1.8-NIS','1.8-HKD','1.8-FIX','1.8-TREE','1.8-MERGE']
DIRS={**{t:d for _,t,d in BR.values()},'1.8-TAIL':'tools/tail18','1.8-TREE':'tools/tree18'}
MSG='\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_015YexJjYfHq6V6Ci9fFcRY1'
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
def git(*a,ok=True):
    r=subprocess.run(['git',*a],capture_output=True,text=True)
    if ok and r.returncode:raise SystemExit('git '+' '.join(a)+'\n'+r.stdout+r.stderr)
    return r
A=lambda t:'/* ===== ['+t+'] ';E=lambda t:'/* ===== ['+t+'] end ===== */'
def blk(s,t):
    assert s.count(E(t))==1,(t,'end 數',s.count(E(t)));i=s.index(A(t));return s[i:s.index(E(t))+len(E(t))]+'\n'
miss=[]
def patch(s,rules,name,strict=True):
    for old,new in((r[0],r[1]) for r in rules):
        if old.startswith(RE):
            s,n=re.subn(old[len(RE):],new,s);hit=n or new and re.sub(r'\\(\d)','',new).strip() in s
        else:
            hit=old in s or new in s
            if old in s and not(new and old in new and new in s):s=s.replace(old,new)
        if strict and not hit:print('  ⚠',name,'沒套到：',old[:90]);miss.append(old)
    return s
def put(s,t,b):
    if s.count(E(t)):i=s.index(A(t));j=s.index(E(t))+len(E(t))+1;return s[:i]+b+s[j:]
    after=[x for x in ORDER[:ORDER.index(t)] if s.count(E(x))]
    if after:i=s.index(E(after[-1]))+len(E(after[-1]))+1
    else:i=[m for m in re.finditer(r'/\* ===== \[([^\]]+)\] end ===== \*/\n',s) if m.group(1) not in ORDER][-1].end()
    return s[:i]+b+s[i:]
def strip(s):   # 拿掉所有 1.8 區塊（剩下的＝區塊以外的地方）
    for t in ORDER:
        if s.count(E(t)):i=s.index(A(t));s=s[:i]+s[s.index(E(t))+len(E(t))+1:]
    return re.sub(r'\n+\}\)\(\);\n</script>\n</body>','\n\n})();\n</script>\n</body>',s)
def outside(ours,ref):   # 分支改到區塊以外的地方（修 bug）→ 三方合併進來；衝突就停
    base=strip(git('show',git('merge-base','HEAD',ref).stdout.strip()+':index.html').stdout);th=strip(git('show',ref+':index.html').stdout)
    if base==th:return ours
    with tempfile.TemporaryDirectory() as d:
        for n,x in(('o',ours),('b',base),('t',th)):wr(d+'/'+n,x)
        r=subprocess.run(['git','merge-file','-p',d+'/o',d+'/b',d+'/t'],capture_output=True,text=True)
        print('  區塊以外的改動：',len(re.findall(r'^\d',subprocess.run(['diff',d+'/b',d+'/t'],capture_output=True,text=True).stdout,re.M)),'處')
    if r.returncode:raise SystemExit('區塊以外的改動有衝突 %d 處'%r.returncode)
    return r.stdout
def readme():   # 衝突兩邊都留，同一個表格列以分支為準
    p='tools/README.md';s=rd(p)
    if '<<<<<<< ' not in s:return
    out=[];st=0;key=lambda x:(re.match(r'\| `[^`]+`(＋`[^`]+`)?',x) or re.match(r'#+ .*|- .{12}',x))
    for l in s.split('\n'):
        if l.startswith('<<<<<<< '):st=1;a=[];b=[];continue
        if st==1 and l=='=======':st=2;continue
        if st==2 and l.startswith('>>>>>>> '):
            kb={key(x).group(0):x for x in b if key(x)};used=set();m=[]
            for x in a:
                k=key(x);k=k and k.group(0)
                if k in kb:m.append(kb[k]);used.add(k)
                else:m.append(x)
            rest=[x for x in b if not(key(x) and key(x).group(0) in used)]
            if any(x.startswith('## ') for x in rest) and m and m[-1].strip():m.append('')
            out+=m+rest;st=0;continue
        (a if st==1 else b if st==2 else out).append(l)
    wr(p,'\n'.join(out))
ALL=lambda s:re.search(r'^ALL="([^"]*)"',s,re.M|re.S)
def longsh(ref):   # 測試清單：ours 的內容＋分支比共同祖先多出來的項目（放在最後一行 tl10n_full 前面）；分支改掉的項目也跟著換
    p='tools/long.sh';o=git('show','HEAD:'+p).stdout;b=git('show',git('merge-base','HEAD',ref).stdout.strip()+':'+p).stdout;t=git('show',ref+':'+p).stdout
    if b==t:return
    B,H,O=(ALL(x).group(1).split() for x in(b,t,o));add=[x for x in H if x not in B and x not in O];cut=[x for x in B if x not in H and x in O]
    s=ALL(o).group(1)
    for x in cut:s=re.sub(r'(?<!\S)'+re.escape(x)+r' ?(?!\S)','',s)
    s=s.replace('tl10n_full',' '.join(add+['tl10n_full']));print('  long.sh 加',add,'減',cut)
    if t.replace(ALL(t).group(0),'')!=b.replace(ALL(b).group(0),''):print('  ⚠ long.sh 清單以外也有改，要人看')
    wr(p,o.replace(ALL(o).group(1),s))
def src(t):   # 原始檔接起來應該等於 index.html 裡的區塊：用各分支自己的 inject.py 塞進一份副本比
    d=DIRS[t];s=rd('index.html')
    with tempfile.TemporaryDirectory() as q:
        os.makedirs(q+'/tools');subprocess.run(['cp','-r',d,q+'/tools/'],check=True);wr(q+'/index.html',s)
        r=subprocess.run([sys.executable,q+'/'+d+'/inject.py'],capture_output=True,text=True,cwd=q)
        if r.returncode:raise SystemExit(t+' inject 失敗 '+r.stderr[-400:])
        return blk(rd(q+'/index.html'),t)==blk(s,t)
LAST={'1.8.1-FLICK':'tools/flick'}
def check():
    s=rd('index.html');r=subprocess.run(['node','tools/m17/dup.js','index.html'],capture_output=True,text=True);print(r.stdout.strip()[-3000:])
    if r.returncode:raise SystemExit(r.stderr[-1500:]+'\n檢查沒過')
    tags=re.findall(r'/\* ===== \[([^\]]+)\] end ===== \*/',s);assert len(tags)==len(set(tags)),'區塊重複'
    last=[t for t in tags if t in LAST];assert tags[len(tags)-len(last):]==last,('[1.8.1-FLICK] 要在最後面',tags[-3:]);tags=tags[:len(tags)-len(last)]   # 閃爍段包在最外層，一定放在 1.8 段落後面
    v20=[t for t in tags if t.startswith('2.0-')];assert tags[len(tags)-len(v20):]==v20,('2.0 的段落要放在 1.9 後面、[1.8.1-FLICK] 前面',tags[-8:]);tags=tags[:len(tags)-len(v20)]   # 1.9.2：原始檔在 tools/<小寫名稱>20/
    for t in v20:
        d='tools/'+t[4:].lower()+'20'
        if os.path.exists(d+'/inject.py'):DIRS[t]=d;assert src(t),('區塊和原始檔不一樣（改了 index.html 沒改原始檔？）',t)
        else:print('  ⚠ 找不到',d+'/inject.py，沒比',t)
    v19=[t for t in tags if t.startswith('1.9-')];assert tags[len(tags)-len(v19):]==v19,('1.9 的段落要放在 1.8 後面、[1.8.1-FLICK] 前面',tags[-8:]);tags=tags[:len(tags)-len(v19)]
    O19=['START','AMB','RATE','TRIP','GND','BLD','REF','SURF','ANI','RAIL','ASO','DEMO','TIPS'];assert [t[4:] for t in v19]==[t for t in O19 if '1.9-'+t in v19],('1.9 段落順序不對或重複（python3 tools/m19/order19.py 重排）',v19)
    for t in v19:   # 1.9：原始檔在 tools/<小寫名稱>19/（有 inject.py 的才比）
        d='tools/'+t[4:].lower()+'19'
        if os.path.exists(d+'/inject.py'):DIRS[t]=d;assert src(t),('區塊和原始檔不一樣（改了 index.html 沒改原始檔？）',t)
        else:print('  ⚠ 找不到',d+'/inject.py，沒比',t)
    mine=[t for t in tags if t in ORDER];assert mine==[t for t in ORDER if t in mine]==tags[-len(mine):],('1.8 段落順序不對',mine)
    bad=[t for t in mine if t in DIRS and not src(t)];assert not bad,('區塊和原始檔不一樣（改了 index.html 沒改原始檔？）',bad)
    for t,d in LAST.items():
        if t in last:DIRS[t]=d;assert src(t),('區塊和原始檔不一樣',t)
    if '1.8-MERGE' in mine:assert blk(s,'1.8-MERGE')==rd('tools/m18/merge18_block.js').rstrip('\n')+'\n','[1.8-MERGE] 和 merge18_block.js 不一樣'
    print('1.8 段落',mine,'1.9 段落',v19,'2.0 段落',v20)
if __name__=='__main__':
    k=sys.argv[1] if len(sys.argv)>1 else ''
    if k=='check':check();print('OK');sys.exit()
    if k=='block':wr('index.html',put(rd('index.html'),'1.8-MERGE',rd('tools/m18/merge18_block.js').rstrip('\n')+'\n'));check();print('OK');sys.exit()
    if k not in BR:raise SystemExit(__doc__)
    br,tag,d=BR[k]
    if git('status','--porcelain').stdout.strip():raise SystemExit('工作區不乾淨')
    git('fetch','-q','origin',br);ref=sys.argv[2] if len(sys.argv)>2 else 'origin/'+br;h=git('rev-parse','--short',ref).stdout.strip()
    if git('merge-base','--is-ancestor',ref,'origin/'+br,ok=False).returncode:raise SystemExit(h+' 不在 origin/'+br+' 上')
    if git('merge-base','--is-ancestor',ref,'HEAD',ok=False).returncode==0:print(k,h,'已經合過');sys.exit()
    ours=rd('index.html');theirs=git('show',ref+':index.html').stdout;base=git('merge-base','HEAD',ref).stdout.strip()
    git('merge','--no-ff','--no-commit',ref,ok=False)
    s=outside(ours,ref);s=put(s,tag,patch(blk(theirs,tag),P[tag],tag));wr('index.html',s)
    fs=[f for f in git('ls-tree','-r','--name-only','-z',ref,'--',d).stdout.split('\0') if f.endswith('.js')]
    for f in fs:wr(f,patch(git('show',ref+':'+f).stdout,P[tag],f,strict=False))   # 原始檔也套同樣的修正
    for f,rules in T.items():
        if os.path.exists(f):
            if git('ls-files','-u','--',f).stdout:wr(f,git('show',ref+':'+f).stdout)
            wr(f,patch(rd(f),rules,f,strict=False))
    for f in OURS:git('checkout','HEAD','--',f)
    readme();longsh(ref)
    git('add','-A','index.html','tools');bad=[x for x in git('diff','--name-only','--diff-filter=U').stdout.split('\n') if x]
    if bad:raise SystemExit('還有衝突：'+' '.join(bad)+'（工作區留在合併中）')
    mk=[f for f in git('diff','--cached','--name-only').stdout.split('\n') if f and os.path.exists(f) and f.endswith(('.md','.js','.html','.json','.txt','.sh')) and re.search(r'^(<<<<<<<|>>>>>>>) ',rd(f),re.M)]
    if mk:raise SystemExit('還有衝突標記：'+' '.join(mk))
    if miss:raise SystemExit('有 %d 條修正沒套到，先看清楚（工作區留在合併中）'%len(miss))
    check();git('commit','-q','-m','[1.8] 合併 %s（%s）'%(br,h)+MSG);print(git('log','--oneline','-1').stdout.strip())
