#!/usr/bin/env python3
"""[1.7] 合併一支分支：index.html 一律「取 ours ＋把分支的區塊整塊換掉（沒有就照 ORDER 放進去）」，再套 patches.py 的修正。
用法（repo 根目錄、工作區乾淨）：python3 tools/m17/merge17.py <crash|a|b|c|e|d>      合併＋commit（不推）
  分支有新頭再跑一次就是更新。README 衝突兩邊都留（同一個表格列以分支為準）；其他檔案衝突就停下來。
  python3 tools/m17/merge17.py block                                              把 keys17.js、merge17_block.js 放進 index.html
  python3 tools/m17/merge17.py check                                              只檢查目前的 index.html"""
import os,re,subprocess,sys,json
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));os.chdir(R)
sys.path.insert(0,os.path.join(R,'tools','m17'));from patches import P,T,RE
BR={'crash':('proto-161-crash',['1.6.1-CRASH']),'a':('proto-17-a',['1.7-SCH','1.7-KYT']),'b':('proto-17-b',['1.7-RENT']),
    'c':('proto-17-c',['1.7-FORK','1.7-EXIT','1.7-NAV']),'e':('proto-17-e',['1.7-FERRY']),'d':('proto-17-d',['1.7-REGION'])}
ORDER=['1.6.1-CRASH','1.7-SCH','1.7-KYT','1.7-RENT','1.7-FORK','1.7-EXIT','1.7-NAV','1.7-FERRY','1.7-REGION','1.7-MERGE']
SRC={'1.6.1-CRASH':['tools/crash161/crash161.js'],'1.7-SCH':['tools/sch17/sch17.js'],'1.7-KYT':['tools/kyt17/kyt17.js'],'1.7-RENT':['tools/rent17/rent17.js'],
     '1.7-FORK':['tools/p17c/fork17.js'],'1.7-EXIT':['tools/p17c/exit17.js'],'1.7-NAV':['tools/p17c/nav17.js'],
     '1.7-FERRY':['tools/ferry17/p%s.js'%x for x in('1_data','2_world','3_build','4_run','5_ui','6_css')],'1.7-REGION':['tools/region17/region17.js']}
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
def git(*a,ok=True):
    r=subprocess.run(['git',*a],capture_output=True,text=True)
    if ok and r.returncode:raise SystemExit('git '+' '.join(a)+'\n'+r.stdout+r.stderr)
    return r
A=lambda t:'/* ===== ['+t+'] ';E=lambda t:'/* ===== ['+t+'] end ===== */'
def blk(s,t):
    assert s.count(E(t))==1,(t,'end 數',s.count(E(t)));i=s.index(A(t));return s[i:s.index(E(t))+len(E(t))]+'\n'
def patch(s,rules,name,strict=True):
    for r in rules:
        old,new=r[0],r[1]
        if old.startswith(RE):
            s,n=re.subn(old[len(RE):],new,s)
            if not n and strict:
                lit=re.sub(r'\\(\d)','',new).strip()
                if not lit or lit not in s:print('  ⚠',name,'沒套到：',old[:90]);patch.miss+=1
        elif new and old in new and new in s:pass   # 已經套過（新字串包含舊字串）
        elif old in s:s=s.replace(old,new)
        elif strict and new not in s:print('  ⚠',name,'沒套到：',old[:90]);patch.miss+=1
    return s
patch.miss=0
def put(s,t,b):
    if s.count(E(t)):
        i=s.index(A(t));j=s.index(E(t))+len(E(t))+1;return s[:i]+b+s[j:]
    after=[x for x in ORDER[:ORDER.index(t)] if s.count(E(x))]
    if after:i=s.index(E(after[-1]))+len(E(after[-1]))+1
    else:
        m=[m for m in re.finditer(r'/\* ===== \[([^\]]+)\] end ===== \*/\n',s) if m.group(1) not in ORDER][-1];i=m.end()
    return s[:i]+b+s[i:]
def strip(s,tags):   # 拿掉自己的區塊（剩下的＝區塊以外的地方）
    for t in tags:
        if s.count(E(t)):i=s.index(A(t));s=s[:i]+s[s.index(E(t))+len(E(t))+1:]
    return re.sub(r'\n+\}\)\(\);\n</script>\n</body>','\n\n})();\n</script>\n</body>',s)
def outside(ours,ref,tags):   # 分支改到區塊以外的地方（修 bug）→ 三方合併進來；衝突就停
    base=strip(git('show',git('merge-base','HEAD',ref).stdout.strip()+':index.html').stdout,tags);th=strip(git('show',ref+':index.html').stdout,tags)
    if base==th:return ours
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        for n,x in(('o',ours),('b',base),('t',th)):wr(d+'/'+n,x)
        r=subprocess.run(['git','merge-file','-p',d+'/o',d+'/b',d+'/t'],capture_output=True,text=True)
        df=subprocess.run(['diff',d+'/b',d+'/t'],capture_output=True,text=True).stdout;print('  區塊以外的改動：',len(re.findall(r'^\d',df,re.M)),'處')
    if r.returncode:raise SystemExit('區塊以外的改動有衝突 %d 處'%r.returncode)
    return r.stdout
def readme(ref):
    p='tools/README.md';s=rd(p)
    if '<<<<<<< ' not in s:return
    out=[];st=0
    for l in s.split('\n'):
        if l.startswith('<<<<<<< '):st=1;a=[];b=[];continue
        if st==1 and l=='=======':st=2;continue
        if st==2 and l.startswith('>>>>>>> '):
            key=lambda x:(re.match(r'\| `[^`]+`(＋`[^`]+`)?',x) or re.match(r'#+ .*|- .{12}',x));kb={key(x).group(0):x for x in b if key(x)};used=set();m=[]
            for x in a:
                k=key(x);k=k and k.group(0)
                if k in kb:m.append(kb[k]);used.add(k)
                else:m.append(x)
            rest=[x for x in b if not(key(x) and key(x).group(0) in used)]
            if rest and any(x.startswith('## ') for x in rest) and m and m[-1].strip():m.append('')
            out+=m+rest;st=0;continue
        (a if st==1 else b if st==2 else out).append(l)
    wr(p,'\n'.join(out))
def check(s):
    r=subprocess.run(['node',os.path.join(R,'tools','m17','dup.js'),'index.html'],capture_output=True,text=True);print(r.stdout.strip()[-3000:]);
    if r.returncode:raise SystemExit(r.stderr[-1500:]+'\n檢查沒過')
    for t in re.findall(r'/\* ===== \[([^\]]+)\] end ===== \*/',s):assert s.count(E(t))==1,('區塊重複',t)
if sys.argv[1]=='check':check(rd('index.html'));print('OK');sys.exit()
if sys.argv[1]=='block':   # [1.7-KEYS]、[1.7-MERGE] 從原始檔放進 index.html
    s=rd('index.html');s=put(s,'1.7-KEYS',rd('tools/m17/keys17.js').rstrip('\n')+'\n');s=put(s,'1.7-MERGE',rd('tools/m17/merge17_block.js').rstrip('\n')+'\n');wr('index.html',s);check(s);print('OK');sys.exit()
k=sys.argv[1];br,tags=BR[k];ref='origin/'+br
if git('status','--porcelain').stdout.strip():raise SystemExit('工作區不乾淨')
git('fetch','-q','origin',br);h=git('rev-parse','--short',ref).stdout.strip()
if git('merge-base','--is-ancestor',ref,'HEAD',ok=False).returncode==0:print(k,h,'已經合過');sys.exit()
ours=rd('index.html');theirs=git('show',ref+':index.html').stdout
git('merge','--no-ff','--no-commit',ref,ok=False)
s=outside(ours,ref,tags)
for t in tags:s=put(s,t,patch(blk(theirs,t),P.get(t,[]),t))
wr('index.html',s)
for t in tags:
    for f in SRC[t]:
        c=git('show',ref+':'+f,ok=False)
        if c.returncode==0:wr(f,patch(c.stdout,P.get(t,[]),f,strict=False))
for f,rules in T.items():
    c=git('show',ref+':'+f,ok=False)
    if c.returncode==0 and git('diff','--quiet',git('merge-base','HEAD',ref).stdout.strip(),ref,'--',f,ok=False).returncode:
        u=git('ls-files','-u','--',f).stdout
        if u:wr(f,c.stdout)
        wr(f,patch(rd(f),rules,f,strict=False))
readme(ref)
git('add','-A','index.html','tools');bad=[x for x in git('diff','--name-only','--diff-filter=U').stdout.split('\n') if x]
if bad:raise SystemExit('還有衝突：'+' '.join(bad))
mk=[f for f in git('diff','--cached','--name-only').stdout.split('\n') if f and os.path.exists(f) and f.endswith(('.md','.js','.html','.json','.txt')) and re.search(r'^(<<<<<<<|>>>>>>>) ',rd(f),re.M)]
if mk:raise SystemExit('還有衝突標記：'+' '.join(mk))
check(s)
if patch.miss:raise SystemExit('有 %d 條修正沒套到，先看清楚（工作區留在合併中）'%patch.miss)
git('commit','-q','-m','[1.7] 合併 %s（%s）\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_015YexJjYfHq6V6Ci9fFcRY1'%(br,h))
print(git('log','--oneline','-1').stdout.strip())
