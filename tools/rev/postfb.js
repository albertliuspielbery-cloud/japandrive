// 審查：極高後處理 RT 建立失敗時的退路（MSAA → 一般 RT＋FXAA → 無深度 → 關掉後處理），畫面不黑
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',hq:'ultra'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});let fail=0;const ok=(c,...a)=>{console.log(c?'PASS':'FAIL',...a);if(!c)fail++;};
try{const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));D.manual=true;
 const i=D.LEVELS.findIndex(l=>l.key==='city');D.startLevel(i);for(let n=0;n<60;n++)D.runFrame(1/60,D.coachPolicy());for(let k=0;k<4;k++)await raf();
 const P=E('HQP'),gl=E('renderer').getContext(),o={};const px=()=>{const c=E('canvas')||document.querySelector('canvas');const g=gl;const a=new Uint8Array(4);E('renderer').render(E('scene'),E('camera'));g.readPixels(c.width>>1,c.height>>1,1,1,g.RGBA,g.UNSIGNED_BYTE,a);return a[0]+a[1]+a[2];};
 o.a={on:P.on,ms:P.ms,depth:P.depth,px:px()};
 const orig=gl.checkFramebufferStatus.bind(gl);let bad=1;gl.checkFramebufferStatus=t=>bad-->0?0:orig(t);P.w=0;for(let k=0;k<5;k++)await raf();
 o.b={on:P.on,ms:P.ms,fx:P.fx,depth:P.depth,dead:!!P.dead,px:px()};
 bad=1;P.w=0;for(let k=0;k<5;k++)await raf();o.c={on:P.on,depth:P.depth,dead:!!P.dead,px:px()};
 bad=1;P.w=0;for(let k=0;k<5;k++)await raf();o.d={on:P.on,dead:!!P.dead,px:px()};gl.checkFramebufferStatus=orig;
 E('hqSetLevel')('off');E('hqSetLevel')('ultra');o.e={on:P.on};return o;});
 console.log(JSON.stringify(r));
 ok(r.a.on&&r.a.ms>0&&r.a.px>0,'極高正常（MSAA）');ok(r.b.on&&r.b.ms===0&&r.b.fx&&r.b.px>0,'MSAA 失敗 → 一般 RT＋FXAA，畫面不黑');
 ok(r.c.on&&!r.c.depth&&r.c.px>0,'再失敗 → 不用深度貼圖');ok(!r.d.on&&r.d.dead&&r.d.px>0,'再失敗 → 關掉後處理，畫面照畫');ok(!r.e.on,'之後不再開後處理');
 ok(!errs.length,'no errs',JSON.stringify(errs.slice(0,3)));
}catch(e){ok(false,'exc',e.message);}finally{console.log(fail?'FAILED '+fail:'ALL PASS');await br.close();}})();
