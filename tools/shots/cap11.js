// 1.1 App Store 截圖原始畫面（極高畫質，含遊戲介面）。合成用 tools/shots/compose11.py。
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/shots/cap11.js <zh|en> <OUTDIR> [scene,scene…]
// 6.9 吋：VW=440 VH=956 DPR=3 → 1320×2868（環境變數 VW、VH、DPR 可改，先用 DPR=1 試構圖）。
// 頁面：App 打包 app/www/index.html（先跑 python3 app/mkapp.py），用 tools/hq/lib 掛 window.__ev。
// headless 是軟體繪圖，「自動」會判成標準，所以存檔直接設 hq:'ultra'，每張拍前再確認 hqLevel()===2。
const CWD0=process.cwd();const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');
const LG=process.argv[2]==='en'?'en':'zh',OUT=path.resolve(CWD0,process.argv[3]||'asc11_raw_'+LG);fs.mkdirSync(OUT,{recursive:true});
const VW=+(process.env.VW||440),VH=+(process.env.VH||956),DPR=+(process.env.DPR||3);
// lv＝關卡、tod／wx＝時段／天氣、s＝傳送到路線上的位置（0＝不傳送）、t＝教練開幾秒、ck＝車內視角、hl＝頭燈（1 遠光）
const SHOTS={
 '1_city':   {lv:'city',    tod:'day',  wx:'clear',s:0,  t:30},
 '2_snow':   {lv:'karuizawa',tod:'day', wx:'light',s:1700,t:3},   // 碓氷軽井沢 IC 前的雪路；s=420 時英文 HUD「Next: Before 碓氷…」被截成只剩日文漢字
 '3_okinawa':{lv:'okinawa', tod:'day',  wx:'clear',s:0,  t:14},
 '4_night':  {lv:'city',    tod:'night',wx:'clear',s:0,  t:30,hl:0},
 '5_rain':   {lv:'rain',    tod:'night',wx:'clear',s:300,t:2.5,hide:'#g19hl'},   // 頭燈按鈕「燈：近光」不入鏡
 '6_cockpit':{lv:'sapporo', tod:'day',  wx:'light',s:420,t:3,ck:1},
 '7_car':    {pick:1},
 '8_result': {lv:'cross',   tod:'day',  wx:'clear',s:0,  t:400,res:1},
};
const ONLY=(process.argv[4]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris',lang:LG});
const INIT=`window.__LANG=${JSON.stringify(LG)};window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);`+
 `if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});for(const k of['tut','tabhint','lpTip','lpHint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}`;
(async()=>{const {br,pg,errs}=await open(VW,VH,DPR,{init:INIT});
 try{await pg.addStyleTag({content:'#count{display:none!important}'});
  await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;try{D.QL.sample=()=>{};D.QL.apply(0);}catch(e){}E('hqSetLevel')('ultra');});
  for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
   const r=await pg.evaluate(async([S])=>{const D=window.__dojo,E=window.__ev;const HQL=E('HQL');HQL.drop=0;E('hqRefresh')();
    const w=ms=>new Promise(r=>setTimeout(r,ms));
    if(S.pick){if(E('state')!=='menu'){D.openMenu();await w(1500);}D.gameMenuTab('home');await w(1500);D.gameCarPickOpen();await w(1500);return{lvl:E('hqLevel()')};}
    const st=E('settings');st.weather=S.wx;st.tod=S.tod;st.car='yaris';
    D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
    const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());if(S.s)D.teleport(S.s,0);
    let t=0;while(D.state()==='run'&&t<S.t){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    if(S.hl!=null&&E('typeof g19HlSet')==='function'&&E('L').g19hl)E('g19HlSet')(S.hl);
    const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.ck){LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.06;}
    if(!S.ck)D.cam.init=false;
    return{lvl:E('hqLevel()'),st:D.state(),s:Math.round(E('sim.s')),res:S.res?JSON.stringify(D.lastResult()&&D.lastResult().grade):undefined};},[S]);
   await pg.waitForTimeout(S.res?6000:S.pick?1500:2500);
   if(!S.res&&!S.pick)await pg.evaluate(()=>{window.__dojo.cam.init=false;});
   // HUD 次要元件 4.5 秒沒操作會淡成 18%（v23-calm），截圖前喚醒，看起來才不像停用
   await pg.evaluate(([S])=>{const E=window.__ev;try{if(!S.pick&&!S.res)E('ui23Wake')(600000);}catch(e){}
    if(S.hide){let st=document.getElementById('__asc11hide');if(!st){st=document.createElement('style');st.id='__asc11hide';document.head.appendChild(st);}st.textContent=S.hide+'{visibility:hidden!important}';}
    if(S.res){const ov=[...document.querySelectorAll('.overlay:not([hidden])')].pop()||document;const b=[...ov.querySelectorAll('button,a,[role=button]')].find(b=>/^(收起|Less)$/.test(b.textContent.trim()));if(b)b.click();
     for(const e of ov.querySelectorAll('*'))if(e.scrollHeight>e.clientHeight+4)e.scrollTop=0;}},[S]);
   await pg.waitForTimeout(600);
   await pg.evaluate(()=>{const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});
   await frames(pg,12);const lv2=await pg.evaluate(()=>window.__ev('hqLevel()'));
   if(lv2!==2)console.log('WARN',k,'hqLevel',lv2);
   await pg.screenshot({path:path.join(OUT,k+'.png'),timeout:300000});
   await pg.evaluate(()=>{const st=document.getElementById('__asc11hide');if(st)st.textContent='';});
   if(S.pick)await pg.evaluate(()=>{const x=[...document.querySelectorAll('.overlay:not([hidden]) .btn')].find(b=>/關閉|Close/.test(b.textContent));if(x)x.click();});
   if(S.res||S.pick)await pg.evaluate(async()=>{const D=window.__dojo;try{D.openMenu();}catch(e){}await new Promise(r=>setTimeout(r,1500));});
   console.log(k,JSON.stringify(r),'lvl',lv2,((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
