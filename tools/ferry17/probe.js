// [1.7-FERRY] 探針：教練開完整趟（兩條航線），記各階段時間、錯誤；SHOT=1 在各階段截圖到 work/ferry17/
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/ferry17/probe.js（先 python3 app/mkapp.py）；LINES=hok,kyu HQ=off
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'ferry17');fs.mkdirSync(OUT,{recursive:true});
const HQ=process.env.HQ||'off',LINES=(process.env.LINES||'hok').split(','),SHOT=process.env.SHOT!=='0',VIEW=process.env.VIEW==='in';
(async()=>{const {br,pg,errs}=await open(430,932,+(process.env.DPR||1.5));const t0=Date.now();
 console.log('fyerr',await pg.evaluate(()=>({n:window.__dojo.fy17&&window.__dojo.fy17.FY.err,k:!!window.__dojo.fy17,lv:window.__dojo.LEVELS.findIndex(l=>l.key==='ferry17')})));
 const shot=async(n)=>{if(!SHOT)return;await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await pg.screenshot({path:path.join(OUT,n+'.png')});};
 for(const ln of LINES){
  const b=await pg.evaluate(([ln,HQ,VIEW])=>{const D=window.__dojo,E=window.__ev;D.manual=true;E(`settings.hq='${HQ}';HQL.drop=0;hqRefresh()`);E('visSetView')(VIEW);D.fy17.applyLine(ln);const i=D.LEVELS.findIndex(l=>l.key==='ferry17');try{E('disposeWorld()');}catch(e){}const t=performance.now();D.openBriefX?0:0;E('openBrief')(i);const ms=performance.now()-t;const W=D.fy17.FYW;return{ms:Math.round(ms),fyms:W.ms,tri:W.tri,triA:W.triA,col:W.col&&W.col.length,near:W.lay&&W.lay.near.length,far:W.lay&&W.lay.far.length,kids:E('world.children.length'),err:D.fy17.FY.err,state:D.state()};},[ln,HQ,VIEW]);
  console.log(ln,'build',JSON.stringify(b));await pg.waitForTimeout(900);await shot(ln+'_0brief');
  await pg.evaluate(()=>{const D=window.__dojo;D.startLevel(D.LEVELS.findIndex(l=>l.key==='ferry17'));window.__fp=null;});
  const want=(process.env.AT||'q:1,w:3,up:6,rs1,up2,deck0,deck:9,dk4,park,sail:2,sail:6,wake,off:9,down,out:2,end').split(',');
  let k=0,last='';
  for(let n=0;n<420&&k<want.length;n++){
   const r=await pg.evaluate(async(w)=>{const D=window.__dojo,E=window.__ev,F=D.fy17;let q;const [a,b]=w.split(':');
     for(let i=0;i<40;i++){q=F.q();const t=E('stats').t;if(D.state()!=='run')return{hit:w==='end',st:D.state(),q,t,res:D.lastResult()};
      if(!window.__fp||window.__fp.ph!==(q&&q.ph)){window.__fp={ph:q&&q.ph,t};}
      const dtp=t-window.__fp.t;let hit=false;if(q){if(w==='rs1')hit=q.rs===1&&D.sim.speed<.2;else if(w==='up2')hit=q.rs===2&&D.sim.speed>.8;else if(w==='deck0')hit=q.ph==='deck'&&q.dk===1&&D.sim.s>188;else if(w==='dk4')hit=q.dk===4&&D.sim.speed<.1;else if(a===q.ph&&dtp>=(+b||0.1))hit=true;}
      if(hit)return{hit:true,s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),v:+(D.sim.speed*3.6).toFixed(1),t:+t.toFixed(1),ph:q.ph,gap:+q.gap.toFixed(2),g:q.g,err:F.FY.err};
      if(q&&q.ph==='wake'&&dtp>.6)F.wakeGo();if(q&&q.ph==='park'&&dtp>1.3&&q.pk<5)F.parkTap(F.PK[q.pk]);
      D.runFrame(1/60,D.coachPolicy());E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);updateHud(performance.now())');}
     return{hit:false,s:+D.sim.s.toFixed(1),ph:q&&q.ph,t:E('stats').t};},want[k]);
   if(r.hit){console.log(ln,want[k],JSON.stringify(r).slice(0,900));await shot(ln+'_'+String(k+1).padStart(2,'0')+want[k].replace(':',''));k++;}
   else if(r.st&&r.st!=='run'){console.log(ln,'ENDED at',want[k],JSON.stringify(r).slice(0,1200));if(want[k]!=='end')break;}
  }
  await pg.waitForTimeout(700);await shot(ln+'_99result');}
 console.log('errs',JSON.stringify(errs.slice(0,10)),'time',((Date.now()-t0)/1000)|0);await br.close();})().catch(e=>{console.log('ERR',e);process.exit(1);});
