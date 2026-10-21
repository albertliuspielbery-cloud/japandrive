// v10b: 教練提示不擋路面 / 新車款物理 / FR / 選車 UI
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const LINES=[['long','卡住了：試試倒車——排 R 慢慢退出來；不行就前後輕輕來回晃（V 切換 D／R、油門輕踩，雪地模式更好脫困），一直重踩只會越陷越深','warn'],
 ['danger','車尾往右滑 → 油門慢慢收、不踩煞車，方向盤往右帶（朝路的方向）','danger'],['rule','止まれ要停到底，輪胎完全不動再走','danger'],
 ['zone','下交流道後先有一段山路才進市區：彎多、背陰處結冰，彎前直線就減速。進市區後一般道路兩車道，路口停止線前常有鏡面冰。正前方看得到淺間山','info'],
 ['stuck','車子卡在雪裡，拖回車道…','warn'],['gap','車距太近：雪地至少保持 4 秒（前車過路標後數到 4）','warn']];
const MEASURE=`((lines)=>{const D=window.__dojo,W=innerWidth,H=innerHeight,road={l:.2*W,t:.25*H,r:.8*W,b:.9*H},out={};
 for(const[k,t,kind]of lines){D.coachSay&&D.GC&&(D.GC.last={});const c=document.getElementById('coach');
  // call through the real coach() (all wrappers) with a high priority so it is shown
  D.coachSayK?D.coachSayK(t,kind):D.coachSay(t,kind);const r=c.getBoundingClientRect();const ix=Math.max(0,Math.min(r.right,road.r)-Math.max(r.left,road.l))*Math.max(0,Math.min(r.bottom,road.b)-Math.max(r.top,road.t));
  out[k]={text:c.textContent,chars:c.textContent.length,rect:[r.left,r.top,r.width,r.height].map(Math.round),roadOverlapPct:+(ix/((road.r-road.l)*(road.b-road.t))*100).toFixed(2),hidden:c.hidden};}
 const w=document.getElementById('m9warn');if(w){const r=w.getBoundingClientRect();out.warnTop=Math.round(r.top);}
 out.maxOverlapPct=Math.max(...lines.map(l=>out[l[0]].roadOverlapPct));return out;})`;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const R={};
for(const[vw,vh,mob]of[[844,390,1],[1000,460,1],[390,844,1],[1280,760,0]]){const ctx=await br.newContext(mob?{viewport:{width:vw,height:vh},isMobile:true,hasTouch:true}:{viewport:{width:vw,height:vh}});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(vw+':'+e.message));await route(pm);
 await pm.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pm.waitForTimeout(2000);
 for(const lv of['karuizawa','pad']){await pm.evaluate(k=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===k));if(k==='karuizawa')D.teleport(2600,30/3.6);D.hud();D.hud();},lv);await pm.waitForTimeout(300);
  R[vw+'x'+vh+' '+lv]=await pm.evaluate(MEASURE+'('+JSON.stringify(LINES)+')');}
 if(mob&&vw===844){R.repeatWithin8s=await pm.evaluate(()=>{const D=window.__dojo;D.GC.last={};const c=document.getElementById('coach');D.coachSayK('車距太近：雪地至少保持 4 秒','warn');const a=c.textContent;D.coachSayK('前方彎道：直線上先降到 30','info');const b=c.textContent;
   c.hidden=true;D.coachSayK('車距太近：雪地至少保持 4 秒','warn',1);return{first:a,second:b,repeatShown:!c.hidden&&c.textContent===a};});
  R.pauseHistory=await pm.evaluate(()=>{document.getElementById('bPause').click();const li=[...document.querySelectorAll('#gmCoachHist li')].map(l=>l.textContent);document.getElementById('psGo').click();return li;});
  // car picker on the phone
  R.carUIphone=await pm.evaluate(()=>{const D=window.__dojo;D.openMenu();const d=document.querySelector('#menu details.panel');d.open=true;const g=document.getElementById('gmCars');g.scrollIntoView();const W=innerWidth;
   const bad=[...g.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1);}).length;const cards=g.querySelectorAll('.gm-car').length;
   const f=k=>{g.querySelector('[data-f="'+k+'"]').click();return[...g.querySelectorAll('.gm-car')].filter(c=>!c.hidden).map(c=>c.dataset.v).join(',');};
   const o={cards,overflowing:bad,f2:f('2'),f5:f('5'),f8:f('8'),fh:f('h')};f('all');g.querySelector('[data-v="hiace"]').click();o.afterPick={vehType:D.VEH.type,layout:D.VEH.layout,m:D.VEH.m,carMesh:D.car().userData.type,driveLabel:document.querySelector('[data-set="drive"] [data-v="ff"]').textContent};
   g.querySelector('[data-v="forester"]').click();o.forester={layout:D.VEH.layout,ffHidden:document.querySelector('[data-set="drive"] [data-v="ff"]').hidden};g.querySelector('[data-v="yaris"]').click();o.backToYaris=D.VEH.type+' '+D.VEH.layout;return o;});}
 await ctx.close();}
// ---------- physics ----------
const pg=await br.newPage({viewport:{width:1280,height:760}});pg.on('pageerror',e=>errs.push('d:'+e.message));await route(pg);await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2000);
R.phys=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const KMH=3.6,out={brake:{},under:{},fr:{}};const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const steerTo=(s,k=2.2)=>{const a=D.posAt(s.s+8+Math.max(s.u,0)*0.8,1.5);return Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*k));};
 const all=['kei','aqua','fit','yaris','prius','forester','freed','sienta','noah','serena','alphard','hiace'];
 for(const ty of all){D.setCar(ty);D.setL(1);const s=D.sim;s.u=40/KMH;s.speed=s.u;s.hold=false;const s0=s.s;let t=0;while(s.speed>0.05&&t<20){D.physStep(1/240,{thr:0,brk:1,steer:0,analog:true,steerAnalog:true});t+=1/240;}out.brake[ty]=+(s.s-s0).toFixed(1);}
 for(const ty of['kei','aqua','fit','forester','freed','noah','serena','hiace']){D.setCar(ty);const row={};for(const kmh of[38,44,48]){D.startLevel(4);const s=D.sim;let t=0,maxB=0;
   while(D.state()==='run'&&t<80){const v=s.speed*KMH;D.runFrame(1/60,{thr:v<kmh-1?0.3:0,brk:v>kmh+1?Math.min(1,(v-kmh)/10):0,steer:steerTo(s),analog:true,steerAnalog:true});t+=1/60;if(s.s>200&&s.s<280)maxB=Math.max(maxB,Math.abs(s.beta));}
   const r=D.lastResult();row[kmh]=r.grade+(r.grade==='X'?'('+r.title+')':'')+' β'+(maxB*57.3).toFixed(1);}out.under[ty]=row;}
 // FR vs FF: same Hiace body, only the driven axle differs (2WD)
 D.settings.drive='ff';D.setCar('hiace');
 for(const lay of['fr','ff']){const o={};
  // slope start (L1, 4 % uphill, ice at the start): full throttle for 6 s, no SNOW mode, VSC off
  D.settings.vsc='off';D.startLevel(0);D.VEH.layout=lay;const s=D.sim;let t=0,maxB=0,spinT=0,yawSum=0;while(t<6&&D.state()==='run'){D.runFrame(1/60,{thr:0.8,brk:0,steer:steerTo(s),analog:true,steerAnalog:true});t+=1/60;maxB=Math.max(maxB,Math.abs(s.beta));if(s.spin)spinT+=1/60;}
  o.slope={dist6s:+(s.s-D.LEVELS[0].startS).toFixed(1),maxBetaDeg:+(maxB*57.3).toFixed(1),spinSec:+spinT.toFixed(2)};
  // power in a snowy bend (L5 curve, 40 km/h then 60 % throttle mid-corner), VSC off: rear slip
  D.startLevel(4);D.VEH.layout=lay;t=0;maxB=0;let overT=0;while(D.state()==='run'&&t<60){const v=s.speed*KMH;const inBend=s.s>200&&s.s<280;D.runFrame(1/60,{thr:inBend?0.6:(v<40?0.3:0),brk:0,steer:steerTo(s),analog:true,steerAnalog:true});t+=1/60;if(inBend){maxB=Math.max(maxB,Math.abs(s.beta));if(s.over)overT+=1/60;}}
  const r=D.lastResult();o.bendPowerOn={result:r?r.grade+' '+r.title:D.state(),maxBetaDeg:+(maxB*57.3).toFixed(1),oversteerSec:+overT.toFixed(2)};
  // L6 oversteer level, no countersteer
  D.startLevel(5);D.VEH.layout=lay;t=0;maxB=0;while(D.state()==='run'&&t<80){const v=s.speed*KMH;D.runFrame(1/60,{thr:v<42?0.4:0,brk:0,steer:D.LEVELS[5]._st.kicked?0.1:steerTo(s),analog:true,steerAnalog:true});t+=1/60;maxB=Math.max(maxB,Math.abs(s.beta));}
  const r2=D.lastResult();o.overLevel={result:r2.grade+' '+r2.title,maxBetaDeg:+(maxB*57.3).toFixed(1)};out.fr[lay]=o;}
 D.settings.vsc='on';D.settings.drive='4wd';D.setCar('yaris');return out;});
await pg.close();
for(const k in R)console.log(k.padEnd(22),JSON.stringify(R[k]));console.log('errs',errs);await br.close();})();
