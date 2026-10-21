const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [W,H] of [[390,844],[375,667],[844,390]]){
const ctx=await br.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pm=await ctx.newPage();const errs=[];pm.on('pageerror',e=>errs.push(e.message));
await pm.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pm.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pm.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'));await pm.waitForTimeout(2500);
await pm.evaluate(()=>{const D=window.__dojo;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));});await pm.waitForTimeout(2500);
const st=()=>pm.evaluate(()=>({snow:window.__dojo.sim.snow,view:document.getElementById('bView').getAttribute('aria-pressed')}));
const ctr=id=>pm.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,l:Math.round(r.left),r:Math.round(r.right)};},id);
const cdp=await ctx.newCDPSession(pm);const out={};
for(const id of['tSnow','bView']){const c=await ctr(id);await pm.touchscreen.tap(c.x,c.y);await pm.waitForTimeout(500);out[id+'_single']=await st();}
// multi-touch: finger on wheel, second finger taps
const w=await ctr('wheelpad');
for(const id of['tSnow','bView']){const c=await ctr(id);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:w.x,y:w.y,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:w.x,y:w.y,id:1},{x:c.x,y:c.y,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{x:w.x,y:w.y,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pm.waitForTimeout(500);out[id+'_multi']=await st();}
const bar=await pm.evaluate(()=>[...document.querySelectorAll('#hud .m9-bar > button')].filter(b=>b.offsetWidth).map(b=>{const r=b.getBoundingClientRect();return b.id+':'+Math.round(r.left)+'-'+Math.round(r.right)+'/'+Math.round(r.top)}));
console.log(W+'x'+H,JSON.stringify(out),bar.join(' '),errs);await pm.screenshot({path:'tap_'+W+'.png'});await ctx.close();}
await br.close();})();
