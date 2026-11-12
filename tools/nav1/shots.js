// [1.2-N1] 車內導航截圖：在 App 打包副本上拍車內視角（tools/hq/lib.js 掛 window.__ev）
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/nav1/shots.js <tag> <hq:off|on|ultra> <WxH> <zh|en> <場景,場景…|all>
// 環境變數：TODS=day,night 一個場景拍多個時段；CLOSE=1 另存導航畫布原圖；PERF=1 量重畫成本；CAR=yaris 換車；APP_HTML 指到別的打包可拍改前
// 輸出 tools/work/N1/raw/<tag>_<hq>_<WxH>_<lang>_<場景>_<時段>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'ultra',SZ=(process.argv[4]||'430x932').split('x').map(Number),LANG=process.argv[5]||'zh',DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'N1','raw');fs.mkdirSync(OUT,{recursive:true});
const SC={
 city:{lv:'okinawa',s:300,wx:'clear',note:'那霸市區：路口右轉前'},
 etc:{lv:'okinawa',s:600,wx:'clear',note:'那霸 IC：ETC 柵欄前'},
 okend:{lv:'okinawa',s:1800,wx:'clear',note:'沖繩自動車道：許田 IC 終點前'},
 oki:{lv:'okinawa',s:2450,wx:'clear',note:'國道 58 號 → 449 號 海邊'},
 exit:{lv:'karuizawa',s:1880,wx:'light',note:'上信越道：碓氷軽井沢 IC 出口前'},
 mtn:{lv:'karuizawa',s:2440,wx:'light',note:'下交流道後的山路'},
 gifu:{lv:'gifu',s:1750,wx:'light',note:'東海北陸道：白川郷 IC 出口前'},
 kyushu:{lv:'kyushu',s:1200,wx:'clear',note:'大分自動車道：湯布院 IC 出口前'},
 biei:{lv:'biei',s:300,wx:'light',note:'國道 237 號：美瑛'},
 sapporo:{lv:'sapporo',s:2150,wx:'light',note:'札幌市區：停止線前'},
 hwy:{lv:'hwy',s:20,wx:'clear',note:'高速公路：ETC 車道'},
 hwypa:{lv:'hwy',s:1250,wx:'clear',note:'高速公路：PA 出口前'},
 tcity:{lv:'city',s:300,wx:'clear',note:'市區路口：右轉前'},
 rules:{lv:'rules',s:420,wx:'clear',note:'交通規則：右轉前'},
 park:{lv:'park',s:4,wx:'clear',note:'停車場：出口'},
 rain:{lv:'rain',s:300,wx:'clear',note:'雨天夜間：隧道前'},
 citysnow:{lv:'citysnow',s:300,wx:'heavy',note:'市區大雪'},
 mtnsnow:{lv:'mtnsnow',s:300,wx:'heavy',note:'山路大雪'},
 free:{lv:'free',s:500,wx:'light',note:'自由練習：止まれ前'},
 down:{lv:'down',s:300,wx:'light',note:'技巧關：長下坡'},
 endless:{lv:'endless',s:900,wx:'light',note:'無限雪路'},
 pad:{lv:'pad',s:30,wx:'light',note:'打滑練習場'},
};
const ONLY=(!process.argv[6]||process.argv[6]==='all'?Object.keys(SC):process.argv[6].split(','));const TODS=(process.env.TODS||'day').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:SZ[0]>SZ[1]?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:process.env.CAR||'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__LANG=${JSON.stringify(LANG)};window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
  const CARS=(process.env.CARS||process.env.CAR||'yaris').split(',');
  for(const k of ONLY)for(const tod of TODS)for(const car of CARS){const S=SC[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV,tod,car])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather=S.wx;st.tod=tod;st.car=car;D.setCar(car);if(E('typeof hqSetLevel')==='function'&&st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(true);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);const t0=D.LEVELS[i].tod;D.LEVELS[i].tod=tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,0);
   for(let n=0;n<90;n++)D.runFrame(1/60,D.coachPolicy());
   const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.06;
   E('coachEl').hidden=true;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   D.LEVELS[i].tod=t0;
   const n1=D.n1;if(n1)n1.frame(true);
   return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),n1:n1?n1.dbg():null};},[S,HQV,tod,car]);
  await frames(pg,3);const base=`${TAG}_${HQV}_${SZ.join('x')}_${LANG}_${k}_${tod}`+(CARS.length>1?'_'+car:'');await pg.screenshot({path:path.join(OUT,base+'.png'),timeout:240000});
  if(process.env.CLOSE==='1'){const urls=await pg.evaluate(()=>window.__dojo.n1?window.__dojo.n1.snap():null);if(urls)for(const n in urls)if(urls[n])fs.writeFileSync(path.join(OUT,base+'_'+n+'.png'),Buffer.from(urls[n].split(',')[1],'base64'));}
  if(process.env.PERF==='1'){const p=await pg.evaluate(()=>window.__dojo.n1?window.__dojo.n1.bench(40):null);console.log('PERF',k,tod,JSON.stringify(p));}
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
  console.log(k,tod,car,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
