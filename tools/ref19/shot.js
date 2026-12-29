// [1.9-REF] 反光原型的拍照工具：同一關、同一位置、同一時間、同一畫質，可以自己擺鏡頭（相對玩家車）
// 用法：flock /home/claude/wk/chromium.lock timeout 300 node tools/ref19/shot.js <輸出資料夾> <hi|ultra|std> <地點,…> [標籤=選項;…]
//   標籤=選項：同一格重畫幾次，選項是頁面裡執行的 JS（例如 off=REF19.set({car:0,road:0});on=REF19.set({car:1,road:1})）；不給就只拍一張
//   環境：APP_HTML＝要拍的打包、SZ＝寬x高（預設 540x440）、PR＝解析度倍率（預設 2）、COL＝車色、CAR＝車款
const fs=require('fs'),path=require('path');const {open,VT}=require('../flick/cap');const {SHOTS}=require('./shots');
const OUT=path.resolve(process.argv[2]),q=process.argv[3]||'hi',ks=(process.argv[4]||Object.keys(SHOTS).join()).split(','),VAR=(process.argv[5]||'x=0').split(';').map(s=>{const i=s.indexOf('=');return[s.slice(0,i),s.slice(i+1)];});
(async()=>{fs.mkdirSync(OUT,{recursive:true});const set={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[q],car:process.env.CAR||'yaris',carColor:process.env.COL||'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(set))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{const[w,h]=(process.env.SZ||'540x440').split('x').map(Number);await pg.setViewportSize({width:w,height:h});await pg.addStyleTag({content:'body>*:not(#gl):not(#app){visibility:hidden!important}'});
  for(const k of ks){const S=SHOTS[k],t0=Date.now();if(S.pre)await pg.evaluate(js=>window.__ev(js),S.pre);const info=await pg.evaluate(([S,o])=>window.__FL.setup(S,o),[S,{pr:+(process.env.PR||2),warm:S.warm||60,idx:S.idx||0}]);
   if(S.mid)await pg.evaluate(js=>{window.__ev(js);for(let i=0;i<5;i++)window.__FL.step();},S.mid);   // 拍照前擺車（用遊戲自己的車流）
   const cars=process.env.CARS?process.env.CARS.split(','):[null];for(const ct of cars){if(ct)await pg.evaluate(t=>{window.__ev('rebuildPlayerCar')(t);for(let i=0;i<3;i++)window.__FL.step();},ct);for(const[tag,js]of VAR){const b=await pg.evaluate(([S,js])=>{const E=window.__ev,D=window.__dojo,T=E('THREE'),c=E('car');if(js!=='0')E(js);if(S.cam){const v=new T.Vector3(),t=new T.Vector3();D.camHook=cam=>{const C=S.cam;c.updateMatrixWorld();v.set(C[0],C[1],C[2]);c.localToWorld(v);t.set(C[3],C[4],C[5]);c.localToWorld(t);cam.position.copy(v);cam.lookAt(t);cam.fov=C[6]||40;};}
     const R=E('renderer'),sm=E('sim'),keep=sm.speed;if(S.hold){}window.__VT.pump(0);const cm=E('camera');E('updateCamera')(0,false);for(let i=0;i<8;i++){E('renderer').render(E('scene'),cm);}
     return E('renderer').domElement.toDataURL('image/png').split(',')[1];},[S,js]);
    fs.writeFileSync(path.join(OUT,k+(ct?'_'+ct:'')+'_'+q+'_'+tag+'.png'),Buffer.from(b,'base64'));}}
   await pg.evaluate(()=>{window.__dojo.camHook=null;window.__VT.stop();});console.log(k,q,JSON.stringify(Object.assign(info,{flick:0,cam:0})),((Date.now()-t0)/1000).toFixed(1)+'s');}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
