// [1.6.1-HKV] 各部分的 draw call／三角形（s=100 追尾、車內）：HKV 關、全開、少一項
const {open}=require('../hq/lib');const HQV=process.argv[2]||'off';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const R=E('renderer'),cam=E('camera');const raf=()=>new Promise(r=>requestAnimationFrame(r));const out=[];
  const cfgs=[['hkvOff',{},false],['all',{prof:1},true],['noFor',{noFor:1},true],['noVil',{noVil:1},true],['noGoods',{noGoods:1},true],['noWalk',{noWalk:1},true],['noPole',{noPole:1},true]];
  let lists={};
  for(const[nm,opt,on]of cfgs){E('HKV').on=on;E('HKV').opt=opt;E('L=null');const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   const row=[nm];for(const s of[60,100,150]){D.teleport(s,20/3.6);for(let n=0;n<8;n++){D.runFrame(1/60,D.coachPolicy());await raf();}row.push(s+':'+R.info.render.calls+'/'+Math.round(R.info.render.triangles/1000)+'k');}
   if(nm==='hkvOff'||nm==='all'){D.teleport(100,20/3.6);for(let n=0;n<8;n++){D.runFrame(1/60,D.coachPolicy());await raf();}const rbd=R.renderBufferDirect,L=[];R.renderBufferDirect=function(cm,sc,g,m,o){if(cm===cam){const u=[];for(let p=o;p&&u.length<3;p=p.parent){const k=Object.keys(p.userData||{}).slice(0,2).join('/');if(k)u.push(k);}L.push(o.type+'|'+m.type+'|'+(m.color?m.color.getHexString():'')+(m.map?'+map':'')+'|'+u.join('<'));}return rbd.apply(this,arguments);};await raf();R.renderBufferDirect=rbd;lists[nm]=L;}
   out.push(row.join(' '));}
  const cnt=a=>{const m={};for(const k of a)m[k]=(m[k]||0)+1;return m;};const A=cnt(lists.hkvOff),B=cnt(lists.all),diff=[];for(const k of new Set([...Object.keys(A),...Object.keys(B)]))if((A[k]||0)!==(B[k]||0))diff.push((B[k]||0)-(A[k]||0)+' '+k);
  return{out,diff,st:JSON.stringify(E('HKV.st')),prof:JSON.stringify(E('HKV.prof'))};});
  console.log(r.out.join('\n'));console.log('diff (all - hkvOff) @100:\n'+r.diff.join('\n'));console.log(r.st,r.prof);
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
