// 高畫質（HQ）對照圖原型：同一位置、同一鏡頭，先拍 HQ 關、再拍 HQ 開；同時記 renderer.info（calls、triangles）。
// node tools/shots/hqcmp.js [OUTDIR] [場景 a,b,c,d] [VW VH]   （先跑 node tools/gen_pages.js；用 tools/work/appT.html）
// 場景：a 輕井澤白天、b 札幌雪夜、c 沖繩傍晚（海邊）、d 市區雨夜。只在截圖頁改關卡時段（lv.tod），不改 App。
const CWD0=process.cwd();process.env.PAGE='appT.html';
const {open,frames,clickText,clickLast}=require('./lib');const fs=require('fs'),path=require('path');
const OUT=path.resolve(CWD0,process.argv[2]||'tools/work/hq_shots');const PICK=(process.argv[3]||'a,b,c,d').split(',');
const VW=+(process.argv[4]||430),VH=+(process.argv[5]||932);fs.mkdirSync(OUT,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}window.__IAP_TEST_UNLOCK=1;";
const SC={
 a:{lv:'karuizawa',tod:'day',wx:'clear',t:+(process.env.TA||70),season:'winter'},
 b:{lv:'sapporo',tod:'night',t:+(process.env.TB||60),season:'winter'},
 c:{lv:'okinawa',tod:'dusk',t:+(process.env.TC||6),s:+(process.env.SC||2600),look:process.env.LK||'q',vw:874,vh:402,season:'other'},
 d:{lv:'rain',tod:'night',t:+(process.env.TD||22),season:'winter'}};
(async()=>{const res={};
 for(const k of PICK){const S=SC[k];const {br,pg,errs}=await open(S.vw&&!process.argv[4]?S.vw:VW,S.vh&&!process.argv[4]?S.vh:VH,2,{init:INIT});
  await pg.waitForTimeout(800);await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(500);await clickText(pg,'直拿');await pg.waitForTimeout(500);
  await clickLast(pg,S.season==='other'?'春、夏、秋':'會開到下雪');await pg.waitForTimeout(800);
  await pg.evaluate(()=>{const D=window.__dojo;if(D.QL){D.QL.sample=()=>{};D.QL.apply(0);}});
  await pg.addStyleTag({content:'#count,#hud,.coach,#coach,#m9gear,.gm-tabhint{display:none!important}'});
  console.log(k,await pg.evaluate(([S])=>{const D=window.__dojo;D.settings.hq='off';D.settings.weather=S.wx||'auto';if(D.hqSet)D.hqSet(false);D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;D.startLevel(i);let t=0;if(S.s){for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,0);}
   while(D.state()==='run'&&t<S.t){D.runFrame(1/60,D.coachPolicy());t+=1/60;}D.cam.init=false;return S.lv+' s='+D.sim.s.toFixed(0)+' state='+D.state();},[S]));
  if(S.look)await pg.keyboard.down(S.look);
  await pg.waitForTimeout(1500);await frames(pg,4);
  const info=()=>pg.evaluate(()=>{const D=window.__dojo,a=[];return new Promise(r=>{let n=0;const f=()=>{const i=D.v22info&&D.v22info();if(i)a.push(i);if(++n<6)requestAnimationFrame(f);else r(a[a.length-1]);};requestAnimationFrame(f);});});
  const i0=await info();await pg.screenshot({path:OUT+'/base_'+k+'.png'});
  const hq=await pg.evaluate(()=>{const D=window.__dojo;if(!D.hqSet)return false;D.hqSet(true);return true;});
  await pg.waitForTimeout(1500);await frames(pg,4);const i1=await info();await pg.screenshot({path:OUT+'/hq_'+k+'.png'});
  res[k]={base:i0,hq:hq?i1:null,errs};console.log(k,JSON.stringify(res[k]));await br.close();}
 const f=OUT+'/info.json';let old={};try{old=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){}fs.writeFileSync(f,JSON.stringify(Object.assign(old,res),null,1));})();
