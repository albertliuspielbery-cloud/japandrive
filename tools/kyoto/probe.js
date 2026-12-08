// [1.4-KYOTO] 原型探針：載入京都關卡，輸出路線幾何（俯視圖用）與錯誤
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/kyoto/probe.js
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'kyoto');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');if(i<0)return{err:'no level'};D.startLevel(i);
   for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   const pts=E('pts'),P=[];for(let s=0;s<pts.length;s+=5){const p=pts[s];P.push([+p.x.toFixed(1),+p.z.toFixed(1),+p.h.toFixed(3)]);}
   const KY=E('KY'),Q=(KY.quads||[]).map(q=>q.map(v=>[+v[0].toFixed(1),+v[1].toFixed(1)]));const hills=[];E('world').traverse(o=>{if(o.userData&&o.userData.kyHill)hills.push([o.position.x,o.position.z]);});
   return{i,total:E('totalLen'),P,Q,hills,crowd:KY.crowd,cleared:KY.cleared,v21:E('V21S.stats'),state:D.state(),lv:D.LEVELS.length,keys:D.LEVELS.map(l=>l.key).slice(-4),paid:E("iapPaid('kyoto')"),grp:E("gameGroupOf(L)")};});
  fs.writeFileSync(path.join(OUT,'geo.json'),JSON.stringify(r));const {P,Q,...rest}=r;console.log(JSON.stringify(rest).slice(0,1500));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
