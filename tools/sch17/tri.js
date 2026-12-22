// [1.7-SCH] 三角形分項：每次實際送去畫的東西（攔 renderer.renderBufferDirect）按「誰」和「哪一層（畫面／影子／鏡子）」加總。
// 用法：flock … node tools/sch17/tri.js [off,on] [level] [s,s,…]（TOP=前幾名、OUT=json 檔）；人車照教練開到那裡時的樣子（真的狀態，不是瞬移）
const {open}=require('../hq/lib');const fs=require('fs');
const HQS=(process.argv[2]||'off,on').split(','),KEY=process.argv[3]||'school17',SS=(process.argv[4]||'40,110,180,262,372,480,562,612,700,760,800,880,990').split(',').map(Number),TOP=+(process.env.TOP||14);
(async()=>{const all={};for(const hq of HQS){const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq,car:'yaris',tod:'day',weather:'clear'});
 const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');}`});
 try{await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async([hq,KEY,SS])=>{const D=window.__dojo,E=window.__ev,T=window.THREE;const raf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   if(E('settings').hq!==hq)E('hqSetLevel')(hq);D.manual=true;if(D.sch17)D.sch17.seed(12345);const i=D.LEVELS.findIndex(l=>l.key===KEY);D.openBrief(i);D.startLevel(i);
   const MAT=E('MAT'),mn=new Map();for(const k in MAT)if(MAT[k]&&MAT[k].isMaterial)mn.set(MAT[k],k);const R=E('renderer'),scene=E('scene'),cam=E('camera');
   const S=E("typeof SCH!=='undefined'?SCH:null"),car=E('car');
   const who=o=>{const ch=[];let p=o,tag='';while(p&&p!==scene){const u=p.userData||{};if(p===car)tag='玩家車';if(S&&S.obj){if(p===S.obj.grp)tag='sch 道具';for(const k in S.obj.cars)if(p===S.obj.cars[k])tag='sch 車 '+k;}
      const ks=Object.keys(u).filter(k=>k!=='shared'&&typeof u[k]!=='function').slice(0,4).join('+');if(p.name||ks)ch.push((p.name||'')+(ks?'{'+ks+'}':''));p=p.parent;}
     const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,gu=Object.keys(g.userData||{}).slice(0,4).join('+');
     return (tag?tag+' ':'')+(o.isInstancedMesh?'IM ':'')+(o.isSkinnedMesh?'SK ':'')+'mat='+(mn.get(m)||m.name||m.type)+(m.map?'*':'')+' geo='+(g.name||g.type)+(gu?'{'+gu+'}':'')+' '+ch.slice(0,2).join('<');};
   let rec=null;const _r=R.renderBufferDirect;R.renderBufferDirect=function(cm,sc,g,m,o,grp){if(rec){const ix=g.index,n=ix?ix.count:g.attributes.position.count,dr=g.drawRange;let c=Math.min(n,dr.count===Infinity?n:dr.count);if(grp)c=Math.min(c,grp.count);let k=o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?(g.instanceCount===Infinity?g._maxInstanceCount||1:g.instanceCount):1;
      if(o.isMesh){const pass=sc===null||m.isMeshDepthMaterial?'影':(cm===cam?'畫':'鏡');const key=who(o);const q=rec[key]||(rec[key]={畫:0,影:0,鏡:0,n:0,d:1e9,one:0});const t=c/3*k;q[pass]+=t;q.n++;q.one=Math.max(q.one,c/3|0);g.boundingSphere||g.computeBoundingSphere();const v=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);q.d=Math.min(q.d,Math.max(0,v.distanceTo(cam.position)-g.boundingSphere.radius));}}
     return _r.apply(this,arguments);};
   const out=[];for(const s of SS){let t=0;if(D.coachPolicy&&KEY==='school17'){while(D.state()==='run'&&D.sim.s<s&&t<400){if(D.sch17.frz()){D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}D.runFrame(1/60,D.coachPolicy());t+=1/60;}}else{D.teleport(s,0);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});}
    E('cam.init=false');await raf(10);let best=null;for(let n=0;n<5;n++){rec={};await raf(1);const a=rec;rec=null;let tot=0;for(const k in a)tot+=a[k].畫+a[k].影+a[k].鏡;if(!best||tot>best.tot)best={tot,a};}
    const ri=E('VIS.info')||{};out.push({s,at:+D.sim.s.toFixed(1),tri:ri.triangles,calls:ri.calls,tot:Math.round(best.tot),rows:Object.entries(best.a).map(([k,v])=>[k,Math.round(v.畫),Math.round(v.影),Math.round(v.鏡),v.n,Math.round(v.d),v.one]).sort((a,b)=>b[1]+b[2]+b[3]-a[1]-a[2]-a[3])});}
   return out;},[hq,KEY,SS]);
  all[hq]=r;for(const o of r){console.log(`\n[${KEY} ${hq}] s=${o.at} info=${o.tri} tri/${o.calls} calls；五幀最多 ${o.tot}`);for(const x of o.rows.slice(0,TOP))console.log('  '+String(x[1]).padStart(7)+' 影'+String(x[2]).padStart(6)+' 鏡'+String(x[3]).padStart(6)+' n'+String(x[4]).padStart(3)+' d'+String(x[5]).padStart(4)+' 單件'+String(x[6]).padStart(6)+'  '+x[0].slice(0,150));}
 }catch(e){console.log('ERR',e);}console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(all));})();
