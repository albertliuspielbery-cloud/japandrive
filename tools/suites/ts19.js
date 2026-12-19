// new levels: whole level driven by the coach policy (player inputs = coachPolicy), 0 accidents
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
if(process.env.NEG)await pg.addInitScript(()=>{window.__NEG=1;});await pg.goto('file://'+process.cwd()+'/'+(process.argv[2]||'test.html'),{timeout:120000});await pg.waitForTimeout(2500);
const out=await pg.evaluate(([keys,cars])=>{const D=window.__dojo;D.manual=true;const R={};const KMH=3.6;for(const car of cars){if(car!=='-')D.setCar(car);
 const until=(fn,cond,maxT)=>{let t=0;while(D.state()==='run'&&t<maxT){D.runFrame(1/60,fn(D.sim,t));if(D.trafficVisual&&D.TR&&D.TR.on)D.trafficVisual(1/60);/* [1.6-FIX2] 車流車模型跟著邏輯位置（照 toki16） */t+=1/60;if(cond&&cond(D.sim,t))break;}return t;};
 for(const k of keys){const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);const lv=D.LEVELS[i];const ev=[];let last={};let minGap=1e9,maxKmh=0;
  const lane=(s,kmh)=>{const a=D.posAt(Math.min(s.s+7+Math.max(s.u,0)*0.7,D.totalLen()-1),1.5);const w=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};const st=Math.max(-1,Math.min(1,w(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2+(s.speed>4?s.beta*2.5:0)));const v=s.speed*KMH;return{thr:v<kmh-1.5?0.3:0,brk:v>kmh+2?Math.min(0.8,(v-kmh)/12):0,steer:st,analog:true,steerAnalog:true};};
  const T=until(window.__NEG?(()=>lane(D.sim,30)):(()=>D.coachPolicy()),(s,t)=>{const st=lv._st;if(st&&st.npc)for(const n of st.npc){if(last[n.id]!==n.ph){ev.push(n.id+':'+n.ph+'@'+t.toFixed(0)+'s/'+s.s.toFixed(0));last[n.id]=n.ph;}}maxKmh=Math.max(maxKmh,s.speed*KMH);return false;},1500);
  const r=D.lastResult(),st=lv._st;R[car+'/'+k]={state:D.state(),simSec:Math.round(T),pend:st&&st.pend?st.pend.reason:null,grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats&&r.stats.map(x=>x.join(':')).join(' | '),maxKmh:+maxKmh.toFixed(1),events:ev.join(' ')};}
 }return R;},[(process.env.KEYS||'okinawa,biei,gifu,kyushu').split(','),process.argv.slice(3).length?process.argv.slice(3):['-']]);
for(const k in out)console.log(k.padEnd(10),JSON.stringify(out[k],null,0));console.log('errs',errs);await br.close();})();
