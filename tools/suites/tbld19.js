// [1.9-BLD] 街道房子：ONLY=map,shader,hit,off（預設全部，約 4 分鐘）
//   map 列在 BLD_REG 的關都有開、沒列的關完全不經過；每關沒有錯誤；雪地關不加地面柔影　shader 三個街景材質都編得過；離開後沒列的關用回 1.8.1 的著色器
//   hit 開、關 [1.9-BLD] 時碰撞盒一模一樣（房子位置、大小沒有變）；都關掉進兩次就不同＝重試一次，還是不同算沒過；每關至少要比到幾個盒子（少了＝等於沒比，算沒過）　off 每一項單獨關掉都能進關、沒有錯誤
const {open,VT}=require('../flick/cap');const ONLY=(process.env.ONLY||'map,shader,hit,off').split(','),has=k=>ONLY.includes(k);let P=0,F=0;const ok=(c,n,...a)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,...a.map(x=>typeof x==='string'?x:JSON.stringify(x)));};
const INIT=hq=>VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq,car:'yaris',carColor:'red'}))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`;
// 進一關、畫幾格，回報狀態；tod 不給＝那關自己的時段
const go=(pg,k,o)=>pg.evaluate(async([k,o])=>{const E=window.__ev,D=window.__dojo,L0=D.LEVELS.find(l=>l.key===k),win=!(L0.g19||(L0.v19&&E('v19Sea')(L0)));if(o&&o.seed){Math.random=E('rng')(o.seed);}if(o&&o.F){const f=E('BLD.F');for(const x in f)f[x]=1;Object.assign(f,o.F);}E('renderer').debug.checkShaderErrors=true;
  await window.__FL.setup({lv:k,s:(o&&o.s)||150,kmh:20,snow:win?1:0,tod:(o&&o.tod)||L0.tod||'day'},{warm:5,idx:0,pr:.3});const R=E('renderer'),gl=R.getContext(),bad=R.info.programs.filter(p=>!gl.getProgramParameter(p.program,gl.LINK_STATUS)).length,B=E('BLD');
  const h=[];const add=b=>{if(b&&b.x!=null)h.push([b.x,b.z,b.hl,b.hw,b.h,b.kind].map(v=>typeof v==='number'?v.toFixed(2):v||'').join('/'));};for(const q of['TN.boxes','ST.boxes','M18W.b'])try{(E(q)||[]).forEach(add);}catch(e){}try{const S=E('N5');for(const q in S)if(S[q]instanceof Map)for(const a of S[q].values())if(Array.isArray(a))a.forEach(add);}catch(e){}
  // 牆（護欄、路緣）先當作沒有，把離路 13 公尺內的大盒子（房子、圍牆）都登記進來比；桿子、路邊的小東西每次進關會換，不算：右轉關高畫質車開得到的只有 1 個，比了等於沒比
  if(o&&o.F)try{E('(()=>{const w=wallAt;wallAt=()=>false;try{n5StatBuild();return N5.stat.filter(b=>b.kind==="big");}finally{wallAt=w;n5StatBuild();}})()').forEach(add);}catch(e){h.push('例外 '+e.message);}
  const m=['S2.mat','R2.mat','TN.mat'].map(q=>{try{const x=E(q);return x&&x.userData.bld||0;}catch(e){return 0;}});window.__VT.stop();
  return{st:D.state(),on:!!B.on,reg:B.reg,snow:!!B.snow,err:B.err,n:Object.assign({},B.n),bad,hit:h.sort(),m};},[k,o||{}]);
(async()=>{for(const hq of(process.env.HQ||'off,on').split(',')){const {br,pg,errs}=await open(2,INIT(hq));try{const REG=await pg.evaluate(()=>window.__ev('BLD_REG')),KS=await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz&&!l.pad&&!l.endless).map(l=>l.key));
  if(has('map')){let no=[],bad=[],e=0,pr=0,ft=[];const list=KS.filter(k=>REG[k]||['mtnsnow','niseko','ferry17','down'].includes(k));for(const k of list){const r=await go(pg,k);if(r.on!==!!REG[k]||r.st!=='run')no.push([k,r.on,r.st]);e=Math.max(e,r.err);pr=Math.max(pr,r.bad);if(r.snow&&r.n.foot)ft.push(k);}
   ok(!no.length,hq+' map 該開的開、沒列的不開（'+list.length+' 關）',no);ok(!e,hq+' map 沒有錯誤',e);ok(!pr,hq+' map 著色器都編得過',pr);ok(!ft.length,hq+' map 雪地關不加地面柔影',ft);}
  if(has('shader')){const a=await go(pg,'right18'),b=await go(pg,'niseko'),c=await go(pg,'right18');ok(a.m.some(Boolean),hq+' shader 右轉關有套',a.m);ok(!b.m.some(Boolean),hq+' shader 沒列的關（二世谷）還原',b.m);ok(JSON.stringify(a.m)===JSON.stringify(c.m)&&!c.bad,hq+' shader 再回來又套上',c.m);}
  if(has('hit'))for(const k of['right18','rules','okinawa','aso']){   // 市區不比：路口房子的擺法每次進關都會換（開、關都一樣會），比了會時過時不過
   const all=v=>Object.fromEntries(['tex','block','tone','side','ao','foot','fx'].map(x=>[x,v])),re=async v=>{await go(pg,'down',{F:all(v),seed:4242});return go(pg,k,{F:all(v),seed:4242});}   /* 每次進去用同一顆種子：隨機擺的東西才會一樣 */,same=(x,y)=>x.hit.length===y.hit.length&&x.hit.every((q,i)=>q===y.hit[i]);
    let b=await re(0),b2=await re(0);if(!same(b,b2)){console.log('重試',hq+' hit '+k+'：都關掉進兩次不一樣',b.hit.length,b2.hit.length);b=await re(0);b2=await re(0);}if(!same(b,b2)){ok(false,hq+' hit '+k+' 都關掉進兩次還是不一樣（沒辦法比）',b.hit.length,b2.hit.length);continue;}const a=await re(1),MIN={right18:3,rules:3,okinawa:5,aso:5}[k];ok(b.hit.length>=MIN,hq+' hit '+k+' 比到的盒子夠多（≥'+MIN+'）',b.hit.length);
    const D=(x,y)=>{const m=new Map();for(const q of y.hit)m.set(q,(m.get(q)||0)+1);return x.hit.filter(q=>{const c=m.get(q)||0;if(c){m.set(q,c-1);return false;}return true;}).slice(0,6);};
    ok(a.on&&!b.on&&same(a,b),hq+' hit '+k+' 開關前後碰撞盒一樣',a.hit.length+' 個',b.hit.length+' 個',same(a,b)?'':{開才有:D(a,b),關才有:D(b,a)});}
  if(has('off'))for(const x of['tex','block','tone','side','ao','foot','fx']){const r=await go(pg,'right18',{F:{[x]:0}});await go(pg,'down',{F:{}});ok(r.on&&!r.err&&!r.bad&&r.st==='run',hq+' off 單獨關掉 '+x,r.n);}
  ok(!errs.length,hq+' 頁面沒有錯誤',errs.slice(0,3));}catch(e){ok(false,hq+' 例外',e.message);}finally{await br.close();}}
 console.log('SUMMARY tbld19',P+'/'+(P+F),F?'有失敗':'全過');process.exit(F?1:0);})();
