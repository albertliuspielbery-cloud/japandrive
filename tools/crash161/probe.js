// [1.6.1-CRASH] 開發用：追撞停著的車、撞護欄、撞雪牆、撞鹿，印出 C161 狀態
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:process.env.HQ||'on',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const C=D.C161;
  const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),tv=E('trafficVisual'),TRo=E('TR'),hold=[];D.manual=true;
  const start=k=>{hold.length=0;D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
  const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){for(const h of hold){h.v=0;h.vBase=0;}D.runFrame(1/60,inp);if(TRo.on)tv(1/60);t+=1/60;if(stop&&stop())break;}return +t.toFixed(2);};
  const snap=()=>({log:C?C.log.slice(-3):null,z:C?C.z.map(v=>+v.toFixed(3)):null,lvl:C&&C.lvl,shape:C&&C.cnt.shape,pts:C&&C.cnt.pts,maxPts:C&&C.cnt.maxPts,state:D.state(),why:D.L()._st&&D.L()._st.pend&&D.L()._st.pend.reason,bump:E('CRX').bumpN});
  for(const kmh of[12,20,32]){start('free');const T=D.TR.cars[1];T.s=318;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;hold.push(T);place(300,1.5,0,kmh/3.6);
   run(3,{thr:.15,brk:0,steer:0},()=>C&&C.cnt.hit>0&&false);o['car'+kmh]=snap();}
  // 護欄
  start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
  place(sB+8,2.5,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
  start('bridge');place(sB+8,3.0,sg*0.32,45/3.6);run(2,{thr:.2,brk:0,steer:0});o.rail=snap();
  // 雪牆（free）
  start('free');let sS=null,dS=null;for(let s=100;s<600&&sS==null;s+=5)for(const d of[4,5,6,7,8]){if(D.wallAt(s,d)&&E('WA').kind==='snow'){sS=s;dS=d;break;}}
  o.snowAt=[sS,dS];if(sS!=null){place(sS-10,1.5,0.35,30/3.6);run(2.5,{thr:.2,brk:0,steer:0});o.snow=snap();}
  // 鹿
  start('abs');let t=0;run(25,{thr:.5,brk:0,steer:0},()=>D.L()._st&&D.L()._st.pend);run(.6,{thr:0,brk:0,steer:0});o.deer=snap();o.deer.fall=C&&C.fall.length;o.deer.tamed=C&&C.tamed;o.deer.ban=C&&C.banOn;
  o.ms=C&&C.cnt;o.tm=C&&C.tm;o.warm=C&&[C.warmKey,C.warmMs];
  return o;});for(const k in r)console.log(k,JSON.stringify(r[k]));}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
