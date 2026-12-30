// [1.8] 「跨關卡的數字」只有一個來源：從程式（LEVELS、對照表、大補帖、題庫、車款）算出來，商店說明和審查備註照這裡比對。
//   inpage：在 App 頁裡跑（window.__ev），回傳全部數字；RULES：每份文字裡哪一句的數字＝哪一個值；check(值)＝不一樣的列出來。
//   測試：suites/tmerge18.js（ONLY=nums）、tmerge17.js（ONLY=notes）共用。
//   關卡增減後要改文字：flock /home/claude/wk/chromium.lock node tools/m18/nums.js write（先 python3 app/mkapp.py）→ 把文字裡的數字改成算出來的；路線名稱、說明句子要自己寫（NAMES 會檢查有沒有提到）
const fs=require('fs'),path=require('path');const A=path.join(__dirname,'..','..','appstore');
const inpage=()=>{const E=window.__ev,D=window.__dojo,LV=D.LEVELS,g=l=>E('gameGroupOf')(l),paid=k=>E('iapPaid')(k),n=f=>LV.filter(f).length,prac=l=>!!(l.pad||l.endless||l.key==='free');const book=E('BOOK'),bf=E('IAP_BOOK_FREE'),sc=Object.values(E('SVC_SC'));
 const o={lv:n(l=>!l.quiz&&!prac(l))+1,entries:LV.length,prac:n(prac),rt:n(l=>g(l)==='trip'),rtPaid:n(l=>g(l)==='trip'&&paid(l.key)),basic:n(l=>g(l)==='basic'),basicFree:n(l=>g(l)==='basic'&&!paid(l.key)),play:n(l=>g(l)==='play17'),playFree:n(l=>g(l)==='play17'&&!paid(l.key)),
  tech:n(l=>/^snow/.test(g(l))&&!prac(l)&&!/^(citysnow|mtnsnow)$/.test(l.key)),big:n(l=>/^(citysnow|mtnsnow)$/.test(l.key)),quiz:n(l=>l.quiz),quizFree:n(l=>l.quiz&&!paid(l.key)),book:book.length,bookFree:book.filter(c=>bf.includes(c[0])).length,scen:sc.length,scenFree:sc.filter(s=>s.free).length,
  rq:E('JUDGE_Q2.length'),rqFree:E('typeof RT_QZ!=="undefined"?RT_QZ.length:0'),cars:E('Object.keys(GCARS).length'),paidCars:E('C13.paid.size')+1,signs:E('SIGNS.length'),certs:E('Object.keys(G19_CERT).length'),regions:E('R17_IDS.length'),ver:E('APP_VERSION'),game:D.GAME_VERSION};
 o.rtMore=o.rtPaid;o.playMore=o.play-o.playFree;o.quizMore=o.quiz-o.quizFree;o.quizSets=o.quiz-1;   // 說明裡題庫不含危險預知（另外寫）
 o.bookMore=o.book-o.bookFree;o.scenMore=o.scen-o.scenFree;o.v2=o.ver.split('.').slice(0,2).join('.');o.rows=E('iapRows()').map(r=>r.slice(0,4));o.keys=LV.map(l=>l.key);return o;};
const PZ='metadata/zh-Hant/promotional_text.txt',PN='metadata/en-US/promotional_text.txt';
const Z='metadata/zh-Hant/description.txt',N='metadata/en-US/description.txt',V='review/notes.txt';
// [檔案, 句子（括號＝數字）, 對應的值…]
const RULES=[
 [PZ,/等 (\d+) 條熱門路線/,'rt'],[PN,/(\d+) routes, Hokkaido/,'rt'],
 [Z,/共 (\d+) 關（含 (\d+) 套題庫、(\d+) 個練習場）/,'entries','quiz','prac'],[Z,/等 (\d+) 條熱門自駕路線/,'rt'],[Z,/【熱門路線】\n(\d+) 條路線/,'rt'],[Z,/・(\d+) 個技術關/,'tech'],[Z,/・(\d+) 個大雪關/,'big'],[Z,/・(\d+) 款車：/,'cars'],[Z,/暖身、(\d+) 個基礎必練關卡/,'basicFree'],
 [Z,/大補帖 (\d+) 章中的 (\d+) 章/,'book','bookFree'],[Z,/・(\d+) 套情境選擇題/,'quizSets'],[Z,/交通規則 (\d+) 題裡的右轉 (\d+) 題免費/,'rq','rqFree'],[Z,/紅綠燈右轉（含 (\d+) 題考題）/,'rqFree'],[Z,/・(\d+) 種號誌圖鑑/,'signs'],
 [N,/^(\d+) levels \((\d+) quizzes, (\d+) practice areas\), including (\d+) condensed popular routes/m,'entries','quiz','prac','rt'],[N,/• (\d+) technique levels/,'tech'],[N,/• (\d+) heavy-snow levels/,'big'],[N,/• (\d+) cars, from/,'cars'],[N,/warm-up, (\d+) Basics levels/,'basicFree'],[N,/(\d+) of (\d+) handbook chapters/,'bookFree','book'],
 [N,/right turns \(plus (\d+) quiz questions\)/,'rqFree'],[N,/• (\d+) quiz sets/,'quizSets'],[N,/a (\d+)-sign guide/,'signs'],
 [V,/(\d+) more routes/,'rtMore'],[V,/(\d+) more situations/,'playMore'],[V,/(\d+) more quiz sets/,'quizMore'],[V,/(\d+) more practice scenarios/,'scenMore'],[V,/(\d+) more handbook chapters/,'bookMore'],[V,/(\d+) special cars/,'paidCars'],
 [V,/(\d+) of the (\d+) traffic-rule questions/,'rqFree','rq'],[V,/(\d+) Basics levels/,'basicFree'],[V,/(\d+) situations? \(/,'playFree'],[V,/(\d+) quiz sets \(/,'quizFree'],[V,/(\d+) of (\d+) handbook chapters/,'bookFree','book'],[V,/New in (\d+\.\d+)/,'v2']];
// 1.8 新關卡：在 App 裡就一定要提到、不在就不能提到
const NAMES={aso:{[Z]:/阿蘇/,[N]:/Aso\b/,[V]:/Daikanbo/},right18:{[Z]:/紅綠燈右轉/,[N]:/right turns? at traffic lights/i,[V]:/"Right turns at traffic lights"/},niseko:{[Z]:/二世谷/,[N]:/Niseko/,[V]:/Niseko/},hakkoda:{[Z]:/八甲田/,[N]:/Hakkoda/,[V]:/Hakkoda/}};
// 上限和單位照 Apple「Platform version information」（2026-12-24 查）：審查備註 4000「位元組」；說明、更新說明 4000 字元；宣傳文字 170 字元；名稱、副標題 30 字元。
//   關鍵字那一頁寫 100 位元組，但中文 96 字（234 位元組）的同一份從 1.4 起就上傳成功過 → 照字元檢查
const LIMIT=[['review/notes.txt',4000,'bytes']];for(const l of['zh-Hant','en-US'])for(const[f,n]of[['description',4000],['release_notes',4000],['promotional_text',170],['keywords',100],['name',30],['subtitle',30]])LIMIT.push(['metadata/'+l+'/'+f+'.txt',n,'chars']);
for(const l of['zh-Hant','en-US'])LIMIT.push(['release_notes_from1.7/'+l+'.txt',4000,'chars']);
const rd=f=>fs.readFileSync(path.join(A,f),'utf8');
// 商店文字等 1.8 三支都併進來再一次改完：還沒到齊時，對不上只印出來（pending），不算失敗
// 1.9 的阿蘇已經在遊戲裡、商店說明還沒寫到：1.9 商店文字一次改，改好（說明提到阿蘇）就自動變回嚴格比對
const pending=v=>Object.keys(NAMES).filter(k=>!v.keys.includes(k)).concat(v.keys.includes('aso')&&!/阿蘇/.test(rd(Z))?['aso 的 1.9 商店文字']:[]);
function check(v){const b=[];for(const[f,re,...ks]of RULES){const m=re.exec(rd(f));if(!m){b.push(f+' 找不到這句：'+re.source);continue;}ks.forEach((k,i)=>{if(String(v[k])!==m[i+1])b.push(f+'「'+m[0].replace(/\n/g,' ')+'」'+k+' 應該是 '+v[k]);});}
 for(const k in NAMES)for(const f in NAMES[k]){const has=NAMES[k][f].test(rd(f)),want=v.keys.includes(k);if(has!==want)b.push(f+(want?' 沒有提到 ':' 不該提到 ')+k);}
 for(const[f,n,u]of LIMIT){const s=rd(f),k=u==='bytes'?Buffer.byteLength(s):[...s.trimEnd()].length;if(k>n)b.push(f+' 超過 '+n+(u==='bytes'?' 位元組：':' 字元：')+k);}return b;}
function write(v){for(const[f,re,...ks]of RULES){const s=rd(f),m=re.exec(s);if(!m)continue;let i=0;const t=m[0].replace(/\d+(\.\d+)?/g,x=>i<ks.length&&x===m[i+1]?String(v[ks[i++]]):x);if(t!==m[0]){fs.writeFileSync(path.join(A,f),s.replace(m[0],t));console.log(f,m[0].replace(/\n/g,' '),'→',t.replace(/\n/g,' '));}}}
// 1.8、1.8.1 段落以外的程式（版號兩行換成 ?）：和 1.7.0 比對用。重存指紋：git show c4d1cd3:index.html | node tools/m18/nums.js base
const outside18=s=>{for(const t of s.match(/\/\* ===== \[(?:1\.(?:8(?:\.1)?|9)|2\.0)-[A-Z]+\] end ===== \*\//g)||[]){const n=/\[(.*?)\]/.exec(t)[1],a=s.indexOf('/* ===== ['+n+'] ');s=s.slice(0,a)+s.slice(s.indexOf(t)+t.length+1);}
 const lines=s.replace(/\n+\}\)\(\);\n<\/script>\n<\/body>/,'\n})();\n</script>\n</body>').replace(/const GAME_VERSION='[\d.]+'/,"const GAME_VERSION='?'").replace(/APP_VERSION='[\d.]+'/,"APP_VERSION='?'").split('\n');return{lines,sha:require('crypto').createHash('sha256').update(lines.join('\n')).digest('hex')};};
module.exports={outside18,inpage,RULES,NAMES,check,pending,write};
if(require.main===module&&process.argv[2]==='base'){const s=fs.readFileSync(0,'utf8'),o=outside18(s);fs.writeFileSync(path.join(__dirname,'base17.json'),JSON.stringify({from:process.argv[3]||'c4d1cd3（1.7.0）',n:o.lines.length,sha:o.sha,consent:/id="iapConsent">([^<]+)</.exec(s)[1]},null,1)+'\n');console.log('已存',o.lines.length,o.sha);}
else if(require.main===module)(async()=>{const {open}=require('../hq/lib');const P=await open(390,844,1,{init:`window.__APP=1;window.__IAP_FORCE=1;localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});await P.pg.waitForFunction(()=>window.__bootOK,null,{timeout:300000});const v=await P.pg.evaluate(inpage);await P.br.close();
 console.log(JSON.stringify(v));if(process.argv[2]==='write')write(v);const b=check(v);console.log(b.length?b.join('\n'):'文字和程式一致');process.exit(b.length?1:0);})();
