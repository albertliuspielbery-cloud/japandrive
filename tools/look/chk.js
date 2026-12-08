// [1.4-LOOKB] 快速檢查：各關建得起來、影子／房子／樹／ETC／隧道統計、錯誤
// 用法：node tools/look/chk.js <off|on|ultra> <關卡,…> [s]
const {open}=require('../hq/lib');const HQV=process.argv[2]||'on',LVS=(process.argv[3]||'rules').split(','),S0=process.argv[4]?+process.argv[4]:null;
(async()=>{for(const LV of LVS){const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:/^(okinawa|kyushu|fuji|kyoto|hwy|city|park|rain)$/.test(LV)?'other':'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
 const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async([LV,S0])=>{const D=window.__dojo,E=window.__ev;D.manual=true;try{E('QL.sample=function(){}');}catch(e){}const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   if(S0!=null)D.teleport(S0,20/3.6);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());const raf=()=>new Promise(r=>requestAnimationFrame(r));for(let k=0;k<12;k++)await raf();
   const R=E('renderer');return{hq:E('hqLevel()'),lb:D.lb?D.lb.stats():null,calls:R.info.render.calls,tris:R.info.render.triangles,uSh:+E('LB.uSh.value').toFixed(2),sh:E('LB.sh?LB.sh.count:-1'),dec:E('[!!V22.dec,!!V22.decT,V22.dec&&V22.dec.visible,V22.decT&&V22.decT.visible]')};},[LV,S0]);
  console.log(LV,HQV,JSON.stringify(r));}catch(e){console.log('ERR',LV,e.message.slice(0,300));}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}})();
