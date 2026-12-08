// [1.4-LOOK] 列出各關 NPC（id、種類、s、d、ph）
const {open}=require('../hq/lib');const LVS=(process.argv[2]||'kyoto').split(',');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car:'yaris'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const LV of LVS){const r=await pg.evaluate(LV=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());const lv=D.LEVELS[i];
   const st=lv._st||{};const sp=(E('GRU.spots')||[]).map(s=>s.k+'@'+Math.round(s.s));return{npc:(st.npc||[]).map(n=>[n.id,n.kind,Math.round(n.s),n.d,n.ph,n.hide?1:0].join(':')).join(' '),spots:sp.join(' ')};},LV);
   console.log(LV,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
