// 傾印每關道路資料（地名表製作用）：node tools/nav1/dump.js > tools/work/N1/levels.json
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const out=[];
  for(let i=0;i<D.LEVELS.length;i++){const lv0=D.LEVELS[i];if(lv0.quiz){out.push({i,key:lv0.key,quiz:1});continue;}
   try{D.startLevel(i);}catch(e){out.push({i,key:lv0.key,err:e.message});continue;}
   const L=E('L'),tl=E('totalLen'),GRU=E('GRU');
   const pick=(a,f)=>(a||[]).map(f);
   out.push({i,key:L.key,name:L.name,tag:L.tag,region:L.region,season:L.season,tl:Math.round(tl),fin:L.finishS,parkS:L.parkS,slot:L.slot&&L.slot.s,endless:!!L.endless,pad:!!L.pad,town:!!L.town,g19:!!L.g19,v19:!!L.v19,MERGE:L.MERGE,
    hw:L.hw,etc:pick(L.etc,e=>e.s),signs:pick(L.signs,o=>[Math.round(o.s),o.plate||o.k||o.t||'',o.side]),boards:pick(L.boards,o=>JSON.stringify(o).slice(0,160)),
    zones:pick(L.zones,z=>[z.s,z.name]),rules:pick(L.rules,r=>[r.s,r.k,r.name||r.txt||'']),spots:pick(GRU.spots,s=>[Math.round(s.s),s.k]),limit:GRU.limit,
    turns:E('g23Turns()').map(t=>[Math.round(t.s),t.dir,t.kind,t.txt]),crossings:L.crossings,urban:L.urban,landFn:typeof L.land});}
  return out;});
  console.log(JSON.stringify(r,null,1));}finally{console.error('errs',errs.slice(0,5));await br.close();}})();
