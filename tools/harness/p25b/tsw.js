// English leftover sweep: home tabs, every brief, quiz levels (answer all + result), warm-up HUD/pause, post-warm-up brief
const L=require('./lib');const VW=+(process.env.VW||375),VH=+(process.env.VH||667);
(async()=>{await L.launch();
 const[ctx,pg]=await L.open('s',{vw:VW,vh:VH,locale:'en-US',init:[L.seed({'snowdojo.settings':JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:VW>VH?'landscape':'portrait',season:'winter',tires:'stud'})}),L.FAKE({})]});
 const found={};
 const scan=async where=>{const r=await pg.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.nodeValue.trim();if(!t||!/[一-鿿！-～　-〿]/.test(t))continue;const e=n.parentElement;if(!e||e.closest('script,style,[hidden],svg,[data-noi18n]'))continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;const q=e.getBoundingClientRect();if(!q.width||!q.height)continue;let p=e,vis=true;while(p){if(getComputedStyle(p).display==='none'){vis=false;break;}p=p.parentElement;}if(vis)o.push(t.slice(0,120));}return o;});for(const t of r)(found[t]=found[t]||new Set()).add(where);};
 await scan('home');
 for(const tab of await pg.evaluate(()=>[...document.querySelectorAll('#gmTabs .gm-tab')].map((b,i)=>i))){await pg.evaluate(i=>document.querySelectorAll('#gmTabs .gm-tab')[i].click(),tab);await pg.waitForTimeout(600);await scan('tab'+tab);}
 const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key+(l.quiz?':q':'')));
 for(const kk of keys){const[k,q]=kk.split(':');await L.ev(pg,`D.openMenu();await w(150);D.openBrief(idx('${k}'));await w(500);`);await scan('brief:'+k);
  if(q){await L.ev(pg,`if(!$('brief').hidden)$('brGo').click();await w(800);`);for(let i=0;i<40;i++){const st=await L.ev(pg,`const g=$('gmQuiz');if(!g||g.hidden)return 'x';const o=$('gqOpts').children;if(o.length&&!o[0].disabled){o[0].click();await w(250);}return 'q'`);if(st!=='q')break;await scan('quiz:'+k);const nx=await L.ev(pg,`const b=$('gqNext');if(b&&!b.hidden){b.click();await w(300);return 1}return 0`);if(!nx)break;}await pg.waitForTimeout(800);await scan('quizresult:'+k);}}
 await L.ev(pg,`D.openMenu();await w(200);D.startTutorial();D.manual=true;for(let i=0;i<200;i++)D.runFrame(1/60,D.readInput());D.updateHud();D.manual=false;await w(300);`);await scan('warmup');
 await L.ev(pg,`D.pause&&D.pause();await w(400);`);await scan('warmup-pause');
 await L.ev(pg,`if(D.resume)D.resume();await w(200);const t=D.tutState();if(t){t.i=2;D.sim.speed=0;D.sim.brk=1;D.tutTick();}await w(2800);`);await scan('after-warmup');
 for(const[t,s]of Object.entries(found))console.log(JSON.stringify(t),'@',[...s].slice(0,4).join(','),s.size>4?'+'+(s.size-4):'');
 await L.done();})();
