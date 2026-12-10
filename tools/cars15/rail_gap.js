// [1.5-CARS] 鐵道橋預覽：「日本交通規則練習」哪裡的路堤不會穿過房子（房子＝gameTownBuild 的 houses，f24 依它蓋）
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'camper',drive:'4wd',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='rules');D.startLevel(i);
  const F=E('F24'),fac=(F.townHidden||[])[0];if(!fac)return{err:'no fac'};const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();const loc=E('locate'),pos=E('posAt');const hs=[];
  for(let k=0;k<fac.count;k++){fac.getMatrixAt(k,M);M.decompose(P,Q,S);const lc=loc(P.x,P.z,0);if(lc.s<1080||lc.s>1300)continue;hs.push([+lc.s.toFixed(1),+lc.d.toFixed(1),+S.z.toFixed(1),+S.x.toFixed(1)]);}
  // 其他東西（樹、電線桿、招牌、合併的小物件）：world 裡每個 mesh／instance 的位置，只列 s 1150～1270、|d| 4～60 的
  const other=[];const V=new THREE.Vector3();E('world').traverse(o=>{if(!o.isMesh)return;if(o.isInstancedMesh){for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);V.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);const lc=loc(V.x,V.z,1200);if(lc.s>1150&&lc.s<1270&&Math.abs(lc.d)>4&&Math.abs(lc.d)<60)other.push('I:'+(o.geometry.type||'').slice(0,6)+':'+Math.round(lc.s)+'/'+Math.round(lc.d));}}});
  return{hs,other:other.slice(0,80)};});console.log(JSON.stringify(r));console.log('errs',JSON.stringify(errs.slice(0,3)));}finally{await br.close();}})();
