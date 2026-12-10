// [1.4.1-SIGNPOLE] 札幌（高畫質）開車中編譯的鹿程式：完整 cacheKey 與鹿當時的狀態（任務 B 診斷用）
const {open}=require('../hitch/probe');
(async()=>{const {br,pg,errs}=await open();
 try{const r=await pg.evaluate(async([HQ])=>{const E=window.__ev,D=window.__dojo;const raf=()=>new Promise(r=>requestAnimationFrame(r));E('hqSetLevel')(HQ);const st=E('settings');st.tod='day';st.weather='clear';
  const i=D.LEVELS.findIndex(l=>l.key===(window.__LV||'sapporo'));E('openBrief')(i);const VIS2=E('VIS2');for(let k=0;k<300;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}
  D.manual=true;D.startLevel(i);const R=E('renderer');const p0=new Set(R.info.programs.map(p=>p.id));const ap=E('autopilot');const out=[];
  const DE=()=>E('typeof DEER!=="undefined"?DEER:null');
  for(let s=20;s<(E('L').finishS||3000)-10;s+=40){D.teleport(s,40/3.6);for(let n=0;n<6;n++){D.runFrame(1/30,ap(40));E('frame()');}
   const np=R.info.programs.filter(p=>!p0.has(p.id));if(np.length){const d=DE(),m=d&&d.children[0];
    out.push({s,keys:np.map(p=>p.cacheKey),same:R.info.programs.filter(p=>!np.includes(p)&&np.some(q=>q.cacheKey.split(',').slice(-1)[0].slice(0,40)===p.cacheKey.split(',').slice(-1)[0].slice(0,40)&&q.name===p.name)).map(p=>p.cacheKey),deer:d&&{vis:d.visible,hq:d.userData.n4hq,cast:m.castShadow,recv:m.receiveShadow,kids:d.children.map(c=>c.type+':'+(c.material&&c.material.type)),depth:!!m.customDepthMaterial,inScene:!!d.parent,fog:!!E('scene').fog}});
    for(const p of np)p0.add(p.id);}}
  return out;},[process.env.HQ||'on']);
  require('fs').writeFileSync(process.env.OUT||'/dev/stdout',JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
