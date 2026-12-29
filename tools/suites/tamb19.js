// [1.9-AMB] 無限雪路教練讓緊急車輛：固定亂數跑很多趟都不能被記「沒有靠左讓行」；慢速時出現也要先靠左再停；規則沒有放寬
// 用法：node tools/suites/tamb19.js（先 cd tools && node gen_pages.js）；N=60（趟數）、S0=2000（第一個亂數）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const R=[];const ok=(n,c,i)=>{R.push([n,!!c]);console.log((c?'PASS ':'FAIL ')+n+(i!=null?'  '+(typeof i==='string'?i:JSON.stringify(i)).slice(0,600):''));};
(async()=>{const F=path.join(env.WORK,'test_amb19.html');{let s=fs.readFileSync(path.join(env.WORK,'test.html'),'utf8');const mk='\n})();\n</script>\n</body>';if(s.split(mk).length!==2)throw new Error('找不到檔尾');fs.writeFileSync(F,s.replace(mk,()=>'\nwindow.__ev=s=>eval(s);'+mk));}
const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await br.newPage({viewport:{width:402,height:300}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{try{localStorage.setItem('snowdojo.tut','1');}catch(e){}});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(env.http+F,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.amb19,null,{timeout:240000});await pg.waitForTimeout(600);
await pg.evaluate(()=>{const D=window.__dojo,G=window.__ev('G23');D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='endless');
 // 固定亂數跑一趟。slow：救護車快出現時把速度壓在 slow km/h；player：不讓的人（一直開 45、不靠左）
 window.AMB=(seed,o)=>{o=o||{};let a=seed*7919+13;const _r=Math.random,_d=Date.now;Date.now=()=>1.7e12+seed*100003;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};D.amb19.on=o.on!==false;
  try{D.openBrief(i);D.startLevel(i);let t=0,j=null;const seen=[];while(D.state()==='run'&&t<(o.T||300)){const f=D.coachPolicy(),c=D.sim,k=c.speed*3.6;const e=G.ev.find(q=>q.k==='amb');
    if(o.slow&&e&&(!e.ph||e.ph==='idle')&&c.s>e.s-90&&k>o.slow){f.thr=0;f.brk=Math.max(f.brk,.25);}
    if(o.player&&e&&e.ph==='come'){f.brk=0;f.thr=k<40?.4:0;const p=D.posAt(c.s+9,1.5),w=Math.atan2(p.x-c.x,p.z-c.z)-c.psi;f.steer=Math.max(-1,Math.min(1,Math.atan2(Math.sin(w),Math.cos(w))*2.2));}
    D.runFrame(1/60,f);t+=1/60;const q=G.ev.find(q=>q.k==='amb'&&q.judged&&!seen.includes(q));if(q){seen.push(q);j={dir:q.dir||'rear',d:+c.d.toFixed(2),kmh:Math.round(c.speed*3.6),t:Math.round(t),v:q.v||''};if(o.stop)break;}}
   return{seed,j,n:seen.length,v:D.GRU.v.map(x=>x.k),acc:(D.L()._st||{}).acc||0,t:Math.round(t)};}finally{Math.random=_r;Date.now=_d;D.amb19.on=true;}};});
const N=+(process.env.N||60),S0=+(process.env.S0||2000);
// 1 以前沒過的 5 個亂數＋N 趟
{const r=[];for(const s of[1013,1075,1119,1137,1145].concat([...Array(N)].map((_,k)=>S0+k)))r.push(await pg.evaluate(s=>window.AMB(s),s));const bad=r.filter(x=>x.v.includes('amb23')),am=r.filter(x=>x.j),mn=am.reduce((m,x)=>Math.min(m,x.j.d),9);
 ok(r.length+' 趟（出現緊急車輛 '+am.length+' 趟）都有讓、離右線最近 '+mn+'（規則 1.75）',!bad.length&&am.length>=20&&mn>=1.9,bad.map(x=>[x.seed,x.j,x.v]));
 const oth=r.filter(x=>x.v.length);ok('這幾趟也沒有別的違規',!oth.length,oth.map(x=>[x.seed,x.v]));}
// 2 慢慢開的時候出現（時速 6、12、18）：後方、對向都要靠好；關掉修正會抓得到（證明這個情況真的有測到）
{const on=[],off=[];for(let s=0;s<10;s++)for(const k of[6,12,18]){on.push(Object.assign(await pg.evaluate(([s,k])=>window.AMB(s,{slow:k,stop:true}),[3000+s,k]),{k}));if(k!==6)off.push(await pg.evaluate(([s,k])=>window.AMB(s,{slow:k,stop:true,on:false}),[3000+s,k]));}
 const A=on.filter(x=>x.j),bad=A.filter(x=>x.v.includes('amb23')),dirs=[...new Set(A.map(x=>x.j.dir))];ok('慢速時出現 '+A.length+' 次（'+dirs.join('、')+'）都有靠左讓行',A.length>=9&&dirs.length>=2&&!bad.length,bad.map(x=>[x.seed,x.k,x.j]));
 for(const s of[1013,1075,1119,1137,1145])off.push(await pg.evaluate(s=>window.AMB(s,{on:false}),s));
 const o=off.filter(x=>x.j&&x.v.includes('amb23'));ok('關掉修正時同樣情況會被記違規（測試抓得到）',o.length>=1,o.length+' 次，例如 '+JSON.stringify(o[0]&&o[0].j));}
// 3 規則沒放寬：不讓的人照樣被記
{let r=[];for(let s=0;s<8&&r.length<3;s++){const x=await pg.evaluate(s=>window.AMB(s,{player:true,stop:true}),3000+s);if(x.j||x.v.includes('amb23'))r.push(x);}ok('一直開、不靠左的人照樣被記違規',r.length>=2&&r.every(x=>x.v.includes('amb23')),r.map(x=>[x.j,x.v]));}
ok('沒有網頁錯誤',!errs.length,errs.slice(0,3));const f=R.filter(x=>!x[1]);console.log('SUMMARY tamb19 '+(R.length-f.length)+'/'+R.length+' pass'+(f.length?'  FAIL: '+f.map(x=>x[0]).join('；'):''));await br.close();try{fs.unlinkSync(F);}catch(e){}process.exit(f.length?1:0);})().catch(e=>{console.log('FAIL crash',e);process.exit(2);});
