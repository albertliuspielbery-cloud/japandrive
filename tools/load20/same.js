// 每一關：新流程（按的，先出簡介再蓋）跟原本流程（程式叫的，當場蓋完）最後的簡介頁、路線、場景、牆的碰撞表要一模一樣。PART=0of2
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(195,422,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:process.env.SEASON||'other',tires:'summer',quality:'high',hq:process.env.HQ||'off',car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.lang','${process.env.LG||'zh'}');localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');window.__IAP_TEST_UNLOCK=1;`});
 await pg.waitForTimeout(2500);await pg.evaluate(()=>{const b=document.createElement('button');document.body.appendChild(b);window.__press=fn=>{b.onclick=fn;b.click();b.onclick=null;};
  window.__snap=()=>{const E=__ev,c=document.getElementById('brief').cloneNode(true);c.querySelectorAll('.ld-row').forEach(e=>e.remove());c.querySelectorAll('.g20-bar').forEach(e=>{});let n=0,t=0,vis=0;E('world').traverse(o=>{n++;if(o.geometry&&o.geometry.attributes.position)t+=o.geometry.attributes.position.count;});
   const P=E('pts');let h=0;for(let i=0;i<P.length;i+=7)h=(h*31+Math.round(P[i].x*1000)+Math.round(P[i].y*1000)*7+Math.round(P[i].z*1000)*13)|0;
   return{html:c.innerHTML.replace(/ class=""/g,'').replace(/u26-(hot|kbd)/g,''),cls:c.className.replace(/\s*ld-on/,''),n,t,h,len:P.length,L:E('L.key'),tod:E('TOD.key')+'/'+E('TOD.builtKey'),wx:E('VISW.sel')+'/'+E('VIS3.builtW'),tires:E('settings.tires'),st:__dojo.state(),lvl:E('levelIdx'),go:E("gameTxt(document.getElementById('brGo'))"),last:localStorage.getItem('snowdojo.last'),
    sim:+E('sim.d').toFixed(1)};};});
 const all=await pg.evaluate(()=>__dojo.LEVELS.map(l=>l.key)),[a,b]=(process.env.PART||'0of1').split('of').map(Number),keys=process.env.LV?process.env.LV.split(','):all.filter((k,i)=>i%b===a);let bad=0;
 for(const k of keys){const r=await pg.evaluate(async([k,NOISE])=>{const D=__dojo,E=__ev,i=D.LEVELS.findIndex(l=>l.key===k),w=t=>new Promise(r=>setTimeout(r,t)),lv=D.LEVELS[i];if(lv.kyt17)return{skip:1};
   E('openMenu')();await w(60);E('openBrief')(i);const c0=Date.now();while(document.getElementById('brGo').classList.contains('gm-prep')&&Date.now()-c0<6000)await w(60);await w(150);const A=__snap();
   let N=null;if(NOISE){E('openMenu')();await w(60);E('openBrief')(i);await w(300);N=__snap();}
   E('openMenu')();await w(60);window.__ev("disposeWorld()");__press(()=>E('openBrief')(i));const mid={go:!!document.getElementById('ldGo').getClientRects().length,html:document.getElementById('brName').textContent};const J=!!D.load20.job;const t0=Date.now();while(D.load20.job&&Date.now()-t0<30000)await w(30);await w(150);const B=__snap();
   const df=[];for(const q in A)if(q!=='html'&&JSON.stringify(A[q])!==JSON.stringify(B[q])&&!(lv.endless&&/^(n|t|h)$/.test(q)))df.push([q,A[q],B[q]]);if(A.html!==B.html){let j=0;while(A.html[j]===B.html[j])j++;df.push(['html',A.html.slice(Math.max(0,j-60),j+90),B.html.slice(Math.max(0,j-60),j+90)]);}
   let wall='-';if(D.load20.wall&&E('m18WallOK()')){const a=JSON.stringify(E('M18W.pre.S'));D.load20.wall=null;E('startRun')();const p=E('M18W.pre');if(p){wall=JSON.stringify(p.S)===a;}else{E('m18WallPre')();wall=JSON.stringify(E('M18W.pre.S'))===a;}}
   return{J,mid,df,wall,last:D.load20.last,noise:N&&[N.n,N.t]};},[k,!!process.env.NOISE]);
  const ok=r.skip||!r.df.length&&r.wall!==false&&(!r.J||r.mid.go);if(!ok)bad++;console.log(ok?'ok':'NG',k,JSON.stringify(r).slice(0,700));}
 console.log('NG',bad,'errs',errs.slice(0,4));await br.close();})();
