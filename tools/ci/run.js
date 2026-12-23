// [1.8-CI] 一台機器依序跑分到的項目（一項一項交給 tools/long.sh，跟本機同一支程式），判斷、已知不穩定的重跑一次、寫 results.json 和完整輸出
// 用法：ITEMS="t31 t36" OUT=<資料夾> node tools/ci/run.js（要先打包好；瀏覽器 CHROMIUM）
const fs=require('fs'),path=require('path'),cp=require('child_process');const C=require('./config'),judge=require('./judge');
const R=path.join(__dirname,'..','..'),OUT=path.resolve(process.env.OUT||path.join(R,'tools','work','ci','out')),items=process.env.ITEMS.trim().split(/\s+/),rows=[];fs.mkdirSync(OUT,{recursive:true});
const show=(d,x)=>{const f=path.join(d,file(x));if(fs.existsSync(f))console.log(fs.readFileSync(f,'utf8').split('\n').map(l=>l.slice(0,1500)).join('\n'));
 const l=path.join(d,'l10n_full','leftovers.txt');if(/^tl10n/.test(x)&&fs.existsSync(l))console.log('沒翻到的：\n'+fs.readFileSync(l,'utf8'));};   // 完整輸出印在紀錄裡：bash tools/ci.sh <名稱> 配 LOG=<項目> 看得到
const file=x=>x.replace(/[:+=,]/g,'_')+'.txt';
function once(x,dir){fs.mkdirSync(dir,{recursive:true});const t=Date.now();
 cp.spawnSync('bash',['tools/long.sh',x],{cwd:R,stdio:'inherit',env:Object.assign({},process.env,{RES:dir,LOCK:path.join(dir,'lock'),NOBUILD:'1'})});
 const f=path.join(dir,file(x)),S=path.join(dir,'summary.txt'),ls=fs.existsSync(S)?fs.readFileSync(S,'utf8').split('\n').filter(l=>l.includes('| '+x+' | exit ')):[],m=/\| exit (\d+) \| (\d+)s/.exec(ls.pop()||'');
 const r=judge(fs.existsSync(f)?fs.readFileSync(f,'utf8'):'',m?+m[1]:-1);r.sec=m?+m[2]:Math.round((Date.now()-t)/1000);return r;}
for(const x of items){console.log('::group::'+x);let r=once(x,path.join(OUT,'log'));show(path.join(OUT,'log'),x);const known=C.flaky[x.replace(/[@+].*$/,'')]||[];
 if(!r.pass&&r.fails.length&&known.length&&r.fails.every(f=>known.some(k=>f.split(' ').slice(1,4).includes(k)))){console.log('只有已知不穩定的檢查沒過（'+known.join('、')+'），重跑一次');const a=r;r=once(x,path.join(OUT,'log2'));show(path.join(OUT,'log2'),x);r.first={sum:a.sum,why:a.why,fails:a.fails,sec:a.sec};r.again=true;}
 console.log('::endgroup::');console.log((r.pass?(r.again?'重跑才過 ':'過 '):'沒過 ')+x+'  '+r.sec+' 秒  '+(r.sum||'')+(r.why.length?'  ['+r.why.join('；')+']':''));
 rows.push(Object.assign({item:x,shard:+(process.env.SHARD||0)},r));fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify({rows},null,1));}
// 沒過也正常結束：整體過不過由彙總工作判斷（一台裡有一項沒過，不影響同一台後面的項目）
