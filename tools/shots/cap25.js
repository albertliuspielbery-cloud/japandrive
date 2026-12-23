// node tools/shots/cap25.js VW VH DPR OUTDIR LANG(zh|en) [sessions=ABC]
// App Store 6.9 吋：440 956 3 → 1320x2868。頁面用 tools/work/appT.html／en_appT.html（先跑 gen_pages.js）。
// 場次 A＝市區開車＋選車（免費版）、B＝沖繩、C＝付費關卡的雪地／講評／示範／號誌／證明。
// 1.0.1 起：第一張換成市區路口街景（開車畫面），原本的首頁換成選車視窗（4_car，有車款小圖），ETC 併入沖繩那張的標語。
const CWD0=process.cwd();process.env.PAGE=process.argv[6]==='en'?'en_appT.html':'appT.html';
const {open,frames,clickText,clickLast}=require('./lib');const run=require('./runlv');const fs=require('fs');
const [VW,VH,DPR,OUT,LG,SES]=[+process.argv[2],+process.argv[3],+process.argv[4],require('path').resolve(CWD0,process.argv[5]),process.argv[6],process.argv[7]||'ABC'];fs.mkdirSync(OUT,{recursive:true});
const T=LG==='en'?{port:'Portrait',win:'Winter snowYou',oth:'No snowSpring',name:'Alex Chen'}:{port:'直拿',win:'會開到下雪',oth:'春、夏、秋',name:'陳小明'};
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
async function sess(iap,season,body){const {br,pg,errs}=await open(VW,VH,DPR,{init:INIT+iap});
 const clean=()=>pg.evaluate(()=>{const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});
 const shot=async(n,wait,drive)=>{if(drive)await pg.evaluate(()=>{window.__dojo.cam.init=false;});await clean();await pg.waitForTimeout(wait||1200);await clean();if(drive){await pg.evaluate(()=>{window.__dojo.cam.init=false;});await pg.waitForTimeout(300);}await frames(pg,3);await pg.screenshot({path:OUT+'/'+n+'.png'});console.log('shot',n);};
 await pg.waitForTimeout(800);await pg.click('#gmConsentOK');await require('../first18/agree')(pg,season);await pg.waitForTimeout(500);await clickText(pg,T.port);await pg.waitForTimeout(500);console.log('season',await clickLast(pg,season==='other'?T.oth:T.win));await pg.waitForTimeout(800);
 await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);});await pg.addStyleTag({content:'#count{display:none!important}'});
 await body(pg,shot);console.log('errs',errs);await br.close();}
(async()=>{
 if(SES.includes('A'))await sess('window.__IAP_FORCE=1;','winter',async(pg,shot)=>{   // free state: basics done, locks on paid cards
  for(const k of['rules','hwy','city','park','rain']){console.log(await run(pg,k));await pg.waitForTimeout(2500);}
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='city'));let t=0;while(D.state()==='run'&&t<35){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await shot('1_city',2500,1);   // 市區路口：號誌、斑馬線、行人、腳踏車
  console.log(await run(pg,'city'));await pg.waitForTimeout(2500);
  await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(2000);
  await pg.evaluate(()=>window.__dojo.gameCarPickOpen());await shot('4_car',2000);});
 if(SES.includes('B'))await sess('window.__IAP_FORCE=1;','other',async(pg,shot)=>{   // Okinawa is free
  await pg.waitForTimeout(2500);
  console.log(await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='okinawa'));let t=0;while(D.state()==='run'&&t<14){D.runFrame(1/60,D.coachPolicy());t+=1/60;}return 'oki s='+D.sim.s.toFixed(0)+' v='+(D.sim.speed*3.6).toFixed(0);}));   // 起點附近：椰子樹、花、海，教練提示靠左
  await shot('3_okinawa',2500,1);});
 if(SES.includes('C'))await sess('window.__IAP_TEST_UNLOCK=1;','winter',async(pg,shot)=>{   // full version scenes
  for(const k of['rules','hwy','city','park','rain']){console.log(await run(pg,k));await pg.waitForTimeout(2500);}
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='cross'));let t=0;while(D.state()==='run'&&t<17.6){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await shot('2_snow',2500,1);
  console.log(await pg.evaluate(()=>{const D=window.__dojo;let t=0;while(D.state()==='run'&&t<200){D.runFrame(1/60,D.coachPolicy());t+=1/60;}const r=D.lastResult();return 'cross '+(r&&r.grade);}));
  await shot('5_result',6000);
  console.log(await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='under'));let t=0;
   const lane=(s,kmh)=>{const a=D.posAt(Math.min(s.s+7+Math.max(s.u,0)*0.7,D.totalLen()-1),1.5);const w=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};return{thr:s.speed*3.6<kmh?0.6:0,brk:0,steer:Math.max(-1,Math.min(1,w(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2)),analog:true,steerAnalog:true};};
   while(D.state()==='run'&&t<120){D.runFrame(1/60,lane(D.sim,70));t+=1/60;}let n=0;while(D.state()==='run'&&n<600){D.runFrame(1/60,{thr:0,brk:0,steer:0});n++;}return D.state();}));
  await pg.waitForTimeout(3000);
  console.log(await pg.evaluate(()=>{const D=window.__dojo;D.startDemo(false);let t=0;while(D.state()==='run'&&t<4.2){D.runFrame(1/60,D.coachPolicy());t+=1/60;}return 'demo '+D.guide.demo+' s='+D.sim.s.toFixed(0);}));
  await shot('6_demo',3500,1);
  await pg.evaluate(()=>{window.__dojo.openMenu();});await pg.waitForTimeout(2500);await pg.evaluate(()=>window.__dojo.gameMenuTab('guide'));await pg.waitForTimeout(800);console.log('signs',await pg.evaluate(()=>{const D=window.__dojo;if(D.gameSignsOpen){D.gameSignsOpen();return 'api';}const b=document.getElementById('gmBookSigns');if(b){b.click();return 'btn';}return 'none';}));await pg.waitForTimeout(1200);
  if(LG==='en')console.log('signs scroll',await pg.evaluate(()=>{   // 英文版捲到「徐行」那張：第一張「止まれ」的說明有中文字「停」
   const ov=document.getElementById('gmSignsX').closest('.overlay');const w=document.createTreeWalker(ov,NodeFilter.SHOW_TEXT);let t=null;while(w.nextNode())if(w.currentNode.nodeValue.trim().startsWith('徐行')){t=w.currentNode.parentElement;break;}
   let c=t;while(c.parentElement&&c.getBoundingClientRect().height<150)c=c.parentElement;
   ov.scrollTop+=c.getBoundingClientRect().top-ov.querySelector('.gm-bhead').getBoundingClientRect().bottom-12;return ov.scrollTop;}));
  await shot('7_signs',1800);
  await pg.evaluate(()=>{const x=document.getElementById('gmSignsX');if(x)x.click();});await pg.waitForTimeout(800);
  await pg.evaluate(()=>{window.__dojo.openMenu();});await pg.waitForTimeout(1500);await pg.evaluate(()=>window.__dojo.gameCertOpen('basic'));await pg.waitForTimeout(1500);
  await pg.evaluate(n=>{const i=document.getElementById('gmCertName');i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('gmCertMake').click();},T.name);
  await pg.evaluate(()=>{const s=document.querySelector('#gmCert .sheet');const c=document.querySelector('#gmCert canvas');if(s&&c)s.scrollTop=Math.max(0,c.offsetTop-150);});await shot('8_cert',2500);});
})();
