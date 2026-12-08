// [1.4-MOVE] 單一物件成本：火車、腳踏車、人力車、公車／貨車／規則關的車（主畫面＋陰影 pass 的 draw call、三角形）
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/move/unit.js <tag> <off|on|ultra> [場景,…]（APP_HTML 指改前的打包＝改前）
// 輸出 tools/work/move/unit_<tag>_<hq>.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'off',ONLY=process.argv[4]?process.argv[4].split(','):null;
const OUT=path.join(env.WORK,'move');fs.mkdirSync(OUT,{recursive:true});
// 每個場景：關卡、位置、時間；roots＝要算成本的物件（頁內運算式，回傳 Object3D 陣列）
const SC={
 train_rules:{lv:'rules',s:310,u:20,t:11.4,roots:"[E('GN.train')]"},
 train_kyoto:{lv:'kyoto',s:850,u:20,t:11.4,roots:"[E('GN.train')]"},
 bike_kyoto:{lv:'kyoto',s:688,u:18,t:1.6,set:{kyc2:[712,2.05,'ride'],kyc3:[712.6,1.2,'ride'],kyc1:[742,-2.05,'ride']},roots:"['kyc1','kyc2','kyc3'].map(k=>E('VIS3.objs')[k]).concat([E('typeof MV!==\"undefined\"&&MV.bk?MV.bk.im:null')])"},
 bike_rules:{lv:'rules',s:640,u:0,t:.5,idle:1,post:"(()=>{const E=window.__ev,b=E('GN.bike'),P=E('posAt'),s=E('sim.s');b.visible=true;const p=P(s+8,2.2);b.position.set(p.x,p.y,p.z);b.rotation.set(0,p.h,0);})()",roots:"[E('GN.bike'),E('typeof MV!==\"undefined\"&&MV.bk?MV.bk.im:null')]"},
 rick_kyoto:{lv:'kyoto',s:1947,u:8,t:1,set:{kyr1:[1964,3.25,'stand']},roots:"[E('VIS3.objs').kyr1]"},
 bus_kyoto:{lv:'kyoto',s:280,u:10,t:1,roots:"[E('VIS3.objs').kyb1]"},
 truck_kyoto:{lv:'kyoto',s:1405,u:10,t:1,set:{kyt1:[1430,2.9,'']},roots:"[E('VIS3.objs').kyt1]"},
 car_rules:{lv:'rules',s:220,u:0,t:.4,idle:1,post:"(()=>{const E=window.__ev,o=E('GN.cars[1]'),P=E('posAt'),s=E('sim.s');o.visible=true;const p=P(s+13,-1.7);o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.h+Math.PI,0);})()",roots:"[E('GN.cars[1]')]"},
};
(async()=>{const res={};
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
 const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of Object.keys(SC)){if(ONLY&&!ONLY.includes(k))continue;const S=SC[k];
  for(const ql of [0,1]){const r=await pg.evaluate(async([S,ql])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const raf=()=>new Promise(r=>requestAnimationFrame(r));
   const st=E('settings');st.weather='clear';D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);const lv=D.LEVELS[i];window.__seed(1000+i);E('QL.apply(0);QL.floor=0');D.startLevel(i);E(`QL.apply(${ql});QL.cool=1e9`);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,(S.u||0)/3.6);
   if(S.set){D.runFrame(1/60,D.coachPolicy());for(const n of (lv._st&&lv._st.npc)||[]){const q=S.set[n.id];if(q){n.s=q[0];n.d=q[1];n.ph=q[2];n.hide=0;if(n.delay!=null)n.delay=0;}}}
   for(let n=0;n<(S.t||1)*60;n++)D.runFrame(1/60,S.idle?{thr:0,brk:1,steer:0}:D.coachPolicy());
   if(S.post)(0,eval)(S.post);for(let n=0;n<4;n++)await raf();
   const roots=new Set(eval(S.roots).filter(Boolean));const R=E('renderer'),cam=E('camera'),sun=E('sun');
   const owner=o=>{for(let p=o;p;p=p.parent){if(roots.has(p))return p;const t=p.userData&&p.userData.tgt;if(t&&roots.has(t))return t;}return null;};
   const tri=(o,g)=>{g=g||o.geometry;if(!g)return 0;const ic=o.isInstancedMesh?o.count:1;const n=g.index?Math.min(g.index.count,g.drawRange.count):Math.min(g.attributes.position.count,g.drawRange.count);return o.isPoints?0:n/3*ic;};
   const acc={m:0,mt:0,s:0,st:0,o:0},hooked=[];
   const fn=function(rr,sc,cm,g){const pass=cm===cam?'m':(sun&&cm===sun.shadow.camera)?'s':'o';acc[pass]++;if(pass!=='o')acc[pass+'t']+=Math.round(tri(this,g));if(this.__lk)this.__lk.apply(this,arguments);};
   E('scene').traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&owner(o)){o.__lk=o.onBeforeRender;o.onBeforeRender=fn;hooked.push(o);}});
   // 柔影（P14）裡屬於這些物件的那幾塊：另外算（同一個 draw call，不加 call）
   try{R.shadowMap.needsUpdate=true;}catch(e){}R.info.autoReset=false;R.info.reset();await raf();const tot=[R.info.render.calls,R.info.render.triangles];R.info.autoReset=true;
   for(const o of hooked){o.onBeforeRender=o.__lk||function(){};delete o.__lk;}
   // r128 的陰影 pass 不叫 onBeforeRender：照「有開投影、看得到」的網格數（instanced 的 count 0 不算）
   const vis2=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};const shOn=R.shadowMap.enabled&&sun.castShadow;
   if(shOn)for(const o of hooked){if(o.castShadow&&vis2(o)&&!(o.isInstancedMesh&&!o.count)&&o.layers.test(sun.shadow.camera.layers)){acc.s++;acc.st+=Math.round(tri(o));}}
   const vis=[...roots].map(o=>{let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;return v;});
   let mv=null;try{mv=window.__dojo.mv?window.__dojo.mv.stats():null;}catch(e){}
   return{ql:E('QL.lvl'),hq:E('hqLevel()'),shAct:E('VIS2.shAct'),tot,acc,vis,mv,p14:E("typeof P14!=='undefined'&&P14.blob?P14.blob.count-P14.n:null")};},[S,ql]);
   res[k+'@ql'+ql]=r;console.log(k,'ql'+ql,JSON.stringify(r));}}
 }finally{fs.writeFileSync(path.join(OUT,`unit_${TAG}_${HQV}.json`),JSON.stringify(res,null,1));if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
