// 除錯：便利商店／加油站地面亮區和建物位置（夜晚、極高）
const {open,frames}=require('./lib');const path=require('path');const env=require('../lib/env');
const LV=process.argv[2]||'citysnow',S0=+(process.argv[3]||212);
(async()=>{const {br,pg,errs}=await open(430,932,1);try{
 const r=await pg.evaluate(async([LV,S0])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';E('hqSetLevel')('ultra');
  D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.LEVELS[i].tod='night';D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S0,0);for(let n=0;n<60;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const sites=E('VIS2.hqSites'),dbg=E('V25.dbg').filter(x=>/kon|gas|store/i.test(x[0]));const S=E('HQN.shop');let quads=[];
  if(S){const p=S.geometry.attributes.position.array;for(let q=0;q<p.length;q+=12)quads.push([p[q],p[q+2],p[q+9],p[q+11]].map(v=>Math.round(v*10)/10));}
  // 找世界中的便利商店玻璃（HQ_UV.konGlass）不好找 → 用 posAt 換算每個 site 的店中心
  const posAt=E('posAt');const cen=sites.filter(x=>x[0]!=='vending').map(([k,s,sd])=>{const a=posAt(s,sd*17);return[k,Math.round(s),sd,Math.round(a.x*10)/10,Math.round(a.z*10)/10];});
  // 鏡頭：正上方往下看最近的店
  let best=null;for(const[k,s,sd]of sites)if(k!=='vending'&&(!best||Math.abs(s-S0)<Math.abs(best[1]-S0)))best=[k,s,sd];
  if(best){const a=posAt(best[1],best[2]*9);D.camHook=cam=>{cam.position.set(a.x,a.y+38,a.z+.01);cam.up.set(0,0,-1);cam.lookAt(a.x,a.y,a.z);cam.fov=60;cam.updateProjectionMatrix();};}
  {let st=document.createElement('style');document.head.appendChild(st);st.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
  return{sites,dbg,quads,cen,best};},[LV,S0]);
 console.log(JSON.stringify(r));await frames(pg,6);await pg.screenshot({path:path.join(env.WORK,'hq2_shots','raw','dbg_shop_'+LV+'.png')});
}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
