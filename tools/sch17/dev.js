// [1.7-SCH] 開發用：教練開完整關＋途中截圖。用法：flock … node tools/sch17/dev.js [off|on] [截圖 s,…] [ck] [seed]
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'off',SH=(process.argv[3]||'').split(',').filter(Boolean).map(Number),CK=process.argv[4]==='ck',SEED=+(process.argv[5]||12345);
const OUT=path.join(env.WORK,'sch17','dev');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,+(process.env.DPR||1),{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','${process.env.LANG17||'zh'}');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r0=await pg.evaluate(([HQV,CK,SEED])=>{const D=window.__dojo,E=window.__ev;if(E('settings').hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;D.sch17auto=true;
   const i=D.LEVELS.findIndex(l=>l.key==='school17');if(i<0)return{err:'no level'};D.sch17.seed(SEED);D.openBrief(i);D.startLevel(i);E('visSetView')(CK);
   window.__drv=(until)=>{const lv=D.LEVELS[i];let n=0;const out=window.__drvLog||(window.__drvLog={log:[],last:{}});while(D.state()==='run'&&D.sim.s<until&&n<60*120){D.runFrame(1/60,D.coachPolicy());n++;const S=lv._st&&lv._st.sch;
     if(S){for(const[h]of D.sch17.SCH_HZ){const z=S.hz[h];const ph=z.res||z.ph;if(out.last[h]!==ph){out.last[h]=ph;out.log.push(h+':'+ph+'@'+D.sim.s.toFixed(0)+'/'+(D.sim.speed*3.6).toFixed(0));}}}}return{s:+D.sim.s.toFixed(1),kmh:+(D.sim.speed*3.6).toFixed(1),state:D.state()};};
   return{ok:1,i};}, [HQV,CK,SEED].concat([])).catch(e=>({evalErr:String(e)}));
  console.log('start',JSON.stringify(r0));
  for(const s of SH){const r=await pg.evaluate(s=>window.__drv(s),s);await frames(pg,6);const f=path.join(OUT,`s${s}_${HQV}${CK?'_ck':''}.png`);await pg.screenshot({path:f,timeout:240000});
   const dc=await pg.evaluate(()=>{const ri=window.__ev('VIS.info')||{};return{calls:ri.calls,tri:ri.triangles};});console.log('shot',s,JSON.stringify(r),JSON.stringify(dc));}
  const r=await pg.evaluate(()=>{const D=window.__dojo;window.__drv(99999);const lv=D.LEVELS.find(l=>l.key==='school17'),S=lv._st.sch,res=D.lastResult();
   return{state:D.state(),s:+D.sim.s.toFixed(1),pend:lv._st.pend&&lv._st.pend.reason,res:res&&{g:res.grade,title:res.title,stats:res.stats,lines:res.lines},
    hz:S&&Object.fromEntries(Object.entries(S.hz).map(([k,v])=>[k,v.res+'/'+(v.kEv||0).toFixed(0)+'/'+(v.re!=null?(v.re-v.om).toFixed(1):'-')])),home:S&&S.home,viol:S&&S.viol,
    abe:S&&Object.entries(S.abe).filter(([k,v])=>!v.ok).map(([k,v])=>k+':'+v.g.toFixed(2)+':'+v.k.toFixed(0)),sc:S&&D.sch17.schScore(S,false),log:window.__drvLog.log,frz:D.sch17.SCH.stat,err:D.sch17.SCH.err};}).catch(e=>({evalErr:String(e)}));
  console.log(JSON.stringify(r,null,1).slice(0,7000));
  if(process.env.RES){await frames(pg,30);await pg.screenshot({path:path.join(OUT,'result_'+HQV+'.png'),timeout:240000});}
 }catch(e){console.log('ERR',e);}
 console.log('errs',JSON.stringify(errs.slice(0,12)));await br.close();})();
