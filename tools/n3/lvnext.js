// [1.2-N3] 英文「關卡」分頁的「下一關」標記（g20NextMark 修正前後）＋結果頁失誤標記的說明框是否翻譯
// 用法：flock /home/claude/wk/chromium.lock node tools/n3/lvnext.js <tag> [en|zh]；WORK=… 拍修正前。輸出 tools/work/N3/lv/<tag>_<lang>_<WxH>.png
const LG=process.argv[3]||'en',TAG=process.argv[2]||'now';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const path=require('path'),fs=require('fs');const {open,frames,clickText,clickLast}=require('../shots/lib');const env=require('../lib/env');
const OUT=path.join(env.TOOLS,'work','N3','lv');fs.mkdirSync(OUT,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
(async()=>{for(const [w,h] of [[390,844],[874,402]]){const {br,pg,errs}=await open(w,h,2,{init:INIT,safe:w>h?[44,44,0,21]:[0,0,47,34]});
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{{const sb=document.querySelector('#g19Season [data-s="winter"]');if(sb)sb.click();}const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.openMenu();D.gameMenuTab('levels');for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});
  await pg.waitForTimeout(900);await frames(pg,3);
  const info=await pg.evaluate(()=>{const b=document.querySelector('#levels .lv.next');return{next:b&&b.querySelector('.t').textContent,badge:b&&getComputedStyle(b,'::before').content,gr:b&&b.querySelector('.u26-gr').textContent};});
  await pg.screenshot({path:path.join(OUT,TAG+'_'+LG+'_'+w+'x'+h+'.png')});console.log(TAG,LG,w+'x'+h,JSON.stringify(info));
 }catch(e){console.log('ERR',w,h,e.message);}console.log('errs',errs);await br.close();}})();
