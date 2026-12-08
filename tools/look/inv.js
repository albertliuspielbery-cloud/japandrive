// [1.4-LOOK] 盤點：每關幾個位置畫一幀，依「東西的種類」統計 draw call／三角形（主畫面、陰影 pass 分開），
//   另外列出各種會動的東西（玩家車、NPC 車、腳踏車、火車、公車、貨車、人力車、鹿、熊……）單一物件的成本與影子狀態。
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/look/inv.js <off|on|ultra> <關卡,…> [每關取樣點數]
// 輸出 tools/work/look/inv_<hq>_<關卡>.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'off',LVS=(process.argv[3]||'kyoto').split(','),NP=+(process.argv[4]||6);
const OUT=path.join(env.WORK,'look');fs.mkdirSync(OUT,{recursive:true});
// 從原始碼抓頂層名稱（給材質／物件取名字用）
const SRC=fs.readFileSync(env.app,'utf8');const IDS=[...new Set([...SRC.matchAll(/(?:^|[;{}\n])\s*(?:const|let|var)\s+([A-Z][A-Za-z0-9_$]*)\s*=/g)].map(m=>m[1]))];
(async()=>{
 for(const LV of LVS){
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:/^(okinawa|kyushu|fuji|kyoto|hwy|city|park|rain|rules)$/.test(LV)?'other':'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
 const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const t0=Date.now();
 try{
  const r=await pg.evaluate(async([LV,NP,IDS])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;
   const st=E('settings');D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===LV);const lv=D.LEVELS[i];window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   const hq=E("typeof hqLevel==='function'?hqLevel():-1");
   // ---- 名稱表 ----
   const matN=new Map(),geoN=new Map(),objN=new Map();
   const reg=(v,nm)=>{if(!v||typeof v!=='object')return;if(v.isMaterial){if(!matN.has(v))matN.set(v,nm);}else if(v.isBufferGeometry){if(!geoN.has(v))geoN.set(v,nm);}else if(v.isObject3D){if(!objN.has(v))objN.set(v,nm);}};
   for(const id of IDS){let v;try{v=E(id);}catch(e){continue;}if(!v||typeof v!=='object')continue;if(v.isMaterial||v.isBufferGeometry||v.isObject3D){reg(v,id);continue;}
    let ks;try{ks=Object.keys(v).slice(0,400);}catch(e){continue;}
    for(const k of ks){let x;try{x=v[k];}catch(e){continue;}if(!x||typeof x!=='object')continue;if(Array.isArray(x)){for(const y of x.slice(0,300))reg(y,id+'.'+k+'[]');}else if(x.isMaterial||x.isBufferGeometry||x.isObject3D)reg(x,id+'.'+k);
     else if(!x.isTexture&&!(x instanceof Map)&&!(x instanceof Set)){let k2;try{k2=Object.keys(x).slice(0,60);}catch(e){continue;}for(const kk of k2){let y;try{y=x[kk];}catch(e){continue;}if(y&&typeof y==='object'&&(y.isMaterial||y.isBufferGeometry||y.isObject3D))reg(y,id+'.'+k+'.'+kk);}}}}
   // ---- 會動的東西（根物件 → 種類） ----
   const roots=new Map();const add=(o,c)=>{if(o&&o.isObject3D&&!roots.has(o))roots.set(o,c);};
   const g=s=>{try{return E(s);}catch(e){return null;}};
   add(g('car'),'玩家車');
   for(const t of (g('TR.cars')||[]))add(t.obj,'NPC車(車流)');
   for(const o of (g("typeof GN!=='undefined'?GN.cars:[]")||[]))add(o,'NPC車(規則)');
   add(g("typeof GN!=='undefined'?GN.bike:null"),'腳踏車(規則關)');add(g("typeof GN!=='undefined'?GN.train:null"),'火車(平交道)');
   for(const o of (g("typeof G19!=='undefined'?G19.npc:[]")||[]))add(o,'NPC車(一般駕駛)');
   const npcs=(lv._st&&lv._st.npc)||[];const kindOf={};for(const n of npcs)kindOf[n.id]=n.kind+(n.park?'_park':'');
   const objs=g('VIS3.objs')||{};const fjc=g('VIS3_GEO.fjc'),kyr=g('VIS3_GEO.kyr1');
   for(const id in objs){const o=objs[id];if(!o)continue;let k=kindOf[id]||'?';let c;
    const geo=o.geometry||(o.children&&o.children[0]&&o.children[0].geometry);
    if(geo&&geo===fjc||/^kyc/.test(id))c='腳踏車(富士/京都)';else if(geo&&geo===kyr)c='人力車';else if(/^p/.test(id)&&k==='ped')c='行人(代理)';
    else c={bus:'公車',truck:'貨車',stk:'貨車(卡住)',car:'NPC車(路線)',xcar:'NPC車(路線)',car_park:'路邊停車',ped:'行人(舊)',cyc:'腳踏車(路線)'}[k]||('NPC:'+k);
    add(o,c);}
   add(g('DEER'),'鹿');for(const k in (g("typeof B14!=='undefined'?B14.obj:{}")||{}))add(g('B14.obj')[k],'熊');
   for(const k in (g("typeof GT!=='undefined'?GT.objs:{}")||{}))add(g('GT.objs')[k],k==='plow'?'除雪車':k==='salt'?'撒鹽車':'作業車:'+k);
   add(g('obstacleObj'),'障礙物(前車)');for(const o of (g('VIS2.parked')||[]))add(o,'路邊停車');
   const v23=g('V23C.types')||{};for(const k in v23){add(v23[k].near,'行人(人形)');add(v23[k].far,'行人(人形)');}
   const p14=g("typeof P14!=='undefined'?P14:null");if(p14){add(p14.blob,'行人接地柔影');for(const m of p14.ims||[])add(m,'行人(人形)');}
   add(g('VCK.grp'),'車內');
   // ---- 分類 ----
   const memo=new WeakMap();const BIG=new Set([g('world'),g('scene'),g('GR.world')].filter(Boolean));
   const cat=o=>{if(memo.has(o))return memo.get(o);let c=null;
    for(let p=o;p&&!c;p=p.parent){if(roots.has(p))c=roots.get(p);}
    if(!c){for(let p=o;p&&!c;p=p.parent){const u=p.userData||{};
      if(u.v21s)c='街景v21:'+u.v21s.kind;else if(u.s2t)c='樹(STREET2)';else if(u.tn)c='直角路口(TURN)';else if(u.kyLat)c='京都格子';else if(u.v22)c='接觸陰影(樹/物件)';
      else if(u.f24)c='街景f24';else if(u.v25)c='街景v25';else if(u.hqst||u.hqs)c='高畫質街景';}}
    if(!c&&objN.has(o))c='物件:'+objN.get(o);
    if(!c){const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&matN.has(m))c='材質:'+matN.get(m);}
    if(!c&&o.geometry&&geoN.has(o.geometry))c='幾何:'+geoN.get(o.geometry);
    if(!c){for(let p=o.parent;p&&!c;p=p.parent)if(!BIG.has(p)&&objN.has(p))c='群組:'+objN.get(p);}
    if(!c){const m=Array.isArray(o.material)?o.material[0]:o.material;const u=Object.keys(o.userData||{}).join('|');c='其他:'+o.type+':'+(o.geometry&&o.geometry.type)+':'+(m&&m.type)+(m&&m.color?':'+m.color.getHexString():'')+(m&&m.map?'+map':'')+(u?':'+u:'');}
    memo.set(o,c);return c;};
   const tri=(o,g2)=>{g2=g2||o.geometry;if(!g2)return 0;const ic=o.isInstancedMesh?o.count:(g2.isInstancedBufferGeometry?(g2.instanceCount===Infinity?1:g2.instanceCount):1);
    const idx=g2.index,pc=g2.attributes.position?g2.attributes.position.count:0;let n=idx?Math.min(idx.count,g2.drawRange.count):Math.min(pc,g2.drawRange.count);if(o.isPoints)return 0;if(o.isLine||o.isLineSegments)return 0;return n/3*ic;};
   // ---- 單一物件成本 ----
   const unit={};const shGeo=g('shadowGeo');
   for(const[o,c]of roots){if(c==='行人(人形)'||c==='行人接地柔影'||c==='車內')continue;let ms=0,tr=0,cast=0,recv=0,blob=0,inst=0;
    o.traverse(m=>{if(!(m.isMesh||m.isPoints||m.isLine||m.isSprite))return;if(m.geometry===shGeo){blob++;return;}if(m.isSprite)return;const gm=Array.isArray(m.material)?Math.max(1,m.geometry.groups.length):1;ms+=gm;tr+=tri(m);if(m.castShadow)cast++;if(m.receiveShadow)recv++;if(m.isInstancedMesh)inst++;});
    const vc=o.userData&&o.userData.visCast;const u=unit[c]||(unit[c]={n:0,ms:[],tr:[],cast:0,recv:0,blob:0,inst:0,shList:0});u.n++;u.ms.push(ms);u.tr.push(Math.round(tr));u.cast+=cast?1:0;u.recv+=recv?1:0;u.blob+=blob?1:0;u.inst+=inst;if(vc)u.shList++;}
   for(const c in unit){const u=unit[c];u.ms=[Math.min(...u.ms),Math.max(...u.ms)];u.tr=[Math.min(...u.tr),Math.max(...u.tr)];}
   // ---- 依取樣位置畫一幀 ----
   const len=E('totalLen')||1000;const pts=[];for(let k=0;k<NP;k++)pts.push(Math.round(30+(len-80)*k/Math.max(1,NP-1)));
   const R=E('renderer'),cam=E('camera'),sun=E('sun');const raf=()=>new Promise(r=>requestAnimationFrame(r));
   const frames=[];
   for(const s of pts){try{D.teleport(s,30/3.6);}catch(e){}for(let n=0;n<40;n++)D.runFrame(1/60,D.coachPolicy());await raf();
    const acc={};const sc=E('scene');const hooked=[];
    const fn=function(rr,scn,cm,g2,mat,grp){const pass=cm===cam?'m':(sun&&cm===sun.shadow.camera)?'s':'o';const c=cat(this);const a=acc[c]||(acc[c]={m:0,mt:0,s:0,st:0,o:0});a[pass]++;a[pass+'t']=(a[pass+'t']||0)+Math.round(tri(this,g2)*(grp&&g2.index&&grp.count!==Infinity?grp.count/Math.max(1,g2.index.count):1));if(this.__lk)this.__lk.apply(this,arguments);};
    sc.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){o.__lk=o.onBeforeRender;o.onBeforeRender=fn;hooked.push(o);}});
    try{R.shadowMap.needsUpdate=true;}catch(e){}R.info.autoReset=false;R.info.reset();await raf();const info=[R.info.render.calls,R.info.render.triangles];R.info.autoReset=true;
    for(const o of hooked){o.onBeforeRender=o.__lk||function(){};delete o.__lk;}
    const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
    sc.traverse(o=>{if(!(o.isMesh||o.isLine||o.isPoints)||!o.castShadow||!vis(o))return;const c=cat(o);const a=acc[c]||(acc[c]={m:0,mt:0,s:0,st:0,o:0});a.s++;a.st+=Math.round(tri(o));});
    frames.push({s,info,acc,shOn:!!(R.shadowMap.enabled&&sun.castShadow)});}
   // ---- 樹、人形、接地柔影的實例數 ----
   const extra={shadowOn:!!(R.shadowMap.enabled&&sun.castShadow),shAct:g('VIS2.shAct'),v22E:g('V22.E'),ql:g('QL.lvl'),p14:g("window.__dojo.p14?window.__dojo.p14.stats():null")};
   return{lv:LV,hq,len,unit,frames,extra};},[LV,NP,IDS]);
  fs.writeFileSync(path.join(OUT,`inv_${HQV}_${LV}.json`),JSON.stringify(r,null,1));
  console.log(LV,HQV,'hq',r.hq,'frames',r.frames.map(f=>f.info.join('/')).join(' '),((Date.now()-t0)/1000|0)+'s');
 }catch(e){console.log('ERR',LV,e.message.slice(0,300));}
 finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}
})();
