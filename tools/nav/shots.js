// 導航原型（方案 A）截圖：在 App 打包副本上拍車內視角；PROTO=1 時注入 tools/nav/navproto.js（只在這個頁面副本生效，不改 index.html）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/nav/shots.js <tag> <hq:off|on|ultra> <WxH> <zh|en> <場景,場景…>
// 環境變數：PROTO=1 注入原型；TODS=day,night 一個場景拍多個時段；CLOSE=1 另存導航畫布原圖（特寫用）；PERF=1 量測導航重畫成本
// 輸出 tools/work/nav/raw/<tag>_<hq>_<WxH>_<lang>_<場景>_<時段>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'ultra',SZ=(process.argv[4]||'430x932').split('x').map(Number),LANG=process.argv[5]||'zh',DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'nav','raw');fs.mkdirSync(OUT,{recursive:true});
const PROTO=process.env.PROTO==='1'?fs.readFileSync(path.join(__dirname,'navproto.js'),'utf8'):'';
// 場景：關卡、位置 s（公尺）、天氣、預設時段、跑幾秒；cam 拍車內
const SC={
 city:{lv:'okinawa',s:300,wx:'clear',t:1.5,note:'那霸市區：路口右轉前'},
 etc:{lv:'okinawa',s:600,wx:'clear',t:1.5,note:'那霸 IC：ETC 柵欄前'},
 merge:{lv:'okinawa',s:770,wx:'clear',t:1.5,note:'沖繩自動車道：加速車道匯入'},
 exit:{lv:'karuizawa',s:1880,wx:'light',t:1.5,note:'上信越道：碓氷軽井沢 IC 出口前'},
 mtn:{lv:'karuizawa',s:2440,wx:'light',t:1.5,note:'下交流道後的山路（往輕井澤）'},
 oki:{lv:'okinawa',s:2450,wx:'clear',t:1.5,note:'國道 58 號 → 449 號 海邊'},
 hwy:{lv:'hwy',s:20,wx:'clear',t:1.5,note:'高速公路：ETC 車道'},
};
const ONLY=(process.argv[6]||Object.keys(SC).join(',')).split(',');const TODS=(process.env.TODS||'day').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:SZ[0]>SZ[1]?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__LANG=${JSON.stringify(LANG)};window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
  if(PROTO){const r=await pg.evaluate(src=>{try{window.__navProto=1;window.__ev(src);return 'ok';}catch(e){return 'ERR '+e.message+' '+e.stack;}},PROTO);console.log('proto',r);}
  for(const k of ONLY)for(const tod of TODS){const S=SC[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV,tod])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather=S.wx;st.tod=tod;st.car='yaris';if(E('typeof hqSetLevel')==='function'&&st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(true);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,0);
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.06;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   const hq=E("typeof hqLevel==='function'");const nav=E('window.__v23nav.now()');return{lvl:hq?E('hqLevel()'):-1,s:Math.round(E('sim.s')),next:nav&&nav.next,np:window.__NP?window.__NP.dbg():null};},[S,HQV,tod]);
  await frames(pg,3);const base=`${TAG}_${HQV}_${SZ.join('x')}_${LANG}_${k}_${tod}`;await pg.screenshot({path:path.join(OUT,base+'.png'),timeout:240000});
  if(process.env.CLOSE==='1'){const urls=await pg.evaluate(()=>window.__NP?window.__NP.snap():null);if(urls)for(const n in urls)if(urls[n])fs.writeFileSync(path.join(OUT,base+'_'+n+'.png'),Buffer.from(urls[n].split(',')[1],'base64'));}
  if(process.env.PERF==='1'){const p=await pg.evaluate(()=>window.__NP?window.__NP.bench(60):null);console.log('PERF',k,tod,JSON.stringify(p));}
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
  console.log(k,tod,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
