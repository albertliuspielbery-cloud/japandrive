// v9: 手機 HUD 版面（三種尺寸 × 練習場／課程／路線／重播）＋ 環顧（Q/E、拖曳、自動看彎內、回正）
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const CHECK=`((scn)=>{const W=innerWidth,H=innerHeight,vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;let p=e;while(p){if(p.hidden||getComputedStyle(p).display==='none'||getComputedStyle(p).visibility==='hidden')return false;p=p.parentElement;}return true;};
 const name=e=>e.id||e.textContent.trim().slice(0,8)||e.className;const R=e=>e.getBoundingClientRect();
 let sel=scn==='replay'?['#gmRep .gr-top','#gmRep .gr-bot']:['#hud .hud-btns > button','#m9left > *','#m9spd','#m9gear','#wheelpad','#pBrk','#pGas','#gmLim'];
 const els=[];for(const s of sel)for(const e of document.querySelectorAll(s))if(vis(e))els.push(e);
 const ix=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 const box=(l,t,r,b)=>({left:l,top:t,right:r,bottom:b});const corners=[box(0,0,32,32),box(W-32,0,W,32)],centre=box(0.2*W,0.25*H,0.8*W,0.85*H);
 const out={W,H,n:els.length,names:els.map(name),offscreen:[],corner:[],overlap:[],centre:[],small:[]};
 for(const e of els){const r=R(e);if(r.left<-0.5||r.top<-0.5||r.right>W+0.5||r.bottom>H+0.5)out.offscreen.push(name(e));for(const c of corners)if(ix(r,c)>0)out.corner.push(name(e));
  if(scn!=='replay'&&ix(r,centre)>0)out.centre.push(name(e));}
 for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){if(els[i].contains(els[j])||els[j].contains(els[i]))continue;if(ix(R(els[i]),R(els[j]))>0.5)out.overlap.push(name(els[i])+'×'+name(els[j]));}
 const btns=scn==='replay'?[...document.querySelectorAll('#gmRep button')]:[...document.querySelectorAll('#hud .hud-btns > button,#m9left button,#m9gear button,#wheelpad,#pBrk,#pGas')];
 for(const b of btns)if(vis(b)){const r=R(b);if(r.width<43.5||r.height<43.5)out.small.push(name(b)+' '+Math.round(r.width)+'×'+Math.round(r.height));}
 out.ok=!out.offscreen.length&&!out.corner.length&&!out.overlap.length&&!out.centre.length&&!out.small.length;return out;})`;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const RES={};
for(const[vw,vh]of[[844,390],[1000,460],[390,844]]){const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(vw+':'+e.message));await route(pm);
 await pm.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pm.waitForTimeout(2000);const tag=vw+'x'+vh;RES[tag]={};
 const scen={pad:"D.startLevel(D.LEVELS.findIndex(l=>l.key==='pad'));D.L()._st&&D.padKickReq();",course:"D.startLevel(4);",route:"D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));D.teleport(2600,30/3.6);D.settings.ghost='off';",
  routeGhost:"D.settings.ghost='on';D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));D.teleport(30,30/3.6);D.settings.ghost='off';",
  replay:"D.startLevel(1);const s=D.sim;let t=0;while(D.state()==='run'&&t<60){const st=D.LEVELS[1]._st;const a=D.posAt(s.s+10,1.5);let g=Math.atan2(a.x-s.x,a.z-s.z)-s.psi;while(g>Math.PI)g-=2*Math.PI;while(g<-Math.PI)g+=2*Math.PI;D.runFrame(1/60,(st.trig&&D.stats().t-st.trigT>1.6)?{thr:0,brk:1,steer:0,analog:false}:{thr:s.speed*3.6<50?0.4:0,brk:0,steer:Math.max(-1,Math.min(1,g*2.2)),analog:true,steerAnalog:true});t+=1/60;}D.gameRepOpen('result');"};
 for(const k in scen){await pm.evaluate(code=>{const D=window.__dojo;D.manual=true;new Function('D',code)(D);for(let i=0;i<30&&D.state()==='run';i++)D.runFrame(1/60,{thr:0.3,brk:0,steer:0,analog:true,steerAnalog:true});D.hud();},scen[k]);await pm.waitForTimeout(400);
  RES[tag][k]=await pm.evaluate(CHECK+'('+JSON.stringify(k)+')');}
 // pad panel opens as a popover and closes again; gear segment works
 RES[tag].padPopover=await pm.evaluate(()=>{const D=window.__dojo;D.startLevel(D.LEVELS.findIndex(l=>l.key==='pad'));D.hud();const bar=document.getElementById('padBar');const c0=getComputedStyle(bar).display;document.getElementById('m9pad').click();const c1=getComputedStyle(bar).display;
  bar.querySelector('.m9-padx').click();const c2=getComputedStyle(bar).display;return{collapsed:c0,opened:c1,closedAgain:c2};});
 RES[tag].gearSeg=await pm.evaluate(()=>{const D=window.__dojo;D.startLevel(4);D.sim.u=0;D.sim.speed=0;const g=b=>{document.querySelector('#m9gear [data-g="'+b+'"]').click();return D.sim.gear;};return['B','D','R','D'].map(x=>x+'→'+g(x)).join(' ');});
 RES[tag].coachShort=await pm.evaluate(()=>{const D=window.__dojo;D.coachSay('卡住了：試試倒車——排 R 慢慢退出來；不行就前後輕輕來回晃（V 切換 D／R、油門輕踩，雪地模式更好脫困），一直重踩只會越陷越深');const c=document.getElementById('coach'),r=c.getBoundingClientRect();
  return{text:c.textContent,lines:Math.round(r.height/parseFloat(getComputedStyle(c).lineHeight)*10)/10,top:Math.round(r.top),bottom:Math.round(r.bottom)};});
 await ctx.close();}
// ---------- look-around (desktop 1280×760 + touch swipe) ----------
const pg=await br.newPage({viewport:{width:1280,height:760}});pg.on('pageerror',e=>errs.push('d:'+e.message));await route(pg);await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2000);
RES.look=await pg.evaluate(()=>{const D=window.__dojo,V=window.__vis,deg=r=>+(r*180/Math.PI).toFixed(1),out={};D.manual=true;D.startLevel(4);D.teleport(60,30/3.6);
 const step=(n,f)=>{for(let i=0;i<n;i++){if(f)f();D.gameLookUpdate(1/60);}};const ret=()=>{let t=0;while(Math.abs(D.LOOK.yaw)>0.05*75*Math.PI/180&&t<5){D.gameLookUpdate(1/60);t+=1/60;}return +t.toFixed(2);};
 for(const ck of[false,true]){V.setView(ck);const o={};D.keys.q=true;step(60);o.Q=deg(D.LOOK.yaw);D.keys.q=false;o.returnSecQ=ret();D.keys.e=true;step(60);o.E=deg(D.LOOK.yaw);D.keys.e=false;o.returnSecE=ret();
  D.sim.steer=0.6;D.sim.r=0.25;D.sim.speed=8;step(90);o.autoLookTurnLeft=deg(D.LOOK.yaw);D.settings.lookAuto='off';step(90);o.autoOff=deg(D.LOOK.yaw);D.settings.lookAuto='on';D.sim.steer=0;D.sim.r=0;step(240);
  out[ck?'cockpit':'chase']=o;}
 // no look in replay / demo
 D.keys.q=true;D.state();V.setView(true);
 return out;});
// mouse drag on the canvas (cockpit)
{await pg.mouse.move(640,380);await pg.mouse.down();await pg.mouse.move(340,330,{steps:5});const a=await pg.evaluate(()=>{const D=window.__dojo;D.keys.q=false;for(let i=0;i<30;i++)D.gameLookUpdate(1/60);return{yaw:+(D.LOOK.yaw*180/Math.PI).toFixed(1),pitch:+(D.LOOK.pitch*180/Math.PI).toFixed(1)};});
 await pg.mouse.up();const b=await pg.evaluate(()=>{const D=window.__dojo;for(let i=0;i<60;i++)D.gameLookUpdate(1/60);return +(D.LOOK.yaw*180/Math.PI).toFixed(1);});RES.mouseDrag={dragLeft300px:a,after1s:b};}
RES.replayDemoUnaffected=await pg.evaluate(()=>{const D=window.__dojo;D.keys.q=true;D.startLevel(1);const s=D.sim;let t=0;while(D.state()==='run'&&t<60){const st=D.LEVELS[1]._st;D.runFrame(1/60,(st.trig&&D.stats().t-st.trigT>1.6)?{thr:0,brk:1,steer:0,analog:false}:{thr:s.speed*3.6<50?0.4:0,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;}
 D.gameRepOpen('result');for(let i=0;i<30;i++)D.gameLookUpdate(1/60);const rep=D.LOOK.yaw;D.gameRepClose();D.startDemo(false);for(let i=0;i<30;i++)D.gameLookUpdate(1/60);const dm=D.LOOK.yaw;D.keys.q=false;window.__vis.setView(false);return{yawInReplay:rep,yawInDemo:dm,demo:D.guide.demo};});
await pg.close();
// touch swipe in the middle of a phone screen (chase view)
{const ctx=await br.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const pm=await ctx.newPage();await route(pm);await pm.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pm.waitForTimeout(2000);
 RES.touchSwipe=await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;window.__vis.setView(false);D.startLevel(4);const cv=document.getElementById('gl');const ev=(t,x)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:9,pointerType:'touch',clientX:x,clientY:200,bubbles:true,isPrimary:true}));
  ev('pointerdown',420);ev('pointermove',520);ev('pointermove',620);for(let i=0;i<30;i++)D.gameLookUpdate(1/60);const a=+(D.LOOK.yaw*180/Math.PI).toFixed(1);ev('pointerup',620);let t=0;while(Math.abs(D.LOOK.yaw)>0.05*45*Math.PI/180&&t<5){D.gameLookUpdate(1/60);t+=1/60;}
  return{swipeRight200px:a,returnSec:+t.toFixed(2)};});await ctx.close();}
for(const k in RES)console.log(k.padEnd(20),JSON.stringify(RES[k]));console.log('errs',errs);await br.close();})();
