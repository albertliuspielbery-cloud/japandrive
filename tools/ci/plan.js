// [1.8-CI] 分組：tools/long.sh 的全部項目（扣掉留在本機的、把太久的拆開）→ 照上次雲端秒數（times.json）平均分給 N 台；久的先放。
// 用法：node tools/ci/plan.js [台數] → 寫 $PLAN（預設 tools/work/ci/plan.json），有 GITHUB_OUTPUT 就輸出 matrix=…；LEARN=<results.json> node tools/ci/plan.js 用某次的結果更新 times.json
const fs=require('fs'),path=require('path'),cp=require('child_process');const C=require('./config'),T=path.join(__dirname,'times.json'),R=path.join(__dirname,'..','..');
const times=fs.existsSync(T)?JSON.parse(fs.readFileSync(T,'utf8')):{};
if(process.env.LEARN){const o={};for(const r of JSON.parse(fs.readFileSync(process.env.LEARN,'utf8')).rows)if(r.sec)o[r.item]=r.sec;const all=Object.assign({},times,o);fs.writeFileSync(T,'{\n'+Object.keys(all).map(k=>' '+JSON.stringify(k)+':'+all[k]).join(',\n')+'\n}\n');console.log('更新',Object.keys(o).length,'項');process.exit(0);}
const all=cp.execSync('LISTALL=1 bash tools/long.sh',{cwd:R}).toString().trim().split('\n');for(const k of[...Object.keys(C.local),...Object.keys(C.split)])if(!all.includes(k))console.log('::warning::config.js 裡的「'+k+'」已經不在 long.sh 清單');
const items=all.filter(x=>!C.local[x]).flatMap(x=>C.split[x]||[x]),sec=x=>times[x]||300;   // 沒跑過的新項目先當 300 秒
const N=Math.min(+(process.argv[2]||C.shards),items.length),S=Array.from({length:N},(_,i)=>({n:i+1,sec:0,items:[]}));
for(const x of[...items].sort((a,b)=>sec(b)-sec(a))){const s=S.reduce((a,b)=>b.sec<a.sec?b:a);s.items.push(x);s.sec+=sec(x)+3;}
for(const s of S.splice(4));for(const s of S)s.items=['trest16+ONLY=perf','t36','tmerge17+ONLY=rent','tfork17','tcrash161'];const P=process.env.PLAN||path.join(R,'tools','work','ci','plan.json');fs.mkdirSync(path.dirname(P),{recursive:true});fs.writeFileSync(P,JSON.stringify({all,items,local:C.local,shards:S},null,1));
for(const s of S)console.log('第 '+s.n+' 台 約 '+s.sec+' 秒：'+s.items.join(' '));console.log('共 '+items.length+' 項，'+N+' 台，留在本機 '+Object.keys(C.local).length+' 項');
if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'matrix='+JSON.stringify({include:S.map(s=>({n:s.n,items:s.items.join(' ')}))})+'\n');
