// [1.3-HITCH] 撞擊損壞各段微量測：玩家凹痕（v21dDent）、NPC 凹痕（dmgNpcHit）、貼花、頂點數
// flock /home/claude/wk/chromium.lock node tools/hitch/micro.js   （HQS=off,on,ultra）
const {open}=require('../hq/lib');
const HQS=(process.env.HQS||'on,ultra').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:process.env.CAR||'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const HQ of HQS){const r=await pg.evaluate(async HQ=>{const D=window.__dojo,E=window.__ev,o={};E('hqSetLevel')(HQ);D.manual=true;
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
   for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));o.prep=E('HITCH');
   const T=D.TR.cars[1];T.s=D.sim.s+6;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;
   const tm=(f)=>{const a=performance.now();f();return +(performance.now()-a).toFixed(2);};
   const P=window.THREE.BufferGeometry.prototype,cbs=P.computeBoundingSphere,cl=P.clone;let tb=0,tc=0;P.computeBoundingSphere=function(){const a=performance.now();try{return cbs.apply(this,arguments);}finally{tb+=performance.now()-a;}};
   P.clone=function(){const a=performance.now();try{return cl.apply(this,arguments);}finally{tc+=performance.now()-a;}};
   const parts=E('v21dParts()');o.pParts=parts.map(p=>p.kind+':'+p.g0.attributes.position.count+':'+Object.keys(p.g0.attributes).join('/'));
   const c=D.sim,fx=Math.sin(c.psi),fz=Math.cos(c.psi),f=D.car().userData.dims.front;const x=c.x+fx*(f+.05),z=c.z+fz*(f+.05),y=c.y+.55;
   o.v21=[];for(let i=0;i<3;i++){tb=tc=0;const t=tm(()=>E('v21dNR')(()=>E('v21dDent')(x,y,z,8,'car')));o.v21.push({t,bsph:+tb.toFixed(2),clone:+tc.toFixed(2)});}
   o.plamp=tm(()=>E('dmgPLamps')(x,y,z,8,'car'));
   // NPC
   E('trafficVisual')(0);E('typeof hitchPrep==="function"&&hitchPrep()');const no=E('dmgNpcParts')(T.obj);o.nParts=no.map(p=>p.kind+':'+p.g0.attributes.position.count);
   const tp=E('posAt')(T.s,T.d);o.npc=[];for(let i=0;i<3;i++){tb=tc=0;const S=E('dmgTrPush()');let t;try{t=tm(()=>E('dmgNpcHit')(T.obj,tp.x,c.y+.55,tp.z-1.5*Math.cos(tp.h),8,'car'));}finally{E('dmgTrPop')(S);}o.npc.push({t,bsph:+tb.toFixed(2),clone:+tc.toFixed(2)});}
   tb=0;const DMG=E('DMG');if(DMG.p){DMG.p.dirty=true;o.flush=tm(()=>E('dmgPFlush')(true));}
   o.find=tm(()=>{const S=E('dmgTrPush()');try{E('dmgFindNpc')(tp.x,tp.z);}finally{E('dmgTrPop')(S);}});
   o.lvl=E('hqLevel()');P.computeBoundingSphere=cbs;P.clone=cl;return o;},HQ);
  console.log(HQ,JSON.stringify(r));}}finally{console.log('errs',errs.slice(0,3));await br.close();}})();
