// [1.3-ASC] App Store 截圖原始畫面（1.3 新拍的 5 張）：開車場景用 App 打包（tools/hq/lib，極高畫質），選車／地圖／結果頁用 appT 測試頁（全部可開＝已購買狀態，沒有鎖頭）
// 用法（repo 根目錄，先 python3 app/mkapp.py、cd tools && node gen_pages.js）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap13.js drive zh|en [fuji,crash]      → tools/work/asc13/raw_<lang>/fuji.png、crash.png
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap13.js ui zh|en [car,map,result]      → car.png、map.png、result.png
// 之後 python3 tools/shots/compose13.py（合成 10 張＋總覽）。全部預設值就是選定的構圖；試別的構圖時可用環境變數：
//   CR='{"off":1.65,"kmh":30,"back":1.4,"btype":"noah"}'（追撞設定）、CAMS='{"名字":[x,y,z,看x,看y,看z,fov,"B"]}'（"B"＝以前車為座標系）
//   RLV／RSP／RD（結果頁跑哪一關、哪段時間故意超速、晚幾秒煞車）、RTAG（結果檔名後綴）、PICK（選車畫面選哪台）
// 尺寸同 cap121.js：440×956（iPhone 6.9 吋邏輯尺寸），DPR 2.4 → 1056 寬（compose13.py 裡畫面的寬度）。
const MODE=process.argv[2]||'drive',LG=process.argv[3]||'zh';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'asc13','raw_'+LG);fs.mkdirSync(OUT,{recursive:true});
const VW=440,VH=956,DPR=+(process.env.DPR||2.4);
const SAFE="(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:0px!important;--sar:0px!important;--sat:62px!important;--sab:34px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();";
const FLAGS="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const ONLY=process.argv[4]?process.argv[4].split(','):null;
const want=k=>!ONLY||ONLY.includes(k);
const SEED="window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);";
// 富士關（秋天清晨）：追車鏡頭＋玩家環顧（手機拖曳畫面，追車視角最多 45°，look＝[yaw, pitch]）＝遊戲裡真的看得到的畫面；
// cam＝[車的座標系 鏡頭位置 xyz, 看的點 xyz, fov]（+x＝車的左邊）只在試構圖時用。
const FUJI={
 fuji:{s:2545,u:30,t:2,car:'yaris',col:'red',look:[.5,.05]},
 fuji_cam:{s:2540,u:30,t:2,car:'yaris',col:'red',cam:[-1.6,2.9,-7.2,5,1.2,16,58],alt:1},   // 備用：自訂鏡頭（遊戲裡看不到這個角度，不建議上架用）
};
async function drive(){
 const {open,frames}=require('../hq/lib');
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'ultra',car:'yaris',carColor:'red'});
 const {br,pg,errs}=await open(VW,VH,DPR,{init:`window.__LANG=${JSON.stringify(LG)};${SEED}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});${FLAGS}}`+SAFE});
 try{
  for(const k of Object.keys(FUJI)){if(FUJI[k].alt?!(ONLY&&ONLY.includes(k)):!want(k))continue;const S=FUJI[k],t0=Date.now();
   const r=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE,RF=E('runFrame');
    const st=E('settings');st.weather='clear';st.car=S.car;st.carColor=S.col;D.setCar(S.car);if(E('hqLevel()')<2)E('hqSetLevel')('ultra');
    D.manual=true;D.camHook=null;E('visSetView')(false);
    const i=D.LEVELS.findIndex(l=>l.key==='fuji');window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());D.teleport(S.s,(S.u||0)/3.6);E('cam').init=false;
    for(let n=0;n<S.t*60;n++)RF(1/60,D.coachPolicy());
    const car=E('car');const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
    if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
    const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.look){LK.drag={};LK.ty=LK.yaw=S.look[0];LK.tp=LK.pitch=S.look[1];}
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    const n1=D.n1;if(n1)n1.frame(true);
    for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();if(!document.getElementById('__nocount')){const s=document.createElement('style');s.id='__nocount';s.textContent='#count{display:none!important}';document.head.appendChild(s);}
    return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(D.sim.speed*3.6),fuji:E('FJ.fuji.visible'),st:D.state()};},S);
   await frames(pg,3);await pg.screenshot({path:path.join(OUT,k+'.png'),timeout:240000});await pg.evaluate(()=>{window.__dojo.camHook=null;const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
   console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
  if(want('crash'))await crash(pg,frames);
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
// 碰撞損壞（[1.3-DMG]）：自由練習，30 km/h 偏一側追撞停著的前車（只重疊車角 → 自己車頭凹、頭燈破、保險桿刮痕；前車車尾角凹、尾燈破、碎片），
// 撞停後往後拉開 1.4 m，從前車左後方看兩台車之間（遊戲畫面本身的渲染，只換鏡頭位置；介面全部藏起來）。
// 註：先擦撞再追撞做不到（第一次撞到自由練習就結束了），所以只拍一次撞擊；scrape:1 是舊的兩段式寫法，保留給之後試。
async function crash(pg,frames){
 const t0=Date.now();await pg.evaluate(o=>{window.__CR=o;},JSON.parse(process.env.CR||'{"off":1.65,"kmh":30,"back":1.4,"btype":"noah"}'));
 const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE,RF=E('runFrame');
  const st=E('settings');st.weather='clear';st.tod='day';st.car='yaris';st.carColor='red';D.setCar('yaris');if(E('hqLevel()')<2)E('hqSetLevel')('ultra');
  D.manual=true;D.camHook=null;E('visSetView')(false);
  const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),posAt=E('posAt');
  const i=idx('free');D.LEVELS[i].tod='day';window.__seed(4242);D.startLevel(i);E('setTimeOfDay')('day');RF(1/60,{thr:0,brk:1,steer:0});
  for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
  const tv=E('trafficVisual');let held=[];
  const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){for(const T of held){T.v=0;T.vBase=0;}RF(1/60,inp);tv(1/60);t+=1/60;if(stop&&stop())break;}};
  const mk=(T,hex,type)=>{const f=E("hqLevel()>=1&&typeof hqTrafficCar==='function'?hqTrafficCar:newCar"),o=f(hex,false,type);o.rotation.order='YXZ';E('scene').add(o);try{E('n5Reg')(o);}catch(e){}
   T.obj.visible=false;T.obj=o;T.type=type;T.half=o.userData.dims.len/2;if(o.userData.tl)T.tlBase=o.userData.tl.color.getHex();T.v=0;T.active=true;T.obj.visible=true;T.wait=0;held.push(T);return T;};
  const car=E('car');   // 畫面上的玩家車（D.car() 是別的物件，座標對不上）
  // （scrape:1）擦撞：A 停在 s=306、d=1.5；自己從旁邊貼著開過去
  const OPT=window.__CR||{};let side=1;
  if(OPT.scrape){const A=mk(D.TR.cars[0],0x2f5d8a,'prius');A.s=306;A.d=1.5;
  const half=(car.userData.dims.wid+A.obj.userData.dims.wid)/2;place(301,1.5-half+.04,0,17/3.6);
  run(1.8,{thr:.1,brk:0,steer:0});run(.6,{thr:0,brk:1,steer:0});A.obj.visible=false;A.active=false;held=held.filter(x=>x!==A);
  const a=posAt(300,0),b=posAt(300,1),h=c().psi;side=Math.sign((b.x-a.x)*Math.cos(h)-(b.z-a.z)*Math.sin(h))||1;}
  // 追撞：B 停在 s=372；自己偏 off 公尺、kmh 撞上
  const B=mk(D.TR.cars[1],OPT.bcol||0xaeb3b8,OPT.btype||'prius');B.s=372;B.d=1.5;
  const off=OPT.off==null?0.55:OPT.off;place(350,1.5-off,0,(OPT.kmh||30)/3.6);if(OPT.steer)run(OPT.st||0.5,{thr:.35,brk:0,steer:OPT.steer});
  let tH=null;run(4,{thr:.35,brk:0,steer:0},()=>{if(tH==null&&c().speed<4)tH=D.stats().t;return tH!=null&&D.stats().t-tH>1.0;});
  const s0=c().s;place(s0-(OPT.back==null?1.6:OPT.back),c().d,0,0);run(.05,{thr:0,brk:1,steer:0});
  if(!OPT.scrape){car.updateMatrixWorld(true);const q=car.worldToLocal(B.obj.position.clone());side=Math.sign(q.x)||1;}   // 只有追撞：x 正＝前車偏的那一側
  window.__crashSide=side;
  const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
  window.__B=B;B.obj.updateMatrix();B.obj.updateMatrixWorld(true);const ow=B.obj.worldToLocal(new THREE.Vector3(c().x,B.obj.position.y,c().z));/* 用 sim 座標（玩家車的畫面位置要到下一次繪製才同步） */window.__sB=Math.sign(ow.x)||1;const DM=D.DMG;return{gap:+(B.s-c().s).toFixed(2),own:[+ow.x.toFixed(2),+ow.z.toFixed(2),+(c().psi-B.obj.rotation.y).toFixed(2)],side,lvl:E('hqLevel()'),dmg:DM?{scr:DM.p&&DM.p.st&&DM.p.st.length,npc:DM.npc.size,lampN:DM.lampN,cnt:DM.cnt,log:DM.log.slice(-4)}:null,state:D.state()};});
 console.log('crash',JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');
 // 鏡頭：[位置 xyz, 看的點 xyz, fov, 座標系]；座標系 "B"＝前車（+z 車頭），否則自己車；x 乘上 side（前車偏的那一側為正）
 const CAMS=process.env.CAMS?JSON.parse(process.env.CAMS):{crash:[-3.6,1.6,-0.9,-0.5,0.5,-3.4,66,'B']};
 for(const [n,cc] of Object.entries(CAMS)){
  await pg.evaluate(async cc=>{const D=window.__dojo,THREE=window.THREE,car0=cc[7]==='B'?window.__B.obj:window.__ev('car'),side=cc[7]==='B'?-window.__sB:window.__crashSide,V=new THREE.Vector3(),W=new THREE.Vector3();
   D.camHook=cam=>{const car=car0;car.updateMatrix();car.updateMatrixWorld(true);V.set(cc[0]*side,cc[1],cc[2]);car.localToWorld(V);W.set(cc[3]*side,cc[4],cc[5]);car.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=cc[6];cam.updateProjectionMatrix();};
   let el=document.getElementById('__hqhide');if(!el){el=document.createElement('style');el.id='__hqhide';document.head.appendChild(el);}el.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});},cc);
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,n+'.png'),timeout:240000});console.log('shot',n);}
 await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});}
async function ui(){
 // 測試頁副本掛 window.__ev（同 tools/hq/lib.js 的作法），結果頁那段要用遊戲內部真正的 runFrame（後來包上的 [1.3-UI] 縮圖才會觸發）
 {const src=fs.readFileSync(path.join(env.WORK,process.env.PAGE),'utf8'),HOOK='window.__dojo={';if(src.split(HOOK).length!==2)throw new Error('hook');
  const P='__asc13_'+process.env.PAGE;fs.writeFileSync(path.join(env.WORK,P),src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));process.env.PAGE=P;}
 const {open,frames,clickText,clickLast}=require('./lib');
 const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
 const {br,pg,errs}=await open(VW,VH,DPR,{init:FLAGS,safe:[0,0,62,34]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(OUT,n+'.png')});console.log('shot',n);};
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar('yaris');const b=D.best();Object.assign(b,{rules:'A',hwy:'A',city:'B',start:'A',abs:'B',cross:'A',sapporo:'A',karuizawa:'B',gifu:'A',okinawa:'A'});D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(900);
  if(want('car')){
   await pg.evaluate(()=>document.querySelector('.gm-mycar .gm-mc-go').click());await pg.waitForTimeout(900);
   console.log('pick',await pg.evaluate(V=>{const el=document.getElementById('gmCarPick');const c=el.querySelector('.gm-car[data-v="'+V+'"]');if(!c)return 'nocard';c.click();
     const h=el.querySelector('.gm-car[data-v="hokushin"]');(window.__PICKSCROLL==='hok'?h:c).scrollIntoView({block:'center'});const sw=el.querySelector('#uxPickBar [data-v="'+(window.__SW||'r_lava')+'"]');if(sw)sw.click();
     return {sw:!!sw,locks:el.querySelectorAll('.gm-lock,.c13-lock,[class*="lock"]').length};},process.env.PICK||'ryusei'));
   await pg.waitForTimeout(700);await snap('car');
   await pg.evaluate(()=>{const x=[...document.querySelectorAll('#gmCarPick button')].find(b=>b.offsetParent&&/關閉|Close/.test(b.textContent));if(x)x.click();});await pg.waitForTimeout(500);}
  if(want('map')){
   await pg.evaluate(()=>{const D=window.__dojo;D.gameMenuTab('levels');});await pg.waitForTimeout(900);
   console.log('pin',await pg.evaluate(()=>{const p=document.querySelector('#u13Map .u13-pin[data-r="fuji"]');if(!p)return false;p.click();return true;}));await pg.waitForTimeout(600);
   console.log('scroll',await pg.evaluate(()=>{let n=0;for(let e=document.getElementById('u13Map');e;e=e.parentElement)if(e.scrollTop>0){e.scrollTop=0;n++;}return n;}));await pg.waitForTimeout(400);
   await snap('map');}
  if(want('result')){
   await pg.evaluate(()=>{const D=window.__dojo;D.U13.mapSel=null;});
   // 結果：預設高速公路關（hwy）照教練開，95～98 秒故意全油門超速 → B、重點問題卡「太快」、縮圖＋「看那一刻（重播）」。
   // 不給 RSP 時改成：看到要煞車時晚 RD 秒才全力煞（例：RLV=abs RD=1.6 會撞到鹿＝未過）
   console.log('run',await pg.evaluate(async([RD,RLV,SP])=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===RLV));let t=0,trig=null,k=0;const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const RF=window.__ev('runFrame');
    while(D.state()==='run'&&t<240){if(SP&&t>SP[0]-1&&(k++%6===0))await raf();   /* 出事那一刻的縮圖要等真的畫到畫面之後才截 */const p=D.coachPolicy();if(SP&&t>SP[0]&&t<SP[1]){p.thr=1;p.brk=0;}else if(SP){}else if(trig==null&&p.brk>0.2)trig=t;if(trig==null){}else if(t<trig+RD){p.brk=0;}else{p.brk=Math.max(p.brk,1);p.thr=0;if(t>trig+RD+4)trig=null;}RF(1/60,p);t+=1/60;}return [D.state(),'thumbs',D.U13&&D.U13.cap.length];},[+(process.env.RD||1.0),process.env.RLV||'hwy',(e=>e?e.split('-').map(Number):null)(process.env.RSP==null?'95-98':process.env.RSP)]));
   await pg.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(1500);await pg.evaluate(()=>{const c=document.getElementById('fx17cel');if(c)c.remove();});await pg.waitForTimeout(2500);
   await snap('result'+(process.env.RTAG||''));}
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();}
(MODE==='ui'?ui:drive)();
