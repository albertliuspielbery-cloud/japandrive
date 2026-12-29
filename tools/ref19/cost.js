// [1.9-REF] 著色時間、繪製次數：同一頁同一格，開關輪流量（避免機器忙閒不同），本機軟體繪圖只能比比例。
// 用法：flock … node tools/ref19/cost.js <hi|ultra> <地點,…>　APP_HTML＝要量的打包（1.8.1 沒有開關，只量一種）；PR=.75
const {open,VT}=require('../flick/cap');const {SHOTS}=require('./shots');const q=process.argv[2]||'hi',ks=(process.argv[3]||'chase,r640').split(',');
(async()=>{const set={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[q],car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(set))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{for(const k of ks){const r=await pg.evaluate(async([S,PR,VAR,PN])=>{const E=window.__ev,FL=window.__FL,V=window.__VT,T=E('THREE');try{E('FLK').aa=false;}catch(e){}if(S.pre)E(S.pre);await FL.setup(S,{idx:0,warm:30,pr:PR});if(S.mid){E(S.mid);for(let i=0;i<5;i++)FL.step();}const D=window.__dojo,c=E('car');
   if(S.cam){const v=new T.Vector3(),t=new T.Vector3();D.camHook=cam=>{const C=S.cam;v.set(C[0],C[1],C[2]);c.localToWorld(v);t.set(C[3],C[4],C[5]);c.localToWorld(t);cam.position.copy(v);cam.lookAt(t);cam.fov=C[6]||40;};E('updateCamera')(0,false);}
   const R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4),sc=E('scene'),cm=E('camera');const one=()=>{const a=V.pn();R.render(sc,cm);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return V.pn()-a;};
   const has=!!D.ref19,M=has&&S.only?[['都關',{car:0,road:0}],['都開',{car:1,road:1}]]:has?[['都關',{car:0,road:0}],['車身',{car:1,road:0}],['路面',{car:0,road:1}],['都開',{car:1,road:1}]]:[['1.8.1',null]],B=[],N=[];if(VAR&&has)M.splice(0,M.length,...VAR.split(';').map(v=>{const i=v.indexOf('=');return[v.slice(0,i),v.slice(i+1)];}));M.forEach(()=>B.push([]));
   for(let p=0;p<PN;p++)for(let i=0;i<M.length;i++){if(typeof M[i][1]==='string')E(M[i][1]);else if(M[i][1])D.ref19.set(M[i][1]);for(let j=0;j<4;j++)one();for(let j=0;j<8;j++)B[i].push(one());
     if(p===PN-1){R.info.autoReset=false;let ca=0,tr=0;for(let j=0;j<12;j++){R.info.reset();one();ca+=R.info.render.calls;tr+=R.info.render.triangles;}R.info.autoReset=true;N[i]=[ca/12,tr/12];}}
   V.stop();D.camHook=null;return M.map((m,i)=>{const a=B[i].sort((x,y)=>x-y);return[m[0],+a[4].toFixed(1),+a[a.length>>1].toFixed(1),+N[i][0].toFixed(1),Math.round(N[i][1])];});},[SHOTS[k],+(process.env.PR||.75),process.env.VAR||'',+(process.env.PN||6)]);
   for(const x of r)console.log(k.padEnd(7),q.padEnd(6),x[0].padEnd(6),'快的',x[1],'ms　中間',x[2],'ms　繪製',x[3],'三角形',x[4]);}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
