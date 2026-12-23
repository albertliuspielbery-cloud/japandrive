// [1.8-TAIL] 無限路後方來車（G24T）會不會撞上停下來的玩家：同一套做法跑很多顆種子，算發生率、記下每次碰撞當時的數字（離線跑物理，不畫畫面）
// 用法（App 打包，先 python3 app/mkapp.py）：SEEDS=1-40 SCEN=T,P SEA=winter,other node tools/tail18/survey.js；SECS＝最多跑幾秒；APP_HTML 指改前打包＝改前；JSON=<檔> 存全部紀錄
//   SCEN：T＝照 t36 endless-tailTraffic（教練開，後車出現 8 秒後踩死停住到 120 秒）；P＝玩家隨意（後車出現 1～40 秒後煞車，力道 0.25～1，停 10～40 秒再開，或慢慢開 8～15 km/h，共 180 秒）
//   VIS=0：車流車的模型不跟著移動（t36 原本的跑法）
// 同一顆種子每次結果一樣：路線、Math.random、玩家動作、後車車款都由種子決定
const {open}=require('../hq/lib');const fs=require('fs');
const [A,B]=(process.env.SEEDS||'1-10').split('-').map(Number),SCEN=(process.env.SCEN||'T,P').split(','),SEA=(process.env.SEA||'winter,other').split(','),VIS=process.env.VIS!=='0',SECS=+(process.env.SECS||840);
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
const RUN=`if(!window.__biW){window.__biW=1;const _b=bodyImpulse;bodyImpulse=function(B){const h=_b.apply(this,arguments);if(h){const t=G24T.car;if(t&&t.active){const p=posAt(t.s,t.d);if(Math.hypot(B.x-p.x,B.z-p.z)<1)window.__bi=h;}}return h;};}window.__tail=function(o){const R=rng((o.seed*7919+(o.scen==='P'?77:0)+(o.sea==='winter'?0:3331))|0),mr=Math.random;const out={seed:o.seed,scen:o.scen,sea:o.sea,hits:[],stops:0,t:0};
 try{Math.random=R;g19SeasonSet(o.sea);{const t=G24T.car;if(t){const k=TR.cars.indexOf(t);if(k>=0)TR.cars.splice(k,1);scene.remove(t.obj);G24T.car=null;}}
 const D=window.__dojo;D.manual=true;const i=LEVELS.findIndex(l=>l.key==='endless');endlessSeedNext=(R()*0x7fffffff)|0;D.openBrief(i);D.startLevel(i);cd=0;for(let q=0;q<400&&state!=='run';q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
 out.route=L.route&&L.route.seed;out.tire=settings.tires;const R2=rng((o.seed*104729+5)|0),st=L._st;let last=null,acc0=0,plan=null,brkT=null,brkG=null,mind=99;const T=o.scen==='T'?120:180;
 const surfs=(a,b)=>{const m={};for(let s=Math.max(0,a|0);s<=b;s+=2){const k=L.surf(s);m[k]=(m[k]||0)+2;}return m;};let cur=null,seen=null,preV=0,prePV=0;
 for(let n=0;n<T*60&&state==='run';n++){const t=n/60,tc=G24T.car,on=tc&&tc.active,f=coachPolicy();
  if(o.scen==='T'){if(on&&seen==null)seen=t;if(on&&t>seen+8){f.thr=0;f.brk=1;}}
  else{if(on&&!plan)plan={a:t+1+R2()*39,brk:.25+R2()*.75,hold:10+R2()*30,slow:R2()<.3?(8+R2()*7)/3.6:0};
   if(plan&&t>=plan.a){if(plan.slow&&sim.u<plan.slow){f.brk=0;f.thr=.12;}else{f.thr=0;f.brk=plan.brk;}if(t>plan.a+plan.hold)plan=null;}}
  const braking=f.brk>=.25&&f.thr===0;if(braking&&brkT==null&&on){const P=g22PlayerP();brkT=t;brkG={gap:+((P.s-P.hl)-(tc.s+tc.half)).toFixed(1),vt:+(tc.v*3.6).toFixed(1),vp:+(sim.u*3.6).toFixed(1),mu:g22Mu(tc.s)};out.stops++;}if(!braking&&f.thr>0){brkT=null;brkG=null;}
  preV=on?tc.v:0;prePV=sim.u;const s0=st.acc;window.__bi=null;
  D.runFrame(1/60,f);if(o.vis)trafficVisual(1/60);
  const tb=G24T.car;if(tb&&tb.active&&st===L._st){const P=g22PlayerP(),gap=(P.s-P.hl)-(tb.s+tb.half),pB=posAt(tb.s,tb.d),hb=obbHit(playerOBB(),carOBB(tb.obj,pB.x,pB.z,pB.h)),dep=hb?hb.depth:0,W=window.__bi;
   if(W||dep>.02){if(!cur){cur={t:+t.toFixed(2),dir:gap>-1.5?'rear':'side',vt:+(preV*3.6).toFixed(1),vp:+(prePV*3.6).toFixed(1),vn:0,gap:+gap.toFixed(2),muT:g22Mu(tb.s),muP:g22Mu(P.s),s:+tb.s.toFixed(0),between:brkG?surfs(tb.s-Math.max(0,brkG.gap),tb.s+4):null,brk:brkG,since:brkT==null?null:+(t-brkT).toFixed(1),grade:+(L.grade?L.grade(tb.s):0).toFixed(3),type:tb.type,wreck:st.wreck>0,deep:0,dur:0,otk:tb.g24otk?tb.g24otk.ph:null,d:[+P.d.toFixed(2),+tb.d.toFixed(2)]};out.hits.push(cur);}
     cur.last=t;cur.dur=+(t-cur.t).toFixed(2);cur.deep=Math.max(cur.deep,+dep.toFixed(2));if(W)cur.vn=Math.max(cur.vn,+(W.vn*3.6).toFixed(1));}
   else if(cur&&t-cur.last>1)cur=null;}else cur=null;
  if(st.acc>s0){(out.acc=out.acc||[]).push([+t.toFixed(1),st.accWhy[st.accWhy.length-1],+((sim.hitVn||0)*3.6).toFixed(1)]);if(cur)cur.acc=1;}
  out.t=+t.toFixed(0);}
 out.bump=CRX.bumpN;}finally{Math.random=mr;}return out;};`;
(async()=>{const P=await open(320,480,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});const pg=P.pg;await pg.waitForFunction(()=>window.__bootOK,null,{timeout:300000});await pg.evaluate(R=>window.__ev(R),RUN);
 const t0=Date.now(),rows=[];let done=0;for(let s=A;s<=B&&Date.now()-t0<SECS*1000;s++)for(const sea of SEA)for(const scen of SCEN){const r=await pg.evaluate(o=>window.__tail(o),{seed:s,scen,sea,vis:VIS});rows.push(r);done++;for(const h of r.hits)console.log('HIT '+JSON.stringify(Object.assign({seed:s,sea,scen},h)));if(r.acc)for(const a of r.acc)console.log('ACC '+s+' '+sea+' '+scen+' '+JSON.stringify(a));}
 const key=r=>r.sea+'/'+r.scen,g={};for(const r of rows){const k=key(r),q=g[k]||(g[k]={runs:0,runsHit:0,rear:0,side:0,acc:0,stops:0,deep:0,vnMax:0});q.runs++;q.stops+=r.stops;q.runsHit+=r.hits.length?1:0;q.acc+=(r.acc||[]).filter(a=>/後車/.test(a[1])).length;for(const h of r.hits){q[h.dir]++;q.vnMax=Math.max(q.vnMax,h.vn);q.deep=Math.max(q.deep,h.deep);}}
 if(process.env.JSON)fs.writeFileSync(process.env.JSON,JSON.stringify(rows));for(const k in g)console.log('TAIL '+k+' '+JSON.stringify(g[k]));console.log('errs',JSON.stringify(P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)).slice(0,5)));console.log('SUMMARY survey seeds '+A+'-'+(rows.length?rows[rows.length-1].seed:A)+' runs '+done+' '+Math.round((Date.now()-t0)/1000)+'s');await P.br.close();})().catch(e=>{console.log('FAIL survey',e.stack);process.exit(1);});
