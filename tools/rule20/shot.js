// [2.0-RULE] 拍遊戲畫面（固定時鐘、固定亂數，改前改後同一格；橫拿）
// 用法：APP_HTML=<打包> flock /home/claude/wk/chromium.lock timeout 230 node tools/rule20/shot.js <輸出資料夾> <off|on|ultra> <名稱=關卡:里程:季節w或o[:時段[:天氣[:側移[:看左右[:cam]]]]],…>
//   cam＝ds;d;高;看ds;看d;看高;視角。環境：SZ=874x402（畫面大小）、PR=畫布倍率（預設 1.5）、WARM=先跑幾格、HUD=1 連按鈕一起拍、V=時速、EV=拍之前跑的程式
const fs=require('fs'),path=require('path');process.env.SZ=process.env.SZ||'874x402';const {open,VT}=require('../flick/cap');const [,,OUT0,HQ,LIST]=process.argv,OUT=path.resolve(process.env.PWD||'.',OUT0);
(async()=>{fs.mkdirSync(OUT,{recursive:true});const cfg={agreed:'2026-10-21.1',holdPref:'landscape',season:'winter',tires:'stud',quality:'auto',hq:HQ,car:'prius',carColor:'red',region:'tw'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;window.__IAP_TEST_UNLOCK=1;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{let ix=0;for(const q of LIST.split(',')){const t0=Date.now(),[nm,r]=q.split('='),[lv,s,sea,tod,wx,d,yaw,CAMX]=r.split(':');
  const inf=await pg.evaluate(async([lv,s,sea,tod,wx,d,yaw,ix,pr,warm,ev,cx,hud,v])=>{const E=window.__ev,D=window.__dojo,L0=D.LEVELS.find(l=>l.key===lv);const E2=s=>{try{return E(s)}catch(e){return null}};
    const tod0=L0.__t0===undefined?(L0.__t0=L0.tod||0):L0.__t0;delete L0.tod;if(tod0)L0.tod=tod0;
    if(L0.weather===undefined)E('settings').weather=wx||'auto';await window.__FL.setup({lv,s:+s,d:+(d||0),kmh:+v,snow:sea==='w'?1:0,wx:wx||'auto',tod:tod||tod0||'day'},{warm,idx:ix,pr});if(ev)E(ev);if(!window.__uc)window.__uc=E('updateCamera');E('updateCamera=window.__uc');D.camHook=null;
    if(cx){const a=cx.split(';').map(Number),pA=E('posAt'),P=pA(+s+a[0],a[1]),Q=pA(+s+a[3],a[4]),cm=E('camera');window.__cf=()=>{cm.position.set(P.x,P.y+a[2],P.z);cm.lookAt(Q.x,Q.y+a[5],Q.z);cm.fov=a[6]||60;cm.updateProjectionMatrix();cm.updateMatrixWorld(true);};D.camHook=1;E('updateCamera=()=>window.__cf()');window.__cf();for(let i=0;i<3;i++)window.__FL.step();}
    if(yaw){E('LOOK').yaw=+yaw;for(let i=0;i<3;i++)window.__FL.step();}const c=E('renderer').domElement;
    const R=E('renderer');R.info.autoReset=false;R.info.reset();window.__FL.step();R.info.autoReset=true;const b=hud?'':c.toDataURL('image/jpeg',.93).split(',')[1];
    return{b,calls:R.info.render.calls,tris:R.info.render.triangles,st:D.state(),s:E('sim.s'),hq:E('hqLevel()'),surf:E('surfAt(sim.s,1.5)'),x:window.__dbg||null};},[lv,s,sea||'w',tod,wx,d,yaw,ix++,+(process.env.PR||1.5),+(process.env.WARM||24),process.env.EV||'',CAMX||'',!!process.env.HUD,+(process.env.V||20)]);
  if(process.env.HUD)await pg.evaluate(()=>{const c=document.getElementById('count');if(c)c.style.visibility='hidden';});if(process.env.HUD)await pg.screenshot({path:path.join(OUT,nm+'.jpg'),type:'jpeg',quality:93,timeout:60000});else fs.writeFileSync(path.join(OUT,nm+'.jpg'),Buffer.from(inf.b,'base64'));
  await pg.evaluate(()=>window.__VT.stop());delete inf.b;console.log(nm,JSON.stringify(inf),((Date.now()-t0)/1000).toFixed(1)+'s');}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
