// [1.2-N4] 盤點：各關卡實際出現的動態／路邊模型（鹿、行人、車輛）
// 用法：flock /home/claude/wk/chromium.lock node tools/n4/probe.js [keys]
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car:'yaris',jp23:'on'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));const ONLY=process.argv[2]?process.argv[2].split(','):keys;
 for(const k of ONLY){const r=await pg.evaluate(async(k)=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);
  const seen={};const add=(c,n)=>{seen[c]=Math.max(seen[c]||0,n||1);};
  const scan=()=>{try{
   const L=E('L');if(L.obstacle)add('obstacle:'+L.obstacle.kind);
   const DEER=E('typeof DEER!=="undefined"?DEER:null');if(DEER&&DEER.visible)add('DEER(makeDeer)');
   const V=E('V23C');for(const t in V.types){const T=V.types[t];const n=T.near.count+T.far.count;if(n)add('v23:'+t,n);}
   const VIS3=E('VIS3');for(const id in VIS3.objs){const o=VIS3.objs[id];if(o&&o.visible)add('VIS3:'+id.replace(/\d+$/,'#'));}
   const GN=E('GN');GN.cars.forEach((o,j)=>{if(o.visible)add('GN.car'+j);});if(GN.bike&&GN.bike.visible)add('GN.bike');if(GN.train&&GN.train.visible)add('GN.train');
   const G19=E('G19');G19.npc.forEach((o,j)=>{if(o.visible)add('G19.npc'+j);});G19.ped.forEach((o,j)=>{if(o.visible)add('G19.ped');});
   const GT=E('GT');for(const kk in GT.objs)if(GT.objs[kk].visible)add('GT:'+kk);
   const TR=E('TR');let tn=0;for(const t of TR.cars)if(t.active&&t.obj.visible){tn++;add('TR:'+t.type);}
   const P=E('G23').pool;if(P)for(const kk of['amb','fire','onc','park'])if(P[kk]&&P[kk].visible)add('g23:'+kk);
   const S=E('V22S');if(S.people.length)add('v22 crowd',S.people.length);if(S.bikes.length)add('v22 bikes',S.bikes.length);
   const ev=E('G23').ev||[];for(const e of ev)add('ev23:'+e.k+(e.type?':'+e.type:''));
   if(L.deer)add('lv.deer');if(L.trucks)L.trucks.forEach(t=>add('lv.truck:'+t.kind));
   if(L.route&&L.route.deerS&&L.route.deerS.length)add('route.deerS',L.route.deerS.length);
  }catch(e){add('ERR '+e.message);}};
  const tl=E('totalLen');let lastS=-1;
  for(let q=0;q<9;q++){for(let n=0;n<40;n++){D.runFrame(1/30,D.coachPolicy());if(n%10==0)scan();}if(E('state')!=='run')break;const s=E('sim.s');if(Math.abs(s-lastS)<3&&q>3){}lastS=s;try{D.teleport(Math.min(tl-30,s+Math.max(60,tl/9)),E('sim.d')||0);}catch(e){}}
  return seen;},k);console.log(k.padEnd(10),JSON.stringify(r));}
}catch(e){console.log('EXC',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
