// [1.7] 開得起來快檢：APP_HTML（預設 app/www）開中、英兩次；選單有沒有新關卡、每個 KEYS 開說明頁＋開始＋跑 3 秒（畫面照畫），收 pageerror、console error、遊戲錯誤紀錄
// 用法：KEYS=school17,kyt17 node tools/m17/boot.js（KEYS 省略＝所有 1.7 新關卡＋biei）
const {open}=require('../hq/lib');const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,900));};
(async()=>{for(const lang of['zh','en']){const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:lang==='zh'?'off':'on',car:'yaris',region:'tw'});
 const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','${lang}');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const want=(process.env.KEYS||'').split(',').filter(Boolean);
  const b=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;return{ver:E('APP_VERSION')+'/'+D.GAME_VERSION,keys:D.LEVELS.map(l=>l.key),groups:E('JSON.stringify(gameSeq())'),rows:E('iapRows()').map(r=>r[0]+' '+r[1]+'/'+r[2]),state:D.state(),skip:(D.I18N17_SKIP||[]).map(x=>x.join('|')).slice(0,60)};});
  ok(lang+':boot',b.state==='menu',b);if(lang==='zh'){console.log('關卡',b.keys.length,b.keys.join(','));console.log('分組',b.groups);console.log('對照表',b.rows.join('；'));console.log('英文沒蓋掉的既有鍵',b.skip.length,b.skip.join('  ／  '));}
  await pg.evaluate(()=>window.__ev('gameMenuTab')('levels'));await pg.waitForTimeout(300);
  for(const k of(want.length?want:[...b.keys.filter(k=>/17$/.test(k)||/^(school|exit|kyt)/.test(k)),'biei'])){const n0=errs.length;
   const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev,w=t=>new Promise(r=>setTimeout(r,t));const i=D.LEVELS.findIndex(l=>l.key===k);if(i<0)return{miss:1};
    const lv=D.LEVELS[i],card=[...document.querySelectorAll('#levels .lv')].some(b=>{const t=b.querySelector('.t');return t&&E('gameTxt')(t)===lv.name;});
    D.manual=true;E('openBrief')(i);await w(300);const s1=D.state();D.startLevel(i);await w(100);const s2=D.state();let n=0;for(let q=0;q<180&&D.state()==='run';q++){let inp;try{inp=E('coachPolicy()');}catch(e){inp={thr:.2,brk:0,steer:0};}D.runFrame(1/60,inp);n++;if(q%60===0){E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);renderer.render(scene,camera)');await w(16);}}
    const o={card,s1,s2,n,st:D.state(),s:+D.sim.s.toFixed(1),log:(window.__bootLog||[]).length};D.openMenu();await w(100);return o;},k);
   ok(lang+':'+k,!r.miss&&r.card&&errs.length===n0,Object.assign(r,{errs:errs.slice(n0,n0+4)}));}
  const lg=await pg.evaluate(()=>{try{return window.__ev("typeof ERRLOG!=='undefined'?ERRLOG.slice(-8):[]");}catch(e){return[];}});ok(lang+':errs',!errs.length,errs.slice(0,6));if(lg&&lg.length)console.log('log',JSON.stringify(lg).slice(0,600));
 }catch(e){ok(lang+':exception',false,String(e).slice(0,400));}await br.close();}
 const f=res.filter(r=>!r[1]);console.log('SUMMARY boot17 '+(res.length-f.length)+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(','):'PASS');process.exit(f.length?1:0);})();
