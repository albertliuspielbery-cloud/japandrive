// [1.9-RAIL] 護欄：固定位置拍遊戲畫面（跟 tools/flick 同一套虛擬時鐘，同一格、同一個亂數，兩個打包可以直接比）
// 用法：flock /home/claude/wk/chromium.lock timeout 290 node tools/rail19/shot.js <輸出資料夾> <標籤> <畫質 hi|std|ultra> <倍率 2> <關:里程[:時段][:d][:轉頭][:s 季節]> …
//   點後面可以加 @鏡頭@名稱：鏡頭＝往前幾公尺,離路中心,高,看往前幾公尺,離路中心,高（例 hakone:1500@-4,1.6,1.25,3,4.6,.55@near）
//   環境：APP_HTML＝要拍的打包；SET＝載入前先跑的程式（例 window.__RAIL_OFF=1）；JS＝拍之前在遊戲裡跑的程式；CAM＝鏡頭位置（同上）
const fs=require('fs'),path=require('path');const [,,OUT0,TAG,Q,PR,...L]=process.argv,OUT=path.resolve(OUT0);const {open,VT}=require('../flick/cap');   // cap 會換工作目錄，路徑先算好
fs.mkdirSync(OUT,{recursive:true});
(async()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[Q],car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;${process.env.SET||''};try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{let idx=20;for(const x0 of L){const[x,cm,nm]=x0.split('@');const [lv,s,tod,d,yaw,sn]=x.split(':');const t0=Date.now();
   const r=await pg.evaluate(async([S,o,yaw,JS,CAM])=>{const FL=window.__FL,E=window.__ev;const i=await FL.setup(S,o);if(yaw||JS||CAM){const LK=E('LOOK');if(CAM){const[s,d,h,s2,d2,h2]=CAM;window.__dojo.camHook=c=>{const pa=E('posAt'),a=pa(+S.s+s,d),b=pa(+S.s+s2,d2);c.position.set(a.x,a.y+h,a.z);c.up.set(0,1,0);c.lookAt(b.x,b.y+h2,b.z);c.updateMatrixWorld();};}if(yaw){LK.yaw=LK.ty=yaw;}if(JS)i.js=E(JS);const R=E('renderer');for(let n=0;n<4;n++){if(yaw){LK.yaw=LK.ty=yaw;}FL.step();}}
     const c=E('renderer').domElement;R0=E('renderer');R0.render(E('scene'),E('camera'));return{i:Object.assign(i,FL.info()),u:c.toDataURL('image/png')};},[{lv,s:+s,d:+(d||0),kmh:30,tod:tod||'day',snow:sn==='s'?1:0},{pr:+PR,idx:idx++,warm:+(process.env.WARM||24)},+(yaw||0),process.env.JS||'',(cm||process.env.CAM)?(cm||process.env.CAM).split(',').map(Number):null]);
   const f=path.join(OUT,[lv,s,...(nm?[nm]:[]),Q,TAG].join('_')+'.png');fs.writeFileSync(f,Buffer.from(r.u.split(',')[1],'base64'));const i=r.i;console.log(f,'繪製',i.calls,'三角形',i.tris,i.w+'x'+i.h,'miss',i.flick&&i.flick.miss,i.js===undefined?'':JSON.stringify(i.js),((Date.now()-t0)/1000).toFixed(1)+'s');}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
