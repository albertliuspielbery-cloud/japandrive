// [1.6.1-SEL] 選車視窗截圖（直拿手機）
// 用法：flock /home/claude/wk/chromium.lock node tools/sel161/shot.js <zh|en> <tag> [car] [filter] [WxH]
//   輸出 tools/work/sel161/<tag>_<lang>_<car>_<filter>.png（+ _scroll 版：卷到底）；WORK=… 指到改前測試頁
const LG=process.argv[2]||'zh',TAG=process.argv[3]||'now',CAR=process.argv[4]||'yaris',FLT=process.argv[5]||'all';
process.env.PAGE=process.env.PAGE||(LG==='en'?'en_appT.html':'appT.html');
const path=require('path'),fs=require('fs');const {open,frames,clickText,clickLast}=require('../shots/lib');const env=require('../lib/env');
const OUT=path.join(env.TOOLS,'work','sel161');fs.mkdirSync(OUT,{recursive:true});
const [W,H]=(process.argv[6]||'390x844').split('x').map(Number);
const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:(process.env.SAFE||'0,0,47,34').split(',').map(Number)});
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(car=>{{const sb=document.querySelector('#g19Season [data-s="winter"]');if(sb)sb.click();}const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar('yaris');D.openMenu();D.gameMenuTab('home');for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();},CAR);
  await pg.waitForTimeout(700);
  const t0=Date.now();const clickMs=await pg.evaluate(()=>{const b=document.querySelector('.gm-mycar .gm-mc-go');const a=performance.now();b.click();return +(performance.now()-a).toFixed(1);});
  const tOpen=await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(performance.now())))));
  await pg.waitForTimeout(600);
  if(CAR!=='yaris')await pg.evaluate(car=>{const c=document.querySelector('#gmCarPick [data-v="'+car+'"]');if(c)c.click();else window.__dojo.gameSelectCar(car);},CAR);
  if(FLT!=='all')await pg.evaluate(f=>{const b=document.querySelector('#gmCarPick [data-f="'+f+'"]');if(b)b.click();},FLT);
  await pg.waitForTimeout(+(process.env.WAIT||2500));await frames(pg,4);
  if(process.env.DBG)console.log('imgtest',await pg.evaluate(()=>new Promise(r=>{const im=document.querySelector('#gmCarPick .s161-img');const t=new Image();t.onload=()=>r('load '+t.naturalWidth+' complete='+im.complete+' nw='+im.naturalWidth);t.onerror=e=>r('error complete='+im.complete);t.src=im.src;setTimeout(()=>r('timeout'),3000);})));
  const nm=TAG+'_'+LG+'_'+CAR+'_'+FLT+(W>H?'_land':W!==390?'_'+W+'x'+H:'');await pg.screenshot({path:path.join(OUT,nm+'.png')});
  const info=await pg.evaluate(()=>{const el=document.getElementById('gmCarPick');const S=window.__dojo.s161&&window.__dojo.s161.S161;const im=el.querySelector('.s161-img'),cw=el.querySelector('.s161-cw');const g=el.querySelector('.gm-cgrid'),sc=g&&g.querySelector('.gm-car[aria-checked="true"]');const dbg=im?{gl:g&&g.scrollLeft,gr:g&&Math.round(g.getBoundingClientRect().left),cl:sc&&Math.round(sc.getBoundingClientRect().left),src:(im.getAttribute('src')||'').slice(0,30),nw:im.naturalWidth,cls:im.className,op:getComputedStyle(cw).opacity,anim:getComputedStyle(cw).animationName,cwc:cw.style.cssText.slice(0,120),view:S&&S.view,pend:!!(S&&S.pend),busy:S&&S.busy,cache:S&&[...S.cache.keys()]}:null;return{dbg,s161ms:S&&S.ms.slice(),renders:S&&S.renders,sh:el.scrollHeight,ch:el.clientHeight,car:window.__dojo&&JSON.parse(localStorage.getItem('snowdojo.settings')||'{}').car};});
  console.log(nm,JSON.stringify(info),'clickMs',clickMs);
  if(process.env.RAW){const b64=await pg.evaluate(async()=>{const im=document.querySelector('#gmCarPick .s161-img');if(!im||!im.src)return null;const bl=await (await fetch(im.src)).blob();return await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(bl);});});if(b64)fs.writeFileSync(path.join(OUT,nm+'_raw.png'),Buffer.from(b64,'base64'));}
  if(process.env.SCROLL){await pg.evaluate(()=>{const el=document.getElementById('gmCarPick');el.scrollTop=1e5;const s=el.querySelector('.s161-list');if(s)s.scrollTop=1e5;});await pg.waitForTimeout(300);await frames(pg,3);await pg.screenshot({path:path.join(OUT,nm+'_scroll.png')});}
 }catch(e){console.log('ERR',e.message);}console.log('errs',JSON.stringify(errs));await br.close();})();
