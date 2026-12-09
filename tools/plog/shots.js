// [1.4.1-PLOG] 效能紀錄的介面截圖（改前／改後對照用）
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock node tools/plog/shots.js <輸出資料夾> [before|after] [zh|en]
//   APP_HTML 指到 main 的打包＝改前。改後會先開兩趟短的（真的 rAF 迴圈）產生紀錄，再點版本 7 下解鎖、打開面板。
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.argv[2]||'plog_shots'),MODE=process.argv[3]||'after',LANG=process.argv[4]||'zh';
fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',hq:'off'});
(async()=>{const {br,pg,errs}=await open(390,844,2,{init:`try{if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});}localStorage.setItem('snowdojo.lang','${LANG}');for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`});
 const shot=async n=>{await pg.waitForTimeout(350);await pg.screenshot({path:path.join(OUT,n+'.png')});console.log('shot',n);};
 const ev=s=>pg.evaluate(s);
 await ev(`(()=>{const D=window.__dojo;try{window.__ev("settings.hq='off';HQL.drop=0;hqRefresh()");}catch(e){}})()`);
 if(MODE==='after'){
  // 開兩趟短的：真的 rAF 迴圈（不是 manual），讓紀錄有真實的數字
  for(const k of['sapporo','free']){await ev(`(()=>{const D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key==='${k}');D.openBrief(i);D.startLevel(i);})()`);
   await pg.waitForTimeout(9000);await ev(`(()=>{const D=window.__dojo;D.finish({grade:'B',title:'t',stats:[],lines:['a','b']});})()`);await pg.waitForTimeout(1500);}
  await ev(`window.__ev('openMenu')()`);await pg.waitForTimeout(800);}
 // 1. 設定分頁（最下面「其他」）
 await ev(`(()=>{window.__ev('gameMenuTab')('settings');const sp=document.getElementById('gmPane_settings');const g=[...sp.querySelectorAll('.u26-gh')].pop();if(g)g.scrollIntoView({block:'start'});})()`);
 await shot('1_settab');
 // 2. 關於頁（版本）
 await ev(`window.__ev('gameAboutOpen')()`);
 if(MODE==='after'){const box=await pg.evaluate(()=>{const l=document.querySelector('#gmAbout .lede');const r=l.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
  for(let i=0;i<7;i++){await pg.mouse.click(box.x,box.y);await pg.waitForTimeout(120);}}
 await shot('2_about');
 await ev(`window.__ev('gameAboutClose')()`);await pg.waitForTimeout(300);
 if(MODE==='after'){await ev(`(()=>{window.__ev('gameMenuTab')('settings');const sp=document.getElementById('gmPane_settings');const g=[...sp.querySelectorAll('.u26-gh')].pop();if(g)g.scrollIntoView({block:'start'});})()`);await shot('3_settab_on');}
 // 4. 詳細設定頁「資料」
 await ev(`window.__ev('gameSettingsOpen')('data')`);await pg.waitForTimeout(400);await shot('4_setdata');
 if(MODE==='after'){await ev(`window.__ev('gameSettingsClose')()`);await pg.waitForTimeout(300);
  await ev(`window.__ev('plogPanelOpen')()`);await shot('5_panel');
  await ev(`document.getElementById('plogCopy').click()`);await pg.waitForTimeout(600);await shot('6_copied');}
 console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();})();
