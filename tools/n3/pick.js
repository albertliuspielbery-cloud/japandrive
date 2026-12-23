// [1.2-N3] 選車視窗橫拿捲動檢查＋截圖
// 用法：flock /home/claude/wk/chromium.lock node tools/n3/pick.js <zh|en> <tag> [667x375,844x390,874x402,932x430,390x844]
//   WORK=… 可指到別的測試頁資料夾（拍修正前）。輸出 tools/work/N3/pick/<tag>_<lang>_<WxH>_<car>.png
const LG=process.argv[2]||'zh',TAG=process.argv[3]||'now';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const path=require('path'),fs=require('fs');const {open,frames,clickText,clickLast}=require('../shots/lib');const env=require('../lib/env');
const OUT=path.join(env.TOOLS,'work','N3','pick');fs.mkdirSync(OUT,{recursive:true});
const SZ=(process.argv[4]||'667x375,844x390,874x402,932x430,390x844').split(',').map(s=>s.split('x').map(Number));
const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
let bad=0;
(async()=>{for(const [w,h] of SZ){const {br,pg,errs}=await open(w,h,2,{init:INIT,safe:w>h?[44,44,0,21]:[0,0,47,34]});
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  for(const car of ['yaris','noah','hiace']){
   await pg.evaluate(car=>{{const sb=document.querySelector('#g19Season [data-s="winter"]');if(sb)sb.click();}const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar(car);D.openMenu();D.gameMenuTab('home');for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();},car);
   await pg.waitForTimeout(700);
   await pg.evaluate(()=>{const b=document.querySelector('.gm-mycar .gm-mc-go');b.click();});
   const rec=[];for(const t of [100,400,1200]){await pg.waitForTimeout(t-(rec.length?[100,400,1200][rec.length-1]:0));rec.push(await pg.evaluate(()=>{const el=document.getElementById('gmCarPick');const sc=[el,el.querySelector('.sheet')].map(x=>x.scrollTop);
     const vis=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1;};
     const rows=[...el.querySelectorAll('.u26-prow')];const sel=el.querySelector('.gm-car[aria-checked="true"]');
     return{sc,rows:rows.map(vis),filt:vis(el.querySelector('.gm-cfilt')),sel:vis(sel),firstCar:(()=>{const c=el.querySelector('.gm-car');return c&&Math.round(c.getBoundingClientRect().top)})(),title:vis(document.getElementById('gmPickT'))};}));}
   await frames(pg,3);await pg.screenshot({path:path.join(OUT,TAG+'_'+LG+'_'+w+'x'+h+'_'+car+'.png')});
   const L=rec[rec.length-1];const land=w>h;const ok=(land?L.rows.every(Boolean):true)&&L.sel&&L.title&&rec.slice(1).every(r=>r.sc[0]===rec[1].sc[0]&&r.sc[1]===rec[1].sc[1]);if(!ok)bad++;
   console.log(ok?'OK':'NG',LG,w+'x'+h,car,JSON.stringify(rec));
   await pg.evaluate(()=>document.getElementById('gmPickX').click());await pg.waitForTimeout(300);}
 }catch(e){bad++;console.log('ERR',w,h,e.message);}console.log('errs',errs);await br.close();}console.log('SUMMARY bad='+bad);})();
