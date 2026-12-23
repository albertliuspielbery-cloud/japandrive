// [1.8-CI] 彙總：把每台的 results.json 併成一張表（印在紀錄裡＋GitHub 的 job summary），少跑的項目也算沒過；有任何沒過 exit 1
// 用法：node tools/ci/report.js <plan.json> <放各台結果的資料夾> [輸出 results.json]
const fs=require('fs'),path=require('path');const P=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),rows=[];
const walk=d=>{for(const e of fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}):[]){const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(e.name==='results.json')rows.push(...JSON.parse(fs.readFileSync(f,'utf8')).rows);}};walk(process.argv[3]);
const by=new Map(rows.map(r=>[r.item,r])),out=P.items.map(x=>by.get(x)||{item:x,pass:false,sum:'',why:['沒跑到（那台機器中斷或逾時）'],fails:[],sec:0,shard:(P.shards.find(s=>s.items.includes(x))||{}).n});
const st=r=>r.pass?(r.again?'重跑才過':'過'):'沒過',ord={'沒過':0,'重跑才過':1,'過':2};out.sort((a,b)=>ord[st(a)]-ord[st(b)]);
const esc=s=>String(s).replace(/\|/g,'｜').replace(/[\r\n]+/g,' '),bad=out.filter(r=>!r.pass),re=out.filter(r=>r.pass&&r.again);
const L=['| 結果 | 項目 | 檢查數 | 秒 | 總結／沒過的檢查 |','|---|---|---|---|---|',...out.map(r=>'| '+st(r)+' | '+esc(r.item)+' | '+(r.n==null?'':r.n)+' | '+r.sec+' | '+esc((r.sum||'')+(r.why.length?'〔'+r.why.join('；')+'〕':'')+(r.fails.length?' '+r.fails.slice(0,6).map(f=>f.slice(0,160)).join(' ／ '):'')+(r.first?'〔第一次沒過：'+r.first.fails.map(f=>f.slice(0,120)).join(' ／ ')+'〕':''))+' |')];
const head='共 '+out.length+' 項：過 '+(out.length-bad.length-re.length)+'、重跑才過 '+re.length+'、沒過 '+bad.length+'；留在本機沒跑 '+Object.keys(P.local).length+' 項'+(Object.keys(P.local).length?'（'+Object.entries(P.local).map(([k,v])=>k+'：'+v).join('；')+'）':'');
const span=rows.reduce((a,r)=>a+r.sec,0),txt=[(bad.length?'❌ ':'✅ ')+head,'','各項加起來 '+Math.round(span/60)+' 分鐘，分 '+P.shards.length+' 台同時跑；最久的一台 '+Math.round(Math.max(0,...P.shards.map(s=>rows.filter(r=>r.shard===s.n).reduce((a,r)=>a+r.sec+(r.first?r.first.sec:0),0)))/60*10)/10+' 分鐘（不含安裝）','',...L].join('\n');
console.log('=====CI-TABLE-BEGIN=====\n'+txt+'\n=====CI-TABLE-END=====');if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## 長測結果\n\n'+txt+'\n');
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify({rows:out},null,1));process.exitCode=bad.length?1:0;
