// [1.2-N1] 車內導航（方案 A）：轉彎同步、出口看板時機、出口點＝匝道、每關都建得起來、HUD 顯示規則、換關貼圖不增加
// 用法：node tools/suites/tnav.js（中文 test.html）；TF=en_test.html node tools/suites/tnav.js（英文：導航字沒有中日文）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(24),info==null?'':JSON.stringify(info).slice(0,700));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const TF=process.env.TF||'test.html',EN=/^en/.test(TF);
const pg=await br.newPage({viewport:{width:430,height:932}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.n1,null,{timeout:900000});await pg.waitForTimeout(500);
const R=await pg.evaluate(async(EN)=>{const D=window.__dojo,N=D.n1,idx=k=>D.LEVELS.findIndex(l=>l.key===k),o={};
 const start=k=>{D.manual=true;D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
 const raf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
 // 1 轉彎同步（沖繩 420 m 右轉）：開車經過時距離遞減，過了轉彎點換下一個動作
 start('okinawa');D.teleport(250,40/3.6);const smp=[];for(let i=0;i<60*40&&D.state()==='run'&&D.sim.s<470;i++){D.runFrame(1/60,D.coachPolicy());if(i%6===0){const a=N.at(D.sim.s);smp.push([+D.sim.s.toFixed(1),a.k,a.ns,+a.dist.toFixed(1)]);}}
 const before=smp.filter(x=>x[0]<417),after=smp.filter(x=>x[0]>424);let mono=true;for(let i=1;i<before.length;i++)if(before[i][3]>before[i-1][3]+1e-6||before[i][1]!=='right')mono=false;
 o.sync={n:smp.length,mono,first:before[0],last:before[before.length-1],after:after[0],errSum:before.reduce((m,x)=>Math.max(m,Math.abs(x[2]-x[0]-x[3])),0)};
 // 2 畫面裡的數字＝遊戲位置（實際每 200 ms 重畫的 N1V.last）
 N.view(true);D.manual=false;start('karuizawa');D.teleport(1700,80/3.6);await raf(3);for(let i=0;i<20;i++)D.runFrame(1/60,D.coachPolicy());N.frame(true);const L1=D.N1V.last;o.frameSync={nx:L1.nx.k,ns:Math.round(L1.nx.s),dist:+L1.dist.toFixed(1),simS:+D.sim.s.toFixed(1),diff:+Math.abs(L1.nx.s-D.sim.s-L1.dist).toFixed(2)};
 D.manual=true;
 // 3 出口看板出現時機：出口前 2000 m 內才出現；ETC 前 700 m 內
 const ban=(k,ex,dd)=>{start(k);const a=N.at(ex-dd-5),b=N.at(ex-dd+5);return{far:a.ban,near:b.ban,k:b.k,ns:Math.round(b.ns)};};
 o.banExit=ban('karuizawa',2330,2000);o.banEtc=ban('hwy',60,700);o.banEtc2=(()=>{start('gifu');return{a:N.at(2040).ban&&N.at(2040).k==='exit',b:N.at(2060).ban,k:N.at(2060).k,ns:Math.round(N.at(2060).ns)};})();
 // 4 出口點＝匝道起點（地名表的道路類型：出口前是高速、出口後是匝道）
 o.exits={};for(const [k,ex] of [['karuizawa',2330],['gifu',2050],['kyushu',1500],['hwy',1500],['okinawa',2100]]){start(k);const M=N.cache().M.filter(m=>m.k==='exit'||m.k==='end');const a=N.at(ex-30),b=N.at(ex+30);
  o.exits[k]={M:M.map(m=>m.k+'@'+Math.round(m.s)),want:ex,before:a.rtype,after:b.rtype,to:a.to||a.at};}
 // 5 每關：建得起來、動作都在路線上、英文沒有中日文
 o.levels={};const CJK=/[぀-ヿ㐀-鿿]/;
 for(const lv of D.LEVELS){if(lv.quiz)continue;start(lv.key);const C=N.cache();if(!C){o.levels[lv.key]={bad:1};continue;}const tl=D.totalLen();
  const txt=[];for(let s=0;s<Math.min(tl,C.fin);s+=50){const a=N.at(s);txt.push(a.to,a.at,a.road);}
  o.levels[lv.key]={n:C.M.length,M:C.M.map(m=>m.k+'@'+Math.round(m.s)).join(' '),inRange:C.M.every(m=>m.s>0&&m.s<=tl+1),fin:Math.round(C.fin),buildMs:D.N1V.buildMs,predraw:D.N1V.predraw,
   road:N.at(10).road,cjkEn:EN?txt.filter(t=>t&&CJK.test(t)).slice(0,3):[]};}
 // 6 HUD 顯示規則（直拿 430×932、車內視角）
 N.view(true);D.manual=false;start('okinawa');D.teleport(300,30/3.6);for(let i=0;i<3;i++)D.runFrame(1/60,D.coachPolicy());await raf(3);
 const step=()=>{N.frame(true);return N.hud()&&N.hud().vis;};
 o.hud={run:step()};
 const G=N.GR();G.on=true;o.hud.replay=step();G.on=false;
 D.guide.demo=true;o.hud.demo=step();D.guide.demo=false;
 o.hud.back=step();
 // 教練提示：搬到 HUD 的位置 → HUD 讓位；收起來 → HUD 回來
 const ce=document.getElementById('coach');N.coach('前方路口右轉，先打方向燈','info',5);const r=N.hud().rect;const st0=ce.getAttribute('style');ce.style.cssText+=';position:fixed;left:'+r.x0+'px;top:'+r.y0+'px;width:'+Math.max(40,r.x1-r.x0)+'px;transform:none';o.hud.coachOver=step();
 const cr=ce.getBoundingClientRect();o.hud.coachRect=[cr.left,cr.top,cr.right,cr.bottom].map(Math.round);
 if(st0==null)ce.removeAttribute('style');else ce.setAttribute('style',st0);ce.hidden=true;o.hud.coachGone=step();o.hud.rect=r;
 // 實際位置：直拿時教練提示（真的版面）和 HUD 不重疊
 N.coach('前方路口右轉，先打方向燈','info',5);await raf(2);const cr2=ce.getBoundingClientRect();o.hud.coachReal=[cr2.left,cr2.top,cr2.right,cr2.bottom].map(Math.round);o.hud.withCoach=step();ce.hidden=true;
 N.view(false);await raf(2);o.hud.chase=step();N.view(true);
 // 結算：開到終點
 start('start');N.view(true);D.teleport(70,15/3.6);for(let i=0;i<60*8&&D.state()==='run';i++)D.runFrame(1/60,{thr:.3,brk:0,steer:0});N.frame(true);o.hud.result={state:D.state(),vis:N.hud().vis};
 D.manual=true;
 // 7 換關 8 次：貼圖、幾何不增加
 const mem=[];for(const k of ['okinawa','karuizawa','city','endless','pad','gifu','okinawa','karuizawa']){start(k);D.runFrame(1/60,{thr:0,brk:1,steer:0});N.frame(true);mem.push(N.mem());}
 o.mem={first:mem[1],last:mem[7]};
 // 8 無限模式：換段時重建（odo 繼續）
 start('endless');const w0=N.cache();D.teleport(D.totalLen()-210,20/3.6);for(let i=0;i<60*3;i++)D.runFrame(1/60,D.coachPolicy());const w1=N.cache();o.endless={rebuilt:w0!==w1,tl:D.totalLen(),odo:N.state()?N.state().odo:null,k:N.at(D.sim.s).k};
 return o;},EN);
console.log(JSON.stringify(R).slice(0,6000));
const S=R.sync;ok('sync-dist-decreasing',S.mono&&S.n>20&&S.errSum<0.01,S);ok('sync-next-after-turn',S.after&&S.after[1]!=='right'&&S.after[2]>430,S.after);
ok('frame-sync',R.frameSync.diff<0.01&&R.frameSync.nx==='exit',R.frameSync);
ok('banner-exit-2000m',!R.banExit.far&&R.banExit.near&&R.banExit.k==='exit',R.banExit);ok('banner-etc-700m',!R.banEtc.far&&R.banEtc.near,R.banEtc);ok('banner-exit-then-etc',R.banEtc2.a&&R.banEtc2.b&&R.banEtc2.k==='etc'&&R.banEtc2.ns===2200,R.banEtc2);
for(const k in R.exits){const e=R.exits[k];ok('exit-at-ramp-'+k,e.M.some(m=>Math.abs(+m.split('@')[1]-e.want)<=2)&&e.before==='exp'&&e.after==='ramp',e);}
for(const k in R.levels){const l=R.levels[k];ok('level-'+k,!l.bad&&l.inRange&&l.road&&(!EN||!l.cjkEn.length)&&l.buildMs<400,l);}
const H=R.hud;ok('hud-run',H.run===true,H);ok('hud-replay-hidden',H.replay===false);ok('hud-demo-hidden',H.demo===false);ok('hud-back',H.back===true);ok('hud-coach-yields',H.coachOver===false&&H.coachGone===true,H);{const c=H.coachReal,r=H.rect,ov=!(c[2]<r.x0||c[0]>r.x1||c[3]<r.y0||c[1]>r.y1);ok('hud-coach-real-layout',!ov?H.withCoach===true:H.withCoach===false,{coach:c,hud:r,overlap:ov,vis:H.withCoach});}ok('hud-chase-hidden',H.chase===false);ok('hud-result-hidden',H.result.state!=='run'&&H.result.vis===false,H.result);
ok('mem-stable',R.mem.last.textures<=R.mem.first.textures&&R.mem.last.geometries<=R.mem.first.geometries+5,R.mem);
ok('endless-rebuild',R.endless.rebuilt&&R.endless.odo>0,R.endless);
ok('no-page-errors',!errs.length,errs.slice(0,5));
const pass=res.filter(r=>r[1]).length;console.log('SUMMARY',pass+'/'+res.length);console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();})();
