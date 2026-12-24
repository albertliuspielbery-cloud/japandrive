// [1.8-TREE] 盤點：每一關、每一套樹的針葉樹高度分布。用法：flock /home/claude/wk/chromium.lock node tools/tree18/census.js [off|on] [關卡,…]（環境變數 WD=0 關掉大小變化＝改前）
const {open}=require('../hq/lib'),COL=require('./collect');const HQV=process.argv[2]||'off',KEYS=process.argv[3]?process.argv[3].split(','):null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(300,500,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{await pg.evaluate(COL);await pg.evaluate(([q,t])=>{const E=window.__ev;E('hqSetLevel')(q);E('QL.sample=function(){}');window.__dojo.manual=true;E('typeof WD18!=="undefined"?WD18.on='+(t!=='0')+':0');},[HQV,process.env.WD||'1']);
  const keys=KEYS||await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  for(const k of keys){const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev,i=D.LEVELS.findIndex(l=>l.key===k);try{E('typeof WD18!=="undefined"?WD18.bk=[]:0');D.startLevel(i);for(let n=0;n<3;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const T=window.__trees(),G={};for(const t of T){const g=G[t.sys+'/'+t.sp]||(G[t.sys+'/'+t.sp]=[]);g.push(t);}const o=[];const q=(a,f)=>a[Math.min(a.length-1,Math.floor(a.length*f))];
    for(const g in G){const a=G[g].map(t=>t.H).sort((x,y)=>x-y),m=a.reduce((x,y)=>x+y,0)/a.length,sd=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length),near=G[g].filter(t=>Math.abs(t.d)<30).length;o.push([g,a.length,near,...[0,.1,.5,.9,1].map(f=>+q(a,f).toFixed(1)),+(sd/m).toFixed(2),+(a.filter(h=>h<4.5).length/a.length).toFixed(2),+Math.max(...G[g].map(t=>t.R)).toFixed(1)]);}
    return{len:Math.round(E('totalLen')),o};}catch(e){return{err:String(e).slice(0,200)};}},k);
   console.log(k,r.err||'',r.len||'');for(const x of r.o||[])console.log('   ',x[0].padEnd(16),'棵',x[1],'30m內',x[2],'｜低',x[3],'p10',x[4],'中',x[5],'p90',x[6],'高',x[7],'｜變異',x[8],'矮樹',x[9],'冠',x[10]);}
 }catch(e){console.log('EXC',String(e).slice(0,600));}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
