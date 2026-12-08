// [1.4-STORE] App Store 截圖提案用原始畫面（不改 index.html）：同 cap13.js drive() 的作法（App 打包、極高畫質、遊戲本身的畫面＋介面），換成 1.4 提案的場景
// 用法（repo 根目錄，先 python3 app/mkapp.py、cd tools && node gen_pages.js）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap14s.js zh|en [場景,…] → tools/work/asc14/raw_<lang>/<場景>.png（440×956 ×DPR 2.4 = 1056×2294）
// 場景參數同 cap13.js（lv、s、kmh、wx、tod、ck、car、snow、look、t），另加 coach＝[文字, 種類]：拍之前叫遊戲本身的 coach() 顯示那一句（就是開到那裡時遊戲會講的話，避免截圖太慢提示已經淡掉）
const LG=process.argv[2]||'zh';
const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'asc14','raw_'+LG);fs.mkdirSync(OUT,{recursive:true});
const VW=440,VH=956,DPR=+(process.env.DPR||2.4);
const SAFE="(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:0px!important;--sar:0px!important;--sat:62px!important;--sab:34px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();";
const FLAGS="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');localStorage.setItem('snowdojo.qtip',JSON.stringify({go:1,first:1,n:9}));}catch(e){}";
const ONLY=process.argv[3]?process.argv[3].split(','):null;
const SEED="window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);";
const SC={
 // 1 靠左（沖繩，車內視角＝右駕座位，中央線在右手邊）
 oki_ck:{lv:'okinawa',s:30,kmh:35,wx:'clear',tod:'day',ck:1,car:'yaris',coach:['沖繩也是靠左行駛：開在中央線左邊的車道','warn']},
 oki_ck2:{lv:'okinawa',s:6,kmh:35,wx:'clear',tod:'day',ck:1,car:'yaris',t:3.2},
 oki_ch:{lv:'okinawa',s:6,kmh:35,wx:'clear',tod:'day',car:'yaris',t:3.2},
 // 1 備案：交通規則關，出便利商店右轉後
 rules_ck:{lv:'rules',s:48,kmh:25,wx:'clear',tod:'day',ck:1,car:'yaris',coach:['上路了：日本靠左！右轉出來後要開在中央線「左邊」的車道（台灣的習慣會想開到右邊）','warn']},
 // 4 止まれ
 stop:{lv:'rules',s:92,kmh:20,wx:'clear',tod:'day',car:'yaris',t:1,coach:['前方「止まれ」：停止線前完全停住','warn']},
 // 4 平交道
 rail:{lv:'rules',s:335,kmh:25,wx:'clear',tod:'day',car:'yaris',t:1.5},
 // 5 高速公路 ETC
 etc:{lv:'hwy',s:20,kmh:25,wx:'clear',tod:'day',car:'yaris',t:1,coach:['前方 ETC 車道：時速 20 以下慢慢過；柵欄沒開就停住，不要倒車','warn']},
 // 2 黑冰橋
 bridge:{lv:'bridge',s:120,kmh:45,wx:'light',tod:'day',car:'yaris',snow:1},
};
async function drive(){
 const {open,frames}=require('../hq/lib');
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris',carColor:'red'});
 const {br,pg,errs}=await open(VW,VH,DPR,{init:`window.__LANG=${JSON.stringify(LG)};${SEED}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});${FLAGS}}`+SAFE});
 try{
  for(const k of Object.keys(SC)){if(ONLY&&!ONLY.includes(k))continue;const S=SC[k],t0=Date.now();
   const r=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,RF=E('runFrame');
    const st=E('settings');st.season=S.snow?'winter':'other';st.tires=S.snow?'stud':'summer';if(S.wx)st.weather=S.wx;if(S.tod)st.tod=S.tod;st.car=S.car;st.carColor=S.col||'red';D.setCar(S.car);
    try{E('setPlayerPaint')();}catch(e){}if(E('hqLevel()')<2)E('hqSetLevel')('ultra');
    D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
    const i=D.LEVELS.findIndex(l=>l.key===S.lv);const tod0=D.LEVELS[i].tod;if(S.tod)D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());
    if(S.s)D.teleport(S.s,0);if(S.kmh){const sm=E('sim');sm.speed=sm.u=S.kmh/3.6;}E('cam').init=false;for(let n=0;n<(S.t||2)*60;n++)RF(1/60,D.coachPolicy());
    const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
    if(S.look){LK.drag={};LK.ty=LK.yaw=S.look[0];LK.tp=LK.pitch=S.look[1];}else if(S.ck){LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.05;}
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    D.LEVELS[i].tod=tod0;const n1=D.n1;if(n1)n1.frame(true);
    if(S.coach){const t=(typeof window.__LANG==='string'&&window.__LANG==='en'&&E('typeof I18N_EN')==='object')?(E('I18N_EN')[S.coach[0]]||S.coach[0]):S.coach[0];E('coach')(t,S.coach[1],120,9);}
    for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();
    let hs=document.getElementById('__nocount');if(!hs){hs=document.createElement('style');hs.id='__nocount';document.head.appendChild(hs);}
    hs.textContent='#count{display:none!important}';
    return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(E('sim.speed')*3.6),st:D.state()};},S);
   await frames(pg,3);await pg.screenshot({path:path.join(OUT,k+'.png'),timeout:240000});
   console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
drive();
