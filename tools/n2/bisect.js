// [1.2-N2] 沖繩方形明暗：載入一次關卡，逐一隱藏 scene／world 物件拍照（找來源用，不是測試）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/n2/bisect.js <hq> <mode:list|hide> [json 隱藏設定]
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'off',MODE=process.argv[3]||'list',CFG=process.argv[4]?JSON.parse(fs.readFileSync(require('path').resolve(__dirname,'../..',process.argv[4]),'utf8')):{};
const OUT=path.join(env.WORK,'N2','bis');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
  const info=await pg.evaluate(async([CFG])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod=CFG.tod||'day';
   D.manual=true;D.camHook=null;E('visSetView')(false);const i=D.LEVELS.findIndex(l=>l.key===(CFG.lv||'okinawa'));D.LEVELS[i].tod=CFG.tod||'day';window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(CFG.s||420,0);for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());
   const car=E('car'),THREE=window.THREE,V=new THREE.Vector3(),T=new THREE.Vector3(),c=CFG.cam||[0,2.7,-7.6,0,1.1,14,55];
   D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);T.set(c[3],c[4],c[5]);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=c[6];cam.updateProjectionMatrix();};
   E('sim').v=0;
   let s2=document.createElement('style');s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';document.head.appendChild(s2);
   // 物件清單：scene 直屬 + world 直屬
   const scene=E('scene'),world=E('world');const L=[];const nm=o=>(o.type)+'|'+(o.name||'')+'|'+(o.material&&!Array.isArray(o.material)?(o.material.type+(o.material.name?':'+o.material.name:'')):'')+'|'+(o.geometry?o.geometry.type+':'+(o.geometry.attributes.position?o.geometry.attributes.position.count:0):'')+'|k'+o.children.length+'|v'+(o.visible?1:0)+'|ro'+o.renderOrder;
   scene.children.forEach((o,k)=>L.push('S'+k+' '+nm(o)));world.children.forEach((o,k)=>L.push('W'+k+' '+nm(o)));
   window.__objs=()=>({S:scene.children,W:world.children});return L;},[CFG]);
  if(MODE==='list'){fs.writeFileSync(path.join(OUT,'list.txt'),info.join('\n'));console.log(info.length,'objs');}
  await frames(pg,6);await pg.screenshot({path:path.join(OUT,'base.png')});
  for(const step of (CFG.steps||[])){
   await pg.evaluate(([st])=>{const E=window.__ev,O=window.__objs();window.__hid=[];const hide=o=>{if(o&&o.visible){o.visible=false;window.__hid.push(o);}};
     for(const id of st.ids||[]){const a=id[0]==='S'?O.S:O.W;const [x,y]=id.slice(1).split('-').map(Number);for(let k=x;k<=(y==null||isNaN(y)?x:y);k++)hide(a[k]);}
     if(st.js)eval(st.js);},[step]);
   await frames(pg,6);await pg.screenshot({path:path.join(OUT,step.name+'.png')});
   await pg.evaluate(([st])=>{for(const o of window.__hid)o.visible=true;if(st.undo)eval(st.undo);},[step]);console.log('step',step.name);}
 console.log('carL',JSON.stringify(await pg.evaluate(()=>window.__carL)));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
