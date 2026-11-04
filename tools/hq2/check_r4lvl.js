// 1.1：R4 路燈／車燈數跟畫質等級（含自動降級）連動；即時反射更新頻率
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(430,932,1);let fail=0;const ok=(c,...a)=>{console.log(c?'PASS':'FAIL',...a);if(!c)fail++;};try{
 const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r)),o={};
  const st=E('settings');st.weather='clear';D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='city');D.LEVELS[i].tod='night';
  E('HQL').rec={v:2,lvl:2,ceil:2,why:'test',ms:3,t:1};E('HQL').auto=2;E('hqSetLevel')('auto');D.startLevel(i);for(let n=0;n<60;n++)D.runFrame(1/60,D.coachPolicy());await raf();await raf();
  const g=()=>[E('hqLevel()'),E('HQN.gmat.defines.NLQ'),E('HQN.gmat.defines.NC'),E('hq2ReflEvery()')];o.a=g();
  // 省電 30 Hz 連續 10 秒 → 這次開啟期間降一級
  E('HQL').drop=1;E('hqRefresh')();await raf();await raf();o.b=g();
  E('hqSetLevel')('off');await raf();await raf();o.c=[E('hqLevel()'),E('HQN.on'),E('VISG.mesh&&VISG.mesh.material===visGroundMat')];
  return o;});
 console.log(JSON.stringify(r));
 ok(r.a[0]===2&&r.a[1]===24&&r.a[2]===8,'自動＝極高：路燈 24、車燈 8（玩家＋7）');
 ok(r.a[3]===2,'極高手機（觸控）：反射每 2 幀 1 面');
 ok(r.b[0]===1&&r.b[1]===16&&r.b[2]===5,'自動降一級＝高畫質：路燈 16、車燈 5（玩家＋4）');
 ok(r.c[0]===0&&r.c[1]===false&&r.c[2]===true,'標準：地面光層換回原材質');
 ok(!errs.length,'無 console error',JSON.stringify(errs.slice(0,3)));
}finally{console.log(fail?'FAILED '+fail:'ALL PASS');await br.close();}})();
