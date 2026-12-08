// [1.4-LOOK] 列出所有關卡（key、名稱、群組、季節、天氣、時段、長度、特殊旗標）
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(()=>window.__dojo.LEVELS.map((l,i)=>({i,key:l.key,name:l.name,g:l.group,season:l.season,tod:l.tod,w:l.weather,vis:l.visLv,len:Math.round(l.len||0),rules:(l.rules||[]).map(x=>x.k+'@'+x.s).join(' '),f:Object.keys(l).filter(k=>/train|rail|bike|cyc|bus|truck|rick|deer|ped|urban|city|snow|bridge|tunnel|tun|etc|sa\b|pa\b|lot/i.test(k)).join(',')})));
  for(const x of r)console.log(JSON.stringify(x));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
