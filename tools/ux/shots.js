// [1.2.1-UX] 選車改版前後截圖＋其他畫面現況（提案用）
// 用法：flock /home/claude/wk/chromium.lock node tools/ux/shots.js <before|after> <zh|en> <WxH> [pick,home,levels,result]
//   輸出 tools/work/ux/<tag>_carpick_<lang>_<port|land>.png；home/levels/result → tools/work/ux/proposals/before_*.png
const TAG=process.argv[2]||'after',LG=process.argv[3]||'zh';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const [W,H]=(process.argv[4]||'390x844').split('x').map(Number);const WHAT=(process.argv[5]||'pick').split(',');
const path=require('path'),fs=require('fs');const {open,frames,clickText,clickLast}=require('../shots/lib');const env=require('../lib/env');
const OUT=path.join(env.TOOLS,'work','ux'),PO=path.join(OUT,'proposals');fs.mkdirSync(PO,{recursive:true});
const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const land=W>H,o=(land?'land':'port')+((W===390&&H===844)||(W===844&&H===390)?'':'_'+W+'x'+H);
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:land?[44,44,0,21]:[0,0,47,34]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');});
 const snap=async(f)=>{await clean();await frames(pg,3);await pg.screenshot({path:f});console.log('shot',path.basename(f));};
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const sb=document.querySelector('#g19Season [data-s="winter"]');if(sb)sb.click();const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar('yaris');D.openMenu();D.gameMenuTab('home');});
  await pg.waitForTimeout(900);
  if(WHAT.includes('home'))await snap(path.join(PO,'before_home_'+LG+'_'+o+'.png'));
  if(WHAT.includes('levels')){await pg.evaluate(()=>window.__dojo.gameMenuTab('levels'));await pg.waitForTimeout(700);await snap(path.join(PO,'before_levels_'+LG+'_'+o+'.png'));await pg.evaluate(()=>window.__dojo.gameMenuTab('home'));await pg.waitForTimeout(400);}
  if(WHAT.includes('pick')){
   await pg.evaluate(()=>document.querySelector('.gm-mycar .gm-mc-go').click());await pg.waitForTimeout(900);
   await snap(path.join(OUT,TAG+'_carpick_'+LG+'_'+o+'.png'));
   // 點一台車＋換顏色（新版才有底部顏色）
   const r=await pg.evaluate(()=>{const el=document.getElementById('gmCarPick');const c=el.querySelector('.gm-car[data-v="noah"]');c.scrollIntoView({block:'center'});c.click();
     const sw=el.querySelector('#uxPickBar [data-v="blue"]');if(sw)sw.click();
     const bar=document.getElementById('uxPickBar');const q=bar&&bar.getBoundingClientRect();
     const sws=[...el.querySelectorAll('#uxPickBar .ux-sw')].map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height),r.bottom<=innerHeight&&r.top>=0];});
     const go=document.getElementById('uxPickGo');const g=go&&go.getBoundingClientRect();
     const notes=[...el.querySelectorAll('.gm-car .gm-cnote')].map(n=>n.scrollHeight>n.clientHeight+1).filter(Boolean).length;
     return{bar:q&&[Math.round(q.top),Math.round(q.bottom),innerHeight],sws,go:g&&[Math.round(g.width),Math.round(g.height),g.bottom<=innerHeight],clipped:notes,docW:document.documentElement.scrollWidth,W:innerWidth};});
   console.log('pick',JSON.stringify(r));await pg.waitForTimeout(500);
   await snap(path.join(OUT,TAG+'_carpick_sel_'+LG+'_'+o+'.png'));
   const after=await pg.evaluate(()=>{const g=document.getElementById('uxPickGo')||document.getElementById('gmPickX');g.click();return null;});await pg.waitForTimeout(600);
   console.log('closed',await pg.evaluate(()=>({hidden:document.getElementById('gmCarPick').hidden,car:JSON.parse(localStorage.getItem('snowdojo.settings')).car})));
   if(TAG==='after')await snap(path.join(OUT,TAG+'_home_after_pick_'+LG+'_'+o+'.png'));}
  if(WHAT.includes('result')){console.log(await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0;while(D.state()==='run'&&t<240){D.runFrame(1/60,D.coachPolicy());t+=1/60;}return D.state();}));
   await pg.waitForTimeout(2500);await snap(path.join(PO,'before_result_'+LG+'_'+o+'.png'));
   await pg.evaluate(()=>{const R=document.getElementById('result');const s=R.querySelector('.sheet');R.scrollTop=1e5;if(s)s.scrollTop=1e5;});await pg.waitForTimeout(400);await snap(path.join(PO,'before_result2_'+LG+'_'+o+'.png'));}
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
