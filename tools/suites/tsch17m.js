// [1.7] 通學路併進整合版後的補測（17-a 列為沒有單獨驗證的項目＋主控要的）。用 App 打包：flock /home/claude/wk/chromium.lock node tools/suites/tsch17m.js
// ONLY=cull,mirror2,mem,kytmir,kytland,pause,pose（預設全部）；HQS=off,on；SHOT=<資料夾> 存圖
//  cull   ：遠處挑著畫：開車（追車、車內）、教練示範、回放（追車／俯視／側面／車內）同一個鏡頭畫兩次——挑著畫、全部都畫——畫面要一樣（只能差遠處幾個小點）
//  mirror2：標準畫質第二面カーブミラー：開到第二個轉角前鏡面有畫（不是空白）、用自己的貼圖；高畫質是即時反射
//  mem    ：進出通學路 5 次（中間開市區）：貼圖、幾何數不會一直增加
//  kytmir ：高畫質 KYT 有鏡子的題目：每 4 幀才畫一次鏡子
//  kytland：KYT 橫拿（844×390、667×375）：頂欄、底欄、按鈕都在畫面裡、不互相蓋、每個危險都點得到
//  pause  ：看標誌小題停格時按暫停→繼續：題目還在、答得了、答完接著開；車的狀態不變；回選單後題目收掉
//  pose   ：別的關卡（市區、市區大雪、箱根、京都、沖繩機場、札幌機場、渡輪）的行人：著色器的動作量都是 0（iA.w 是整數），近距離各截一張
const {open}=require('../hq/lib');const fs=require('fs');
const ONLY=(process.env.ONLY||'cull,mirror2,mem,kytmir,kytland,pause,pose').split(','),want=k=>ONLY.includes(k),HQS=(process.env.HQS||'off,on').split(','),SHOT=process.env.SHOT;
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,1500));};const errs=[];
const INIT=(hq,o)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(Object.assign({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq,car:'yaris',region:'tw',tod:'day',weather:'clear'},o||{})))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.kyt17live','off');}`;
const LIB=`window.__m=(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k),w=t=>new Promise(r=>setTimeout(r,t));
 const draw=()=>{E('updateCarVisual(1/60,performance.now())');E('updateCamera(1/60,false)');E('renderer').render(E('scene'),E('camera'));};
 const px=()=>{E('renderer').render(E('scene'),E('camera'));E('renderer').setRenderTarget(null);const g=E('renderer').getContext(),W=g.drawingBufferWidth,H=g.drawingBufferHeight,a=new Uint8Array(W*H*4);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,a);return{W,H,a};};
 const url=p=>{const c=document.createElement('canvas');c.width=p.W;c.height=p.H;const x=c.getContext('2d'),I=x.createImageData(p.W,p.H);for(let y=0;y<p.H;y++)I.data.set(p.a.subarray((p.H-1-y)*p.W*4,(p.H-y)*p.W*4),y*p.W*4);x.putImageData(I,0,0);return c.toDataURL('image/jpeg',.85);};
 // 16×16 px 一格：兩張差多少（平均差 > 14 的格子數、最大的一格）
 const cmp=(p,q)=>{const n=16;let k=0,mx=0;for(let by=0;by+n<=p.H;by+=n)for(let bx=0;bx+n<=p.W;bx+=n){let s=0;for(let y=by;y<by+n;y+=2)for(let x=bx;x<bx+n;x+=2){const i=(y*p.W+x)*4;s+=Math.abs(p.a[i]-q.a[i])+Math.abs(p.a[i+1]-q.a[i+1])+Math.abs(p.a[i+2]-q.a[i+2]);}s/=n*n/4*3;if(s>14)k++;mx=Math.max(mx,s);}return[k,+mx.toFixed(1)];};
 const full=f=>{const S=D.sch17.SCH,C=S.cull;if(!C)return null;S.noCull=true;S.cull=null;for(const c of C.list){const ix=c.g.index;ix.array.set(c.src);ix.updateRange.offset=0;ix.updateRange.count=c.src.length;ix.needsUpdate=true;c.g.setDrawRange(0,c.src.length);}try{return f();}finally{S.noCull=false;S.cull=C;C.at=null;C.mat=null;}};
 // 同一個鏡頭：挑著畫、全畫、再挑著畫（量雜訊）
 const ab=()=>{for(let i=0;i<4;i++)draw();const a=px(),st=D.sch17.SCH.stat,sel=st.cullSel,f=full(px),b=px(),c=px(),n1=cmp(a,b),n2=cmp(b,c);return{d:f?cmp(b,f):null,noise:[Math.max(n1[0],n2[0]),Math.max(n1[1],n2[1])],sel,tri:st.cullTri,a:b,f};};
 return{D,E,idx,w,draw,px,url,cmp,ab};})();0;`;
const start=async(hq,o,vp)=>{const P=await open((vp||[390,844])[0],(vp||[390,844])[1],1,{init:INIT(hq,o)});await P.pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.sch17&&window.__bootOK,null,{timeout:300000});await P.pg.waitForTimeout(800);await P.pg.evaluate(LIB+';0');return P;};
const fin=async P=>{errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::|favicon/.test(e)));await P.br.close();};
const save=(n,u)=>{if(SHOT&&u)fs.writeFileSync(SHOT+'/'+n+'.jpg',Buffer.from(u.split(',')[1],'base64'));};
(async()=>{
 if(want('cull'))for(const[hq,vp]of[...HQS.map(h=>[h,[390,844]]),['off',[844,390]]]){const P=await start(hq,vp[0]>vp[1]?{holdPref:'landscape'}:{},vp),pg=P.pg;
  const r=await pg.evaluate(async()=>{const {D,E,idx,w,draw,url,ab}=window.__m,out={},img={};const put=(k,q)=>{out[k]=[q.d&&q.d[0],q.d&&q.d[1],q.noise[0],q.noise[1],Math.round(q.sel/1000),Math.round(q.tri/1000)];if(!q.d||q.d[0]>q.noise[0])img[k]=[url(q.a),q.f&&url(q.f)];};
   const go=n=>{for(let i=0;i<n&&D.state()==='run';i++){if(D.sch17.frz()){D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}D.runFrame(1/60,D.coachPolicy());if(i%12===0)draw();}};
   D.sch17.seed(7);D.startLevel(idx('school17'));await w(200);
   for(const s of[40,250,560,820]){D.teleport(s,0);go(40);put('run'+s,ab());E('visSetView(true)');draw();put('in'+s,ab());E('visSetView(false)');E('cam').init=false;draw();}
   go(240);D.finish({grade:'B',title:'t',stats:[],lines:['a','b']});await w(900);out.open=E('gameRepOpen')('result');const B=E('GR').buf;E('GR').play=false;
   for(const v of['chase','top','side','cockpit'])for(const f of[.25,.75]){E('GR').view=v;if(v==='cockpit')E('visSetView(true)');E('cam').init=false;E('GR').t=B[0].t+(B[B.length-1].t-B[0].t)*f;E('gameRepApply(true)');draw();put('rep-'+v+f,ab());if(v==='cockpit')E('visSetView(false)');}
   E('GR').view='chase';E('gameRepClose()');await w(80);E('openMenu()');
   D.sch17.seed(7);E('levelIdx=LEVELS.findIndex(l=>l.key==="school17")');E('startDemo(true)');await w(200);for(let k=0;k<4;k++){for(let i=0;i<60*14&&D.state()==='run';i++){D.runFrame(1/60,D.coachPolicy());if(i%30===0)draw();}out['st'+k]=E('guide.demo')+'/'+Math.round(D.sim.s);put('demo'+k,ab());}
   return{out,img};}).catch(e=>({out:{err:String(e).slice(0,300)},img:{}}));
  for(const k in r.img)r.img[k].forEach((u,i)=>save('通學路_挑著畫_'+hq+vp[0]+'_'+k+(i?'_全畫':''),u));
  const O=r.out,bad=Object.entries(O).filter(([k,v])=>Array.isArray(v)&&(v[0]==null||v[0]>v[2]&&v[1]>v[3]+4));ok('cull-same-picture-'+hq+(vp[0]>vp[1]?'-land':''),!O.err&&!bad.length&&O.open!==false&&/^true/.test(O.st0||''),bad.length?{bad:Object.fromEntries(bad),O}:O);await fin(P);}
 if(want('mirror2'))for(const hq of HQS){const P=await start(hq),pg=P.pg;
  const r=await pg.evaluate(async hq=>{const {D,E,idx,w,draw}=window.__m,o={};D.sch17.seed(3);D.startLevel(idx('school17'));await w(150);const O=D.sch17.SCH.obj,M=O.mir;o.n=M.length;o.cs=M.map(m=>m.cs);
   for(const i of[0,1]){D.teleport(M[i].cs-22,0);for(let k=0;k<20;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});draw();}const m=M[i],map=m.face.material.map,q={own:map===m.tx,rt:!!(D.sch17.SCH.mirRT&&map===D.sch17.SCH.mirRT.rt.texture),vis:m.g.visible};
    if(m.cv){const d=m.cv.getContext('2d').getImageData(0,0,128,128).data,S=new Set();let blank=0;for(let k=0;k<d.length;k+=4*37){S.add(d[k]>>4<<8|d[k+1]>>4<<4|d[k+2]>>4);if(!d[k+3])blank++;}q.col=S.size;q.blank=blank;}q.last=m.last;
    if(q.rt){const T=D.sch17.SCH.mirRT.rt,b=new Uint8Array(160*160*4);E('renderer').readRenderTargetPixels(T,0,0,160,160,b);const S=new Set();for(let k=0;k<b.length;k+=4*37)S.add(b[k]>>4<<8|b[k+1]>>4<<4|b[k+2]>>4);q.rtCol=S.size;}
    // 鏡面朝著開過來的車、在鏡頭看得到的地方
    const V=E('THREE').Vector3,p=m.face.getWorldPosition(new V()),n=new V(0,0,1).transformDirection(m.face.matrixWorld),c=E('camera').position.clone().sub(p).normalize();q.face=+n.dot(c).toFixed(2);const s=p.clone().project(E('camera'));q.scr=[+s.x.toFixed(2),+s.y.toFixed(2)];o['m'+i]=q;}
   return o;},hq).catch(e=>({err:String(e).slice(0,300)}));
  const g=q=>q&&q.vis&&q.face>.3&&(hq==='on'?q.rt&&q.rtCol>=6:q.own&&!q.blank&&q.col>=6);ok('mirror2-'+hq,!r.err&&r.n===2&&g(r.m0)&&g(r.m1),r);if(SHOT)await pg.screenshot({path:SHOT+'/通學路_第二面鏡子_'+hq+'.png'});await fin(P);}
 if(want('mem'))for(const hq of HQS){const P=await start(hq),pg=P.pg;
  const r=await pg.evaluate(async()=>{const {D,E,idx,w,draw}=window.__m,o=[];const inf=()=>{const m=E('renderer').info.memory;return[m.geometries,m.textures,(E('renderer').info.programs||[]).length];};
   for(let n=0;n<6;n++){D.sch17.seed(5);D.startLevel(idx('school17'));await w(120);for(const s of[40,285,680]){D.teleport(s,0);for(let k=0;k<8;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});draw();}}const a=inf();E('openMenu()');await w(60);D.startLevel(idx('city'));await w(120);for(const s of[60,300]){D.teleport(s,0);for(let k=0;k<6;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});draw();}}o.push([a,inf()]);E('openMenu()');await w(60);}
   // 對照：不進通學路，市區和停車場輪流 6 次；記下多出來的貼圖是誰的
   const c=[],T=()=>{const S=new Set();E('scene').traverse(m=>{for(const q of[].concat(m.material||[]))for(const k in q){const v=q[k];if(v&&v.isTexture)S.add(v);}});return S;};for(let n=0;n<6;n++){for(const k of['park','city']){D.startLevel(idx(k));await w(120);for(const s of[30,60]){D.teleport(s,0);for(let q=0;q<6;q++){D.runFrame(1/60,{thr:0,brk:1,steer:0});draw();}}if(k==='city')c.push(inf());E('openMenu()');await w(60);}}void T;o.push(c);return o;}).catch(e=>({err:String(e).slice(0,300)}));
  const ctl=r.err?[]:r.pop();
  // 第 1 次會補建共用的東西 → 從第 2 次起看；允許個位數的起伏，不能每次都往上
  const S=r.err?[]:[0,1].map(j=>[0,1].map(m=>r.slice(1).map(x=>x[j][m])));const up=a=>a[a.length-1]-a[0]>Math.max(6,a[0]*.02);ok('mem-'+hq,!r.err&&!S.flat().some(up),r.err||{school:S[0],city:S[1],ctl:[0,1].map(m=>ctl.slice(1).map(x=>x[m]))});await fin(P);}
 if(want('kytmir')){const P=await start('on'),pg=P.pg;
  const r=await pg.evaluate(async()=>{const {D,E,w}=window.__m,K=D.kyt17,o={hq:E('hqLevel()')};K.manual(true);K.KYT.lastMiss=['s2'];K.start('miss');await w(300);o.q=K.KYT.q&&K.KYT.q.id;let n=0;const f0=E('schMirRT');void f0;E('window.__mr=0;{const f=schMirRT;schMirRT=function(){window.__mr++;return f.apply(this,arguments);};}');
   const V=E('VIS'),a=V.frameN;for(let i=0;i<60;i++){K.frame(1/60);E('renderer').render(E('scene'),E('camera'));n++;}o.fr=V.frameN-a;o.mir=window.__mr;o.ph=K.KYT.ph;return o;}).catch(e=>({err:String(e).slice(0,300)}));
  ok('kytmir-every-4',!r.err&&r.hq>=1&&r.q==='s2'&&r.fr>=60&&Math.abs(r.mir-r.fr/4)<=1.5,r);await fin(P);}
 if(want('kytland'))for(const vp of[[844,390],[667,375]]){const P=await start('off',{holdPref:'landscape'},vp),pg=P.pg;const r=await pg.evaluate(async()=>{const {D,E,w}=window.__m,K=D.kyt17,o={bad:[]};K.manual(true);K.KYT.lastMiss=['s1','c1','n1'].filter(k=>K.KQ_BY[k]).concat(K.KQ.slice(0,3).map(q=>q.id)).slice(0,4);K.start('miss');await w(200);
   const R=e=>{const r=e.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];},vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05;
   const chk=(k)=>{for(const e of document.querySelectorAll('#gmKyt .btn,[class*="kyt-"] .btn,.kyt-bar,.kyt-card,.kyt-bot')){if(!vis(e)||!e.closest('body'))continue;const q=R(e);if(q[0]<-1||q[1]<-1||q[2]>innerWidth+1||(q[3]>innerHeight+1&&!e.closest('.kyt-sheet')))o.bad.push(k+':'+(e.className+'').slice(0,24)+' '+q);}};
   for(let n=0;n<3&&K.KYT.q;n++){for(let i=0;i<60&&K.KYT.ph==='cd';i++)K.frame(.1);await w(60);const k=K.KYT.q.id,Z=K.zones(),cv=E('renderer').domElement.getBoundingClientRect(),bar=[...document.querySelectorAll('.kyt-bar')].filter(vis).map(R);chk(k+'/tap');o[k]={z:Z.map(z=>[Math.round(z.x),Math.round(z.y),Math.round(z.r)]),bar};
     for(const z of Z){const x=cv.left+z.x,y=cv.top+z.y;if(x<4||y<4||x>innerWidth-4||y>innerHeight-4)o.bad.push(k+':危險在畫面外 '+[x,y].map(Math.round));for(const b of bar)if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3])o.bad.push(k+':危險被橫條蓋住 '+[x,y].map(Math.round));}
     let hit=0;for(const z of Z){const b=Object.keys(K.KYT.found).length;K.tap(cv.left+z.x,cv.top+z.y);if(Object.keys(K.KYT.found).length>b)hit++;}o[k].hit=hit;if(hit<Z.length)o.bad.push(k+':點不到 '+hit+'/'+Z.length);
     if(K.KYT.ph==='tap')K.reveal();await w(120);chk(k+'/reveal');o['shot'+n]=1;if(n<2)K.next();await w(120);}
   o.sw=document.documentElement.scrollWidth>innerWidth;return o;}).catch(e=>({err:String(e).slice(0,300)}));
  ok('kytland-'+vp.join('x'),!r.err&&!r.bad.length&&!r.sw,r);if(SHOT)await pg.screenshot({path:SHOT+'/KYT_橫拿_揭曉_'+vp.join('x')+'.png'});
  if(SHOT){await pg.evaluate(async()=>{const K=window.__dojo.kyt17;K.KYT.lastMiss=['s1'];K.start('miss');for(let i=0;i<60&&K.KYT.ph==='cd';i++)K.frame(.1);await window.__m.w(300);});await pg.screenshot({path:SHOT+'/KYT_橫拿_點_'+vp.join('x')+'.png'});}await fin(P);}
 if(want('pause')){const P=await start('off'),pg=P.pg;const r=await pg.evaluate(async()=>{const {D,E,idx,w,draw}=window.__m,o={};D.sch17auto=false;const Q=()=>{const e=document.getElementById('schQz');return !!e&&!e.hidden&&e.getClientRects().length>0;},S=()=>['x','z','psi','s','d','u'].map(k=>+D.sim[k].toFixed(6)).join();D.sch17.seed(9);D.startLevel(idx('school17'));await w(100);D.teleport(630,0);
   for(let i=0;i<60*20&&!D.sch17.frz()&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());o.frz=D.sch17.frz()&&D.sch17.frz().k;o.a=Q();const s0=S();E('pause()');await w(400);o.st=D.state();o.pv=Q();{const e=document.getElementById('psGo'),b=e.getBoundingClientRect(),t=document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2);o.top=t===e||e.contains(t);}
   document.getElementById('psGo').click();await w(500);E('cd=0');o.st2=D.state();o.r=Q();for(let i=0;i<60;i++)D.runFrame(1/60,{thr:1,brk:0,steer:0});o.same=S()===s0;
   {const b=document.querySelector('#schQz .sch-qbtn button'),c=b.getBoundingClientRect(),t=document.elementFromPoint((c.left+c.right)/2,(c.top+c.bottom)/2);o.hit=t===b||b.contains(t);b.click();await w(50);const g=document.querySelector('#schQz .sch-qgo');o.go=!g.hidden;g.click();}
   await w(50);o.gone=!Q()&&!D.sch17.frz();const s1=D.sim.s;for(let i=0;i<120;i++)D.runFrame(1/60,D.coachPolicy());o.moved=+(D.sim.s-s1).toFixed(1);
   // 停格中直接回選單、重新開始：題目不會留在畫面上
   D.startLevel(idx('school17'));await w(100);D.teleport(630,0);for(let i=0;i<60*20&&!D.sch17.frz()&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());o.frz2=!!D.sch17.frz();E('pause()');await w(200);E('openMenu()');await w(300);o.menu=Q();D.startLevel(idx('city'));await w(100);for(let i=0;i<60;i++)D.runFrame(1/60,D.coachPolicy());o.city=[Q(),+D.sim.s.toFixed(1)];return o;}).catch(e=>({err:String(e).slice(0,300)}));
  ok('pause-sign-quiz',!r.err&&!!r.frz&&r.a&&r.st==='pause'&&r.top&&r.st2==='run'&&r.r&&r.same&&r.hit&&r.go&&r.gone&&r.moved>1&&r.frz2&&!r.menu&&!r.city[0]&&r.city[1]>2,r);await fin(P);}
 if(want('pose')){const P=await start(process.env.HQ||'off',{},[540,640]),pg=P.pg;const LV=['city','citysnow','rain','hakone','kyoto','fuji','nikko','okinawa','sapporo','rent17','ferry17'],all={};
  for(const k of LV){const r=await pg.evaluate(async k=>{const {D,E,idx,w,draw,px,url}=window.__m,o={n:0,frac:0,ty:{}};const i=idx(k);if(i<0)return{none:1};E('openBrief')(i);D.startLevel(i);if(k==='rent17')D.r17.r17Begin('ret');await w(200);const im=[],AN=/cat|chicken|dog|deer|monkey|crow|cow|fox|boar|bird|gull|duck|horse|sheep/,cam=E('camera');
    const st=(E('V23C').stat||[]).filter(a=>!AN.test(a.type)),SS=st.length?[0,.35,.7].map(f=>st[Math.floor(st.length*f)]).map(a=>[Math.max(5,E('locate')(a.x,a.z,Math.round(D.sim.s)).i-14),a.key]):[[30,null],[150,null],[320,null]];o.st=st.length;
    if(st.length)for(const q of SS){let b=1e9,bi=0;const a=st.find(x=>x.key===q[1]),P=E('pts');for(let t=0;t<P.length;t+=4){const d=(P[t].x-a.x)**2+(P[t].z-a.z)**2;if(d<b){b=d;bi=t;}}q[0]=Math.max(5,bi-14);}
    for(const[s,key]of SS){D.teleport(Math.min(s,E('totalLen')-20),0);for(let q=0;q<8;q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});draw();draw();
     for(const t in E('V23C').types){const T=E('V23C').types[t];for(const g of[T.near,T.far]){const A=g.geometry.attributes.iA;if(!A)continue;for(let q=0;q<g.count;q++){const v=A.array[q*4+3];o.n++;if(!AN.test(t))o.hum=(o.hum||0)+1;o.ty[t]=(o.ty[t]||0)+1;o.frac=Math.max(o.frac,Math.abs(v-Math.floor(v+.5)));}}}
     const O=E('V23C').out.filter(a=>a&&!AN.test(a.type)),a=O.find(x=>x.key===key)||O.map(a=>({a,d:Math.hypot(a.x-D.sim.x,a.z-D.sim.z)})).filter(q=>q.d<60).sort((p,q)=>p.d-q.d).map(q=>q.a)[0];if(!a)continue;const y=a.y!=null?a.y:D.sim.y,h=a.h;
     const S={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};const put=()=>{cam.position.set(a.x+Math.sin(h+.45)*2.7,y+1.35,a.z+Math.cos(h+.45)*2.7);cam.lookAt(a.x,y+.85,a.z);cam.fov=45;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);};put();px();put();im.push([Math.round(s)+'_'+a.type,url(px())]);cam.position.copy(S.p);cam.quaternion.copy(S.q);cam.fov=S.f;cam.updateProjectionMatrix();}
    o.im=im;E('openMenu()');return o;},k).catch(e=>({err:String(e).slice(0,300)}));
  for(const[n,u]of r.im||[])save('行人姿勢_'+(process.env.TAG||'新')+'_'+k+'_'+n,u);r.shots=(r.im||[]).length;delete r.im;all[k]=r;}
  const V=Object.values(all);ok('pose-others-unchanged',!V.some(r=>r.err)&&V.filter(r=>r.hum>0&&r.shots).length>=4&&V.every(r=>!(r.frac>.001)),all);await fin(P);}
 ok('page-errors',!errs.length,errs.slice(0,8));const f=res.filter(r=>!r[1]);console.log('SUMMARY tsch17m '+(res.length-f.length)+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(','):'PASS');process.exit(f.length?1:0);})();
