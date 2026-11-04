// 第二輪功能檢查：車流輪子會轉、撞車凹陷時玻璃／燈跟著動、雨刷清掉水珠、積雪吹掉、即時反射有在更新。
// 用法：flock /home/claude/wk/chromium.lock node tools/hq/check2.js
const {open}=require('./lib');
(async()=>{const {br,pg,errs}=await open(430,932,1);const res={};try{
 Object.assign(res,await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,out={};const raf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
  const st=E('settings');st.hq='ultra';st.car='yaris';st.weather='clear';st.tod='day';D.manual=true;E('visSetView')(false);
  D.startLevel(D.LEVELS.findIndex(l=>l.key==='city'));(E('hqRefresh')(),E('hqCarApply')());for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());await raf(10);
  // 1) 車流輪子：材質是每台一份、shader 有 uAng，角度跟 dummy
  const o=E('newCar')(0xb3222b,false,'fit');const m=o.children.find(c=>c.isMesh&&c.material&&c.material.userData&&c.material.userData.hq2spin);
  out.spinMat=!!m;out.wzAttr=!!(m&&m.geometry.attributes.wz);o.userData.wheels[0].children[0].rotation.x=1.25;
  E('scene').add(o);o.position.copy(E('car').position);o.position.x+=3;await raf(3);const u=E('renderer').properties.get(m.material).uniforms;out.uAng=u&&u.uAng?+u.uAng.value.toFixed(2):null;E('scene').remove(o);
  // 2) 撞車凹陷：頭燈、玻璃、車身都變形
  const car=E('car'),dims=car.userData.dims,sim=E('sim');car.updateMatrixWorld(true);
  const V21D=E('V21D');E('v21dReset')();const cp=Math.cos(sim.psi),sp=Math.sin(sim.psi);const lx=.55,lz=dims.front-.1;   // 右前角（頭燈附近）
  const wx=sim.x+lx*cp+lz*sp,wz=sim.z-lx*sp+lz*cp;
  E('v21dNR')(()=>E('v21dDent')(wx,sim.y+.75,wz,5,'car'));
  const moved=k=>{const p=(V21D.parts||[]).filter(q=>q.kind===k);if(!p.length)return -1;let mx=0;for(const q of p){const a=q.o.geometry.attributes.position,b=q.g0.attributes.position;for(let i=0;i<a.count;i++)mx=Math.max(mx,Math.abs(a.getX(i)-b.getX(i))+Math.abs(a.getZ(i)-b.getZ(i)));}return +mx.toFixed(3);};
  out.dent={body:moved('body'),head:moved('head'),glass:moved('glass'),lamp:moved('lamp'),plate:moved('plate')};E('v21dReset')();
  // 3) 即時反射：玩家車漆 envMap 換成 CubeCamera
  const R=E('HQ2.R');out.cubeReady=R.ready;out.cubeFaces=R.n;const pm=Object.values(E('HQ2.paintP'))[0];out.playerEnvIsCube=!!(pm&&R.rt&&pm.envMap===R.rt.texture);
  // 4) 雨天車內：雨刷掃過的扇形年齡歸零，之後長回來
  st.hq='on';E('visSetView')(true);D.startLevel(D.LEVELS.findIndex(l=>l.key==='rain'));(E('hqRefresh')(),E('hqCarApply')());for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());await raf(3);
  const A=E('HQ2.wAge'),V=window.__vis;const ages=[];for(let t=0;t<16;t++){V.ckSim(.25,0);ages.push(+(A[16]).toFixed(2));}out.wipeAge=ages;out.dropMesh=!!(E('HQ2.drop')&&E('HQ2.drop').visible);
  out.v23DropsHidden=E('V23.drop')?!E('V23.drop.p.material.visible'):'none';
  // 5) 積雪吹掉：高速時 uBlow 增加
  E('visSetView')(false);st.weather='heavy';D.startLevel(D.LEVELS.findIndex(l=>l.key==='gifu'));(E('hqRefresh')(),E('hqCarApply')());E('stats').t=150;const b0=E('HQ2.uBlow.value');sim.speed=80/3.6;for(let n=0;n<300;n++)E('hqCarFrame')(1/60);out.blow=[b0,+E('HQ2.uBlow.value').toFixed(3)];
  // 6) 關掉：回到標準
  st.hq='off';(E('hqRefresh')(),E('hqCarApply')());out.offLevel=E('hqLevel()');
  return out;}));
}finally{res.errs=errs.slice(0,10);console.log(JSON.stringify(res,null,1));await br.close();}})();
