// visual check: home tab hint, warm-up coach, rules run HUD (coach vs speed sign, pedal labels), post-warmup brief header
const L=require('./lib');const P=process.env.PFX||'v';
const VIEWS=(process.env.VIEWS||'375x667:en-US,667x375:en-US,402x874:en-US,874x402:en-US,375x667:zh-TW,667x375:zh-TW,402x874:zh-TW,874x402:zh-TW').split(',').map(x=>{const[a,l]=x.split(':');const[w,h]=a.split('x').map(Number);return[w,h,l];});
const rect=(pg,s)=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const q=e.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom].map(Math.round);},s);
const ov=(a,b)=>a&&b&&a[0]<b[2]-1&&b[0]<a[2]-1&&a[1]<b[3]-1&&b[1]<a[3]-1;
(async()=>{await L.launch();
for(const[VW,VH,LOC]of VIEWS){const T=P+'_'+LOC.slice(0,2)+'_'+VW+'x'+VH;
 const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:VW>VH?'landscape':'portrait',season:'winter',tires:'stud'});
 const[ctx,pg]=await L.open(T,{vw:VW,vh:VH,locale:LOC,init:[L.seed({'snowdojo.settings':SET}),L.FAKE({})]});
 await pg.waitForTimeout(1500);
 const hr=await rect(pg,'.gm-tabhint'),tb=await rect(pg,'#gmTabs');const ht=await pg.evaluate(()=>{const h=document.querySelector('.gm-tabhint');return h&&h.textContent;});
 console.log(T,'tabhint',JSON.stringify({hr,tb,ht,off:hr&&(hr[0]<0||hr[2]>VW),overTabs:ov(hr,tb)}));await L.shot(pg,T+'_home');
 // warm-up
 const wc=await L.ev(pg,`D.startTutorial();D.manual=true;const log=[];let shot=0;for(let t=0;t<70;t++){for(let i=0;i<6;i++)D.runFrame(1/60,D.readInput());D.updateHud();await w(100);const c=$('coach');if(t%5===4)log.push((t+1)/10+'s:'+D.state()+':'+(c.hidden?'H':c.classList.contains('v23-out')?'OUT':'on')+':'+c.textContent.slice(0,90));if(t===25)window.__shotnow=1;}D.manual=false;return log`);
 const wc2=null;await L.shot(pg,T+'_tut');
 console.log(T,'tut coach',JSON.stringify(wc),'after4s',JSON.stringify(wc2));
 // finish tut -> brief header
 const hd=await L.ev(pg,`const tt=D.tutState();tt.i=2;D.sim.speed=0;D.sim.brk=1;D.tutTick();await w(2800);
   const u=document.querySelector('#brief .u22-ttl');return{state:D.state(),ttl:u&&u.textContent,tag:$('brTag').textContent,name:$('brName').textContent,last:localStorage.getItem('snowdojo.last')}`);
 console.log(T,'after warmup',JSON.stringify(hd));await L.shot(pg,T+'_brief');
 // rules run
 await L.ev(pg,`D.openMenu();await w(200);D.openBrief(idx('rules'));await w(500);$('brGo').click();await w(1000);D.manual=true;for(let i=0;i<60*25;i++)D.runFrame(1/60,D.coachPolicy());D.manual=false;await w(1200);`);
 const cr=await rect(pg,'#coach'),lr=await rect(pg,'#gmLim');const ct=await pg.evaluate(()=>{const c=document.getElementById('coach');return{t:c.textContent,of:c.scrollHeight>c.clientHeight+2}});
 const ped=await pg.evaluate(()=>{const els=[...document.querySelectorAll('#hud *')].filter(e=>e.offsetParent&&e.children.length===0&&e.textContent.trim()&&e.id!=='coach').map(e=>{const q=e.getBoundingClientRect();return{t:e.textContent.trim().slice(0,16),r:[q.left,q.top,q.right,q.bottom]};});const hits=[];for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i].r,b=els[j].r;if(a[0]<b[2]-2&&b[0]<a[2]-2&&a[1]<b[3]-2&&b[1]<a[3]-2)hits.push(els[i].t+' X '+els[j].t);}return hits;});
 console.log(T,'run',JSON.stringify({cr,lr,coachOverLim:ov(cr,lr),ct,ped}));await L.shot(pg,T+'_run');
 await ctx.close();}
await L.done();})();
