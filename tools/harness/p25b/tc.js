// collect coach hints across all levels: raw zh text passed to coach() + displayed text + overflow
const L=require('./lib');const fs=require('fs');
const LOC=process.env.LOC||'en-US',VW=+(process.env.VW||375),VH=+(process.env.VH||667),KEYS=process.env.KEYS||'',SEC=+(process.env.SEC||200),OUT=process.env.OUT||'coach';
(async()=>{await L.launch();
 const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:VW>VH?'landscape':'portrait',season:'winter',tires:'stud'});
 const[ctx,pg]=await L.open('c',{vw:VW,vh:VH,locale:LOC,init:[L.seed({'snowdojo.settings':SET}),L.FAKE({owned:true})]});

 const keys=KEYS?KEYS.split(','):await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz).map(l=>l.key));
 for(const k of ['tut',...keys]){
  const r=await L.ev(pg,`try{if('${k}'==='tut'){D.startTutorial();await w(300);}else{D.openMenu();await w(200);D.openBrief(idx('${k}'));await w(300);$('brGo').click();await w(900);}}catch(e){return{err:String(e)}}
   D.manual=true;let n=0;while(D.state()==='run'&&n<60*${SEC}){if('${k}'==='tut'){D.sim.speed=7;}const g=D.L()._st&&D.L()._st.g;if(g&&g.fuel&&g.fuel.open)D.g19FuelPick(0);D.runFrame(1/60,D.coachPolicy());if(n%20===0)await w(0);n++;}D.manual=false;await w(300);return{n,st:D.state()}`);
  console.log(k,JSON.stringify(r));}
 const raw=await pg.evaluate(()=>window.__RAW);
 fs.writeFileSync(require('../../lib/env').WORK+'/'+OUT+'_'+LOC+'_'+VW+'x'+VH+'.json',JSON.stringify(raw,null,1));
 const v=Object.entries(raw);console.log('total',v.length,'ellipsis',v.filter(([k,x])=>/…$/.test(x.d)).length,'overflow',v.filter(([k,x])=>x.of).length);
 await L.done();})();
