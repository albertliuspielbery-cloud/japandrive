// [1.4.1-WARM] 診斷：開車中新編譯的程式，跟預熱過的哪個程式最像、差在哪些參數；編譯當下的呼叫堆疊。
//   用法：HQS=on LV=hwy flock /home/claude/wk/chromium.lock node tools/fix141/warmdiag.js（每個 HQ×LV 開新頁）
const {open}=require('../hitch/probe');
const HQS=(process.env.HQS||'on').split(','),LVS=(process.env.LV||'hwy').split(','),STEP=+process.env.STEP||40,FR=+process.env.FR||6;
(async()=>{for(const HQ of HQS)for(const LV of LVS){const {br,pg,errs}=await open();
 try{await pg.evaluate(([HQ,TOD])=>{const E=window.__ev;E('hqSetLevel')(HQ);const st=E('settings');st.tod=TOD;st.weather='clear';window.__dojo.manual=true;},[HQ,process.env.TOD||'day']);
  const r=await pg.evaluate(async([LV,STEP,FR])=>{const E=window.__ev,D=window.__dojo;const raf=()=>new Promise(r=>requestAnimationFrame(r));
   const i=D.LEVELS.findIndex(l=>l.key===LV);D.manual=false;E('openBrief')(i);const VIS2=E('VIS2');for(let k=0;k<300;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}
   const pre=new WeakSet();E('scene').traverse(o=>pre.add(o));const preM=new WeakSet();E('scene').traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>preM.add(m));});
   D.manual=true;D.startLevel(i);const R=E('renderer'),gl=R.getContext();const stacks=[];let cur=0;
   const f=gl.compileShader;gl.compileShader=function(){const st=(new Error().stack||'').split('\n').slice(2,14).map(s=>s.trim().replace(/\(file:.*?:(\d+):\d+\)/,'@$1').replace(/^at /,'')).join(' < ');stacks.push({s:cur,st});return f.apply(this,arguments);};
   const p0=R.info.programs.slice();const ap=E('autopilot'),Ltot=E('totalLen'),fin=Math.min(Ltot-20,(E('L').finishS||Ltot)-10);
   for(let s=20;s<fin;s+=STEP){cur=Math.round(s);D.teleport(s,40/3.6);for(let n=0;n<FR;n++){D.runFrame(1/30,ap(40));E('frame()');}}
   gl.compileShader=f;const newP=R.info.programs.filter(p=>!p0.includes(p));
   const out=newP.map(p=>{const k=String(p.cacheKey).split(',');let best=null,bd=1e9;for(const q of p0){const kk=String(q.cacheKey).split(',');if(kk.length!==k.length||kk[0]!==k[0])continue;let d=[];for(let j=0;j<k.length;j++)if(kk[j]!==k[j])d.push(j+':'+kk[j].slice(0,20)+'→'+k[j].slice(0,20));if(d.length<bd){bd=d.length;best=d;}}
    return{name:p.name,key0:k.slice(0,3).join(',').slice(0,80),len:k.length,diff:best};});
   const objs=[];E('scene').traverse(o=>{const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];for(const m of ms){const pp=R.properties.get(m),pr=pp.currentProgram||pp.program;if(!pr||!newP.includes(pr))continue;
     const path=[];let q=o;while(q&&path.length<5){path.push((q.name||q.type)+'{'+Object.keys(q.userData||{}).slice(0,5).join(',')+'}'+(q.visible?'':'(inv)'));q=q.parent;}
     objs.push({prog:newP.indexOf(pr),mt:m.type,inst:!!o.isInstancedMesh,ic:!!o.instanceColor,cnt:o.count,preObj:pre.has(o),preMat:preM.has(m),side:m.side,path:path.join('<')});}});
   return{newP:out,objs:objs.slice(0,12),stacks:stacks.filter((x,j)=>j%2===0).slice(0,12)};},[LV,STEP,FR]);
  console.log('==',HQ,LV);console.log(JSON.stringify(r,null,1).slice(0,9000));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}})();
