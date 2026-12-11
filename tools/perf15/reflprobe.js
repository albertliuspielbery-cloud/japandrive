// [1.5-PERF] 極高即時反射（CubeCamera 128²，每 2 幀 1 面）每一面畫了哪些東西、各自在 128² 面上多大（像素半徑）
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/perf15/reflprobe.js <關卡:s,…>
const {open}=require('../hq/lib');
const SC=(process.argv[2]||'city:234').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sc of SC){const [LV,S]=sc.split(':');
  const r=await pg.evaluate(async([LV,S])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather='clear';st.tod='day';
   D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===LV);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   try{E('visSetView')(false);}catch(e){}D.teleport(+S||300,40/3.6);const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(let n=0;n<30;n++){D.runFrame(1/60,D.coachPolicy());await raf();}
   const RC=E('HQ2.R');if(!RC||!RC.cam)return{err:'no refl'};const faces=new Set(RC.cam.children);
   const R=E('renderer'),rbd=R.renderBufferDirect;const _s=new THREE.Sphere(),_v=new THREE.Vector3();const fc={};
   const skyG=E('sky'),inSky=o=>{for(let p=o;p;p=p.parent)if(p===skyG)return true;return false;};
   R.renderBufferDirect=function(cm,scn,g,m,o,grp){if(faces.has(cm)){const f=fc[cm.uuid]||(fc[cm.uuid]={n:0,t:0,b:[0,0,0,0],bt:[0,0,0,0],inst:0,instT:0,sky:0,noBS:0,noBST:0,dist:{},distT:{}});f.n++;
     const ic=o.isInstancedMesh?o.count:1;const pc=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0);const tr=Math.round(Math.min(pc,g.drawRange.count)/3*ic);f.t+=tr;
     if(inSky(o)){f.sky++;}else if(o.isInstancedMesh||o.isPoints||o.isSprite){f.inst++;f.instT+=tr;}else{if(!g.boundingSphere)g.computeBoundingSphere();_s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);_v.setFromMatrixPosition(cm.matrixWorld);
      const d=_s.center.distanceTo(_v)-_s.radius;const px=_s.radius/Math.max(.01,_s.center.distanceTo(_v))*64;const k=px<0.5?0:px<1?1:px<2?2:3;f.b[k]++;f.bt[k]+=tr;
      const db=d<40?'<40':d<60?'<60':d<80?'<80':d<120?'<120':'>=120';f.dist[db]=(f.dist[db]||0)+1;f.distT[db]=(f.distT[db]||0)+tr;}}
    return rbd.apply(this,arguments);};
   for(let n=0;n<12;n++){D.runFrame(1/60,D.coachPolicy());await raf();}R.renderBufferDirect=rbd;
   const sum={n:0,t:0,inst:0,instT:0,sky:0,dist:{},distT:{}};for(const f of Object.values(fc)){sum.n+=f.n;sum.t+=f.t;sum.inst+=f.inst;sum.instT+=f.instT;sum.sky+=f.sky;for(const k in f.dist){sum.dist[k]=(sum.dist[k]||0)+f.dist[k];sum.distT[k]=(sum.distT[k]||0)+f.distT[k];}}
   return{lv:LV,s:S,every:RC.every,faces:Object.keys(fc).length,sum};},[LV,S]);
  console.log(JSON.stringify(r));}
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
