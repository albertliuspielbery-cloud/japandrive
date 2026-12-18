// [1.6-REST] 探針：某關某位置每個 draw call 是誰（群組／材質），用來找合併對象
const {open}=require('../hq/lib');
const LV=process.argv[2]||'park',S=+(process.argv[3]||220),HQV=process.argv[4]||'off';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:process.env.SEASON||'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__SEED=${JSON.stringify(process.env.SEED||'')};if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async([LV,S,EXTRA])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;
  if(window.__SEED)E('endlessSeedNext='+window.__SEED);const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S,30/3.6);
  const raf=()=>new Promise(r=>requestAnimationFrame(r));for(let n=0;n<40;n++){D.runFrame(1/60,D.coachPolicy());await raf();}
  const R=E('renderer'),cam=E('camera');const rbd=R.renderBufferDirect;const L=[];R.renderBufferDirect=function(cm,sc,g,m,o){if(cm===cam){let p=o,path=[];while(p&&path.length<5){path.push((p.name||p.type)+(p.userData&&Object.keys(p.userData).length?'{'+Object.keys(p.userData).slice(0,3).join(',')+'}':''));p=p.parent;}L.push([o.type,m.type,m.color?m.color.getHexString():'',o.geometry&&o.geometry.type,path.join('<')]);}return rbd.apply(this,arguments);};
  R.info.autoReset=false;R.info.reset();await raf();R.renderBufferDirect=rbd;R.info.autoReset=true;const calls=R.info.render.calls;
  let ex=null;try{ex=EXTRA?E(EXTRA):null;}catch(e){ex=String(e);}
  return{calls,L,ex};},[LV,S,process.env.EXTRA||'']);
  console.log('calls',r.calls);const C={};for(const x of r.L){const k=x.join(' | ');C[k]=(C[k]||0)+1;}for(const[k,v]of Object.entries(C).sort((a,b)=>b[1]-a[1]))console.log(v,k);if(r.ex!=null)console.log('EXTRA',JSON.stringify(r.ex).slice(0,3000));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
