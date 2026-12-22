// fit check: every coach string (dynamic + static) rendered in the real coach box; report >2 lines or clipped
const L=require('./lib');const fs=require('fs');
const VIEWS=(process.env.VIEWS||'375x667,667x375,402x874,874x402').split(',');
(async()=>{await L.launch();
 const all=JSON.parse(fs.readFileSync(__dirname+'/en_all.json')).map(x=>x.k);
 for(const v of VIEWS){const[VW,VH]=v.split('x').map(Number);
  const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:VW>VH?'landscape':'portrait',season:'winter',tires:'stud',fontScale:process.env.FS||'std'});
  const[ctx,pg]=await L.open('m'+v,{vw:VW,vh:VH,locale:'en-US',init:[L.seed({'snowdojo.settings':SET}),L.FAKE({owned:true})]});
  await L.ev(pg,`D.openBrief(idx('rules'));await w(500);$('brGo').click();await w(1000);D.manual=true;for(let i=0;i<60*25;i++)D.runFrame(1/60,D.coachPolicy());D.manual=false;await w(1200);`);
  const r=await pg.evaluate(all=>{const c=document.getElementById('coach');const out=[];let ell=0,maxL=0;for(const k of all){const t=window.__i18nClip(window.__i18nC(k),120);c.hidden=false;c.classList.remove('v23-out');c.textContent=t;const q=c.getBoundingClientRect();const of=c.scrollHeight>c.clientHeight+2;if(/…$/.test(t))ell++;if(of||q.right>innerWidth)out.push([t.length,of?'2+lines':'',q.right>innerWidth?'offR':'',t]);}const q=c.getBoundingClientRect();return{n:all.length,ell,bad:out,box:[q.left,q.top,q.right,q.bottom].map(Math.round)};},all);
  console.log(v,'n',r.n,'clipped(…)',r.ell,'bad',r.bad.length,JSON.stringify(r.box));for(const b of r.bad)console.log('   ',JSON.stringify(b));
  await ctx.close();}
 await L.done();})();
