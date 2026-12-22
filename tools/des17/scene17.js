// [1.7 設計] 玩法 5（汽車渡輪）、6（錯過交流道）示意圖：用遊戲引擎實際渲染（原型場景見 scene17_page.js，只注入截圖用副本）。
// 用法（T17DES 根目錄）：flock /home/claude/wk/chromium.lock timeout 880 node tools/des17/scene17.js [hwy,adv,toll,deck,port,gest]
//   底版＝整合版 App 打包的副本 tools/work/des17/www/index.html（APP_HTML 可改）；輸出 tools/work/des17/shots/*.png ＋ info.json
const {open,frames,WORK}=require('./eng');const fs=require('fs'),path=require('path');
const OUT=path.join(WORK,'shots');fs.mkdirSync(OUT,{recursive:true});
const WANT=new Set((process.argv[2]||'hwy,adv,toll,deck,port,gest').split(','));
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris',carColor:'red'});
(async()=>{const t0=Date.now();const {br,pg,errs}=await open(430,932,2,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');`});
 const info={};const log=(k,v)=>{info[k]=v;console.log(k,JSON.stringify(v).slice(0,600),((Date.now()-t0)/1000).toFixed(0)+'s');};
 const shot=async(name,n,clip)=>{await frames(pg,n||4);await pg.screenshot({path:path.join(OUT,name+'.png'),clip});log('shot '+name,1);};
 const ev=async(k,f,a)=>{try{const r=await pg.evaluate(f,a);log(k,r);return r;}catch(e){log(k+' ERR',String(e.message).slice(0,400));return null;}};
 try{await pg.addScriptTag({path:path.join(__dirname,'scene17_page.js')});await pg.evaluate(()=>S17.hideUI());
  if(WANT.has('hwy')||WANT.has('adv')||WANT.has('top')){await ev('hwySetup',()=>S17.hwySetup());
   if(WANT.has('adv')){await ev('cam adv',()=>S17.hwyCam('adv'));await shot('6_adv',6);}
   if(WANT.has('hwy')){await ev('cam miss',()=>S17.hwyCam('miss'));await shot('6_miss',6);}
   if(WANT.has('top')){await ev('cam top',()=>S17.hwyCam('top'));await shot('dbg_top',4);}}
  if(WANT.has('toll')){await ev('toll',()=>S17.tollSetup('okinawa'));await shot('6_toll',6);}
  if(WANT.has('deck')||WANT.has('port')||WANT.has('gest')){
   if(!WANT.has('toll'))await ev('base',()=>S17.tollSetup('okinawa'));
   if(WANT.has('deck')){await ev('deck',()=>S17.deckSetup());await frames(pg,3);await ev('pose stop',()=>S17.pose('stop'));await shot('5_deck',5);}
   if(WANT.has('port')){await ev('port',()=>S17.portSetup());await frames(pg,3);await ev('pose come',()=>S17.pose('come'));await shot('5_port',5);}
   if(WANT.has('gest')){await pg.setViewportSize({width:300,height:420});await ev('studio',()=>S17.studioSetup());await frames(pg,3);
    for(const p of['come','right','left','slow','stop']){await ev('pose '+p,p=>S17.pose(p),p);await shot('5_g_'+p,3);}
    await pg.setViewportSize({width:430,height:932});}}
  await ev('info',()=>S17.info());
 }finally{info.errs=errs.slice(0,12);fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify(info,null,1));console.log('errs',JSON.stringify(errs.slice(0,12)));await br.close();console.log('done',((Date.now()-t0)/1000).toFixed(0)+'s');}})();
