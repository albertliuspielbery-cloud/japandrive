// [1.8-TREE] 針葉樹有大有小。用法（先 python3 tools/tree18/inject.py && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/ttree18.js；ONLY=size,hit,tri,gone；HQS=off,on；KEYS=關卡,…
//   size：每一關關掉（改前）、打開、再打開各建一次：棵數和位置跟改前一樣；高度分布真的有變化（門檻在 LIM）；每一棵的樹冠都不比改前寬、不比改前更靠近車道；
//         高度在 2 m 以上、不超過這一關的上限；看得到主要景色的地方不比改前高；兩次載入一模一樣
const {open}=require('../hq/lib'),COL=require('../tree18/collect');const P=process.env,ONLY=(P.ONLY||'size').split(','),want=k=>ONLY.includes(k),HQS=(P.HQS||'off,on').split(',');
const res=[],ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,1100));};
const LIM={cv:.26,cvRow:.15,cvPine:.22,low:.07,high:.05,n:25};   // 一群（同一關、同一套種樹的 ≥25 棵；赤松、防風林另外算）：變異係數、矮樹（<最高的 0.45 倍）和高樹（>0.8 倍）的比例。同時檢查「改前」過不了這個門檻
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq,car:'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(300,500,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('off'))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.lpTip','1');`});
 try{await pg.evaluate(COL);await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;E('QL.sample=function(){}');
   window.__load=async(k,on)=>{const lv=D.LEVELS.find(l=>l.key===k);if(lv.endless&&!lv._rg){lv._rg=lv.regen;lv.regen=function(){return lv._rg.call(lv,4242);};}E('WD18.on='+on+';WD18.bk=[]');if(E('world'))E('disposeWorld()');
    let q=7919;const mr=Math.random;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647;};try{D.startLevel(D.LEVELS.indexOf(lv));}finally{Math.random=mr;}   // 有些關的路是亂數排的：每次用同一個種子
    for(let n=0;n<3;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};});
  const KEYS=P.KEYS?P.KEYS.split(','):await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  if(want('size'))for(const hq of HQS){const bad=[],sum=[];let trees=0,groups=0;for(const k of KEYS){const r=await pg.evaluate(async([k,hq,LIM])=>{const E=window.__ev,o={bad:[],n:0,g:0,sum:[]};E('hqSetLevel')(hq);await window.__load(k,false);const A=window.__trees();await window.__load(k,true);const B=window.__trees();await window.__load(k,true);const C=window.__trees();
      const id=t=>t.sys+'/'+t.sp+'/'+t.x.toFixed(2)+','+t.z.toFixed(2),mA=new Map(A.map(t=>[id(t),t])),bk=t=>t.sys==='烤進地形的杉林',cut=E('WD_LV')[k]||{},b=(s,x)=>{if(o.bad.length<8)o.bad.push(k+' '+s+(x?' '+JSON.stringify(x):''));};
      const B1=B.filter(t=>!bk(t));if(B1.length!==A.length)b('棵數',[A.length,B1.length]);if(B.length!==C.length||B.some((t,i)=>t.H!==C[i].H||t.R!==C[i].R||t.x!==C[i].x))b('兩次載入不一樣');
      const mx={};for(const t of A){const g=t.sys+(t.sp==='赤松'?'松':'');mx[g]=Math.max(mx[g]||0,t.H);}let miss=0,wide=0,view=0,lane=0,hi=0,lo=0;
      for(const t of B){const a=bk(t)?{H:t.H0,R:1.7}:mA.get(id(t));if(!a){miss++;continue;}if(t.R>a.R*1.002&&!(cut.mix&&Math.abs(t.d)-t.R>6.9))wide++;if(!E('L.pad')&&E('wdView')(E('wdNear')(t.x,t.z)[0],t.x,t.z)&&t.H>a.H*1.002)view++;if(Math.abs(t.d)-t.R<3.6&&Math.abs(t.d)-a.R>=3.6)lane++;if(t.H<2)lo++;if(!bk(t)&&t.H>Math.max(18.1,mx[t.sys]||0,cut.hx||0)*1.01)hi++;}
      if(miss)b('位置對不上',miss);if(wide)b('樹冠變寬',wide);if(view)b('擋景色的變高',view);if(lane)b('枝葉更靠車道',lane);if(lo)b('太矮',lo);if(hi)b('太高',hi);o.n=B.length;
      const G={},gk=t=>t.sys+(t.sp==='赤松'?'/赤松':''),F=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length,M=Math.max(...a);return[Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)/m,a.filter(h=>h<.45*M).length/a.length,a.filter(h=>h>.8*M).length/a.length];},no=(g,q)=>/赤松/.test(g)?q[0]<LIM.cvPine:g.startsWith('v19')?q[0]<LIM.cvRow:q[0]<LIM.cv||q[1]<LIM.low||q[2]<LIM.high;for(const t of B)(G[gk(t)]||(G[gk(t)]=[])).push(t.H);const G0={};for(const t of A)(G0[gk(t)]||(G0[gk(t)]=[])).push(t.H);
      for(const g in G0)if(G0[g].length>=LIM.n&&!no(g,F(G0[g])))b('門檻太鬆：改前也過 '+g,F(G0[g]));
      for(const g in G){const a=G[g];if(a.length<LIM.n)continue;o.g++;const q=F(a).map(x=>+x.toFixed(2));o.sum.push([k,g,a.length,...q]);if(no(g,F(a)))b('變化不夠 '+g,q);}
      if(E('WD18.err'))b('錯誤 '+E('WD18.err'));return o;},[k,hq,LIM]);trees+=r.n;groups+=r.g;bad.push(...r.bad);sum.push(...r.sum);}
   if(P.V)for(const s of sum)console.log('  ',s.join(' '));ok('size-'+hq,!bad.length&&(P.KEYS||trees>5000),bad.length?bad:{關:KEYS.length,棵:trees,群:groups,最小變異:Math.min(...sum.map(s=>s[3]))});}
 }catch(e){console.log('FAIL 例外',String(e).slice(0,600));res.push(['exc',false]);}finally{const e=errs.filter(x=>!/ERR_FAILED|net::/.test(x));ok('errors',!e.length,e.slice(0,4));await br.close();}
 const f=res.filter(r=>!r[1]).length;console.log(`SUMMARY ttree18 ${res.length-f}/${res.length} PASS`);process.exit(f?1:0);})();
