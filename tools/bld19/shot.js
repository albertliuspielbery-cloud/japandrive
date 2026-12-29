// [1.9-BLD] 拍遊戲畫面（固定時鐘、固定亂數，改前改後同一格）
// 用法：APP_HTML=<打包> flock /home/claude/wk/chromium.lock timeout 290 node tools/bld19/shot.js <輸出資料夾> <off|on|ultra> <名稱=關卡:里程[:時段[:側移]],…>
//   環境：PR=畫布倍率（預設 2）、WARM=先跑幾格（預設 24）、NOBLD=1 關掉 [1.9-BLD]、BLD='{"wall":0}' 個別開關、EV=拍之前要執行的程式
const fs=require('fs'),path=require('path');const {open,VT}=require('../flick/cap');const [,,OUT,HQ,LIST]=process.argv;
(async()=>{fs.mkdirSync(OUT,{recursive:true});const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:HQ,car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;window.__BLD_OFF=${process.env.NOBLD?1:0};window.__BLD_SET=${process.env.BLD||'null'};window.__BLD_ALL=${process.env.ALL?1:0};try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{let ix=0;for(const q of LIST.split(',')){const t0=Date.now(),[nm,r]=q.split('='),[lv,s,tod,d,yaw]=r.split(':');
  const inf=await pg.evaluate(async([lv,s,tod,d,yaw,ix,pr,warm,ev,pre])=>{const E=window.__ev,D=window.__dojo,L0=D.LEVELS.find(l=>l.key===lv),win=!(L0.g19||(L0.v19&&E('v19Sea')(L0)));
    E('renderer').debug.checkShaderErrors=true;if(pre)E(pre);await window.__FL.setup({lv,s:+s,d:+(d||0),kmh:20,snow:win?1:0,tod:tod||L0.tod||'day'},{warm,idx:ix,pr});if(ev)E(ev);if(yaw){E('LOOK').yaw=+yaw;for(let i=0;i<3;i++)window.__FL.step();}const c=E('renderer').domElement;
    const R=E('renderer');R.info.autoReset=false;R.info.reset();window.__FL.step();R.info.autoReset=true;const b=c.toDataURL('image/png').split(',')[1];
    const dbg=window.__dbg||null;let bl=null;try{bl=window.__bld?window.__bld.stat():null;}catch(e){}return{dbg,b,calls:R.info.render.calls,tris:R.info.render.triangles,tex:R.info.memory.textures,st:D.state(),s:E('sim.s'),hq:E('hqLevel()'),bl};},[lv,s,tod,d,yaw,ix++,+(process.env.PR||2),+(process.env.WARM||24),process.env.EV||'',process.env.PRE||'']);
  await pg.evaluate(()=>window.__VT.stop());fs.writeFileSync(path.join(OUT,nm+'.png'),Buffer.from(inf.b,'base64'));delete inf.b;console.log(nm,JSON.stringify(inf),((Date.now()-t0)/1000).toFixed(1)+'s');}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
