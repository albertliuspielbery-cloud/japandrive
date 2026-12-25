// [1.8.1-FLICK] iPhone 模擬器裡的量測流程（FLICK=1 python3 app/mkapp.py 才會放進 App；正式版沒有）。流程由 localStorage flick_i 記著，App 掛掉重開會接著做
//   ① 固定亂數、虛擬時鐘、每格手動往前 1/60 秒 → 畫到畫面上 → 請測試機截「真的螢幕」（/shot）　② 同一點連畫 20 格、每格等 GPU 做完，量毫秒（只能比相對快慢）
//   ③ 正常時間自動駕駛（教練開車），量每格間隔、QL 有沒有跳級，順便錄影（/rec）
(function(){
 const SRV='http://127.0.0.1:8765',VT=window.__VT,FL=window.__FL,E=s=>window.__ev(s),W=ms=>new Promise(r=>VT.st(r,ms)),raf=()=>new Promise(r=>VT.raf(r));
 const get=p=>fetch(SRV+p).then(r=>r.text()).catch(e=>'ERR '+e),L=(...a)=>get('/log?m='+encodeURIComponent('FLICK '+a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')));
 window.addEventListener('error',e=>L('PAGEERR',e.message,e.lineno||''));
 const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
 const J=__JOBS__,HQ={std:'off',hi:'on',ultra:'ultra'};
 const i=+(LS('flick_i')||0),job=J[i];
 // 設定（要在遊戲讀存檔之前）：這段放在 <head>，遊戲主程式之前
 window.__flickPre=()=>{if(!job)return;const S={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:HQ[job.q],car:'yaris',carColor:'red',lowpower:'off'};
  LS('snowdojo.consent','1');LS('snowdojo.lang','zh');LS('snowdojo.settings',JSON.stringify(S));for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])LS('snowdojo.'+k,'1');window.__IAP_TEST_UNLOCK=1;
  if(job.ref){const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(/webgl/.test(t))o=Object.assign({},o,{antialias:true});return g.call(this,t,o);};}};
 window.__flickPre();
 async function fixed(){const SC=window.__SC,ks=Object.keys(SC),N=job.n||12;
  const st=document.createElement('style');st.textContent='body *{visibility:hidden!important}#gl{visibility:visible!important}';document.head.appendChild(st);   // 只留 3D 畫面（HUD 的字會變，不要算進閃爍）
  for(const k of ks.filter(k=>job.sc.includes(k))){const t0=Date.now();if(await get('/left')==='0'){await L('TIMEUP',k);break;}
   try{const a=await FL.setup(SC[k],{idx:ks.indexOf(k),pr:job.ref?3:0});const name=k+'_'+job.q+(job.ref?'+ref':'');const meta=[a];
    for(let f=0;f<N;f++){await raf();FL.step();await raf();await raf();await W(30);const r=await get('/shot?d='+encodeURIComponent(name)+'&n=f'+String(f).padStart(3,'0'));if(r!=='ok')await L('SHOTERR',r.slice(0,80));meta.push(FL.info());}
    let ms=[];if(!job.ref){const gl=E('renderer').getContext(),px=new Uint8Array(4);for(let f=0;f<24;f++){const t=VT.pn();FL.step();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);ms.push(+(VT.pn()-t).toFixed(2));if(f%4===3)await raf();}ms=ms.slice(4).sort((x,y)=>x-y);}
    await get('/info?d='+encodeURIComponent(name)+'&j='+encodeURIComponent(JSON.stringify({k,cfg:job.q,info:a,ms,meta:meta.map(m=>[m.s,m.cam,m.calls,m.tris,m.pr,m.ql])})));
    await L('SCENE',name,{pr:a.pr,w:a.w,h:a.h,aa:a.aa,post:a.post,flick:a.flick,near:a.near,db:a.depthBits,mxs:a.maxSamples,sm:a.sm,calls:a.calls,tris:a.tris,ql:a.ql},'ms',ms.length?[ms[0],ms[ms.length>>1],ms[ms.length-1]]:'-',((Date.now()-t0)/1000).toFixed(1)+'s');
   }catch(e){await L('ERR',k,String(e&&e.message||e),String(e&&e.stack||'').slice(0,300));}VT.stop();}}
 // 正常時間開車：教練自動駕駛，遊戲自己的迴圈、自己的畫質調節器
 async function drive(){for(const k of job.sc){if(await get('/left')==='0'){await L('TIMEUP',k);break;}const S=window.__SC[k];try{await FL.setup(S,{idx:90+i,warm:20});VT.stop();const D=window.__dojo;E('readInput=function(){return coachPolicy();}');D.manual=false;const R=E('renderer');
    const name='drive_'+k+'_'+job.q;await W(1200);const iv=[],ev=[];let last=0,go=true,pr=R.getPixelRatio(),ql=E('QL').lvl;const f=t=>{if(!go)return;if(last)iv.push(t-last);last=t;const p=R.getPixelRatio(),q=E('QL').lvl;if(p!==pr||q!==ql){ev.push([Math.round(t),pr,p,ql,q]);pr=p;ql=q;}VT.raf(f);};VT.raf(f);
    if(job.rec){await get('/rec?on=1&n='+encodeURIComponent(name));await W(1000);}await W(job.sec*1000);if(job.rec)await get('/rec?on=0');go=false;
    const a=FL.info(),s=iv.slice().sort((x,y)=>x-y),H={};for(const x of iv){const b=Math.min(100,Math.round(x/2)*2);H[b]=(H[b]||0)+1;}
    await get('/info?d='+encodeURIComponent(name)+'&j='+encodeURIComponent(JSON.stringify({k,cfg:job.q,info:a,n:iv.length,p50:s[s.length>>1],p95:s[Math.floor(s.length*.95)],max:s[s.length-1],hist:H,ev,st:D.state()})));
    await L('DRIVE',name,{pr:a.pr,ql:a.ql,n:iv.length,p50:s[s.length>>1],p95:s[Math.floor(s.length*.95)],ev});D.manual=true;}catch(e){await L('ERR',k,String(e&&e.message||e));}}}
 async function cost(){for(const k of job.sc){if(await get('/left')==='0'){await L('TIMEUP',k);break;}try{const a=await FL.setup(window.__SC[k],{idx:Object.keys(window.__SC).indexOf(k),pr:3,warm:24});const r=FL.cost(16);await L('COST',k,job.q,{w:a.w,h:a.h,calls:a.calls,tris:a.tris,flick:a.flick&&a.flick.cl},r);}catch(e){await L('ERR',k,String(e&&e.message||e));}VT.stop();}}
 addEventListener('load',async()=>{for(let n=0;n<400&&!(window.__dojo&&window.__ev&&window.__bootOK);n++)await W(100);await W(1500);
  const tries=+(LS('flick_try')||0)+1;LS('flick_try',tries);if(!job){await L('ALL DONE');await get('/done');return;}
  await L('JOB',i,job,'ua',navigator.userAgent.slice(0,90),'renderer',(()=>{try{const gl=E('renderer').getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER);}catch(e){return'?';}})(),'try',tries);
  if(tries<=2)try{await(job.t==='drive'?drive():job.t==='cost'?cost():fixed());}catch(e){await L('ERR job',String(e&&e.message||e));}
  LS('flick_i',i+1);LS('flick_try',0);await L('JOBEND',i);location.reload();});
})();
