// 1.3 第二輪整合（[1.3-MERGE2] 與審查修正）的回歸測試（App 打包 app/www/index.html；先 python3 app/mkapp.py）
//  S  [1.3-SHADOW] 換關後地面暗影不留著舊 world：abs → cross → karuizawa → sapporo（高畫質、QL 1），SHD13.live 沒有目標不在場景的
//  B  簡介頁「開始」（brGo）叫的是最新的 startRun（之後的包裝都會跑）
//  Q  [1.3-QTIP] 開車中提示條：按暫停、結算後收掉；每秒張數數的是真的畫到螢幕的張數（perf2Skip 隔幀跳過時不會算進去）；
//     選「平衡」也記成自己選過；localStorage 不能用時提示條仍最多 2 次
//  Y  [1.3-STREET2] 院子的東西（圍牆、盆栽、腳踏車）每一點都車開不到（同 N5 reach）
//  K  [1.3-STREET2] 掃描後 N5.statKids 跟 world.children 一致（高畫質不會在第 3、5 秒多掃）
//  T  [1.3-STREET2] 新樹畫的那一批＝原本 VIS4 樹 IM 畫的那一批（QL 0～3）
//  D  [1.3-STREET2] 換關時被換掉的原本樹 IM 會釋放（dispose）
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/suites/tmerge13.js   （ONLY=S,B,Q,Y,K,T,D）
const {open}=require('../hq/lib');
const ONLY=(process.env.ONLY||'S,B,Q,Y,K,T,D').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(40),info==null?'':JSON.stringify(info).slice(0,700));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car:'yaris',weather:'clear',tod:'day'});
const INIT=`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});for(const k of['tut','tabhint','lpTip','lpHint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}`;
const HELP=`window.__m={start(key,hq,ql){const E=window.__ev,D=window.__dojo;D.manual=true;E("settings.hq='"+hq+"';HQL.drop=0;hqRefresh()");E('QL.apply(0);QL.floor=0');const i=D.LEVELS.findIndex(l=>l.key===key);D.openBrief(i);D.startLevel(i);
  if(ql!=null)E('QL.apply('+ql+');QL.cool=1e9');for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});return E('hqLevel()');},
 frames(n,inp){const E=window.__ev,D=window.__dojo;for(let k=0;k<n&&D.state()==='run';k++){D.runFrame(1/60,inp||{thr:.2,brk:0,steer:0});E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);renderer.render(scene,camera)');}}};`;
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:INIT});const E=c=>pg.evaluate(c=>window.__ev(c),c);
 await pg.evaluate(h=>window.__ev(h),HELP);
 if(ONLY.includes('S')){const r=await pg.evaluate(()=>{const E=window.__ev,M=window.__m,out=[];for(const k of['abs','cross','karuizawa','sapporo','abs','cross']){M.start(k,'on',1);const ob=E('L.obstacle?L.obstacle.s:null');if(ob!=null)E('placeSim('+(ob-14)+',1.5,0,0)');M.frames(40,{thr:0,brk:1,steer:0});   // 停在障礙物前 14 m：障礙物走地面暗影
   out.push([k,E('SHD13.live.size'),E('[...SHD13.live].filter(m=>{let p=m.userData.tgt;if(!p)return false;while(p.parent)p=p.parent;return p!==scene;}).length'),E('[...SHD13.live].map(m=>{const t=m.userData.tgt;return t===car?"car":t===obstacleObj?"obs":"o";}).join("/")')]);}return out;});
  ok('S 換關後地面暗影不留舊 world 的目標',r.every(x=>x[2]===0)&&Math.max(...r.map(x=>x[1]))<=3,r);}
 if(ONLY.includes('B')){const r=await pg.evaluate(async()=>{const E=window.__ev,D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='karuizawa');D.openBrief(i);
   E('M13B.drop=true;window.__brN=0;{const _s=startRun;startRun=function(){window.__brN++;return _s.apply(this,arguments);};}');
   for(let t=0;t<60&&document.getElementById('brGo').classList.contains('gm-prep');t++)await new Promise(r=>setTimeout(r,100));
   document.getElementById('brGo').click();return{n:E('window.__brN'),drop:E('M13B.drop'),state:D.state()};});
  ok('B 簡介頁「開始」跑到最新的 startRun 包裝',r.n===1&&r.drop===false&&r.state==='run',r);}
 if(ONLY.includes('Q')){
  const r=await pg.evaluate(async()=>{const E=window.__ev,D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t)),bar=()=>{const b=document.querySelector('.qt-bar.qt-drive');return !!(b&&!b.classList.contains('out'));};const o={};
   window.__m.start('karuizawa','on');D.qtipDrop(true);await w(100);o.b0=bar();document.getElementById('bPause').click();await w(200);o.pause=[D.state(),bar()];
   document.getElementById('psGo').click();await w(100);D.qtipDrop(true);await w(100);o.b1=bar();E("fail('測試',['測試'])");await w(300);o.result=[D.state(),bar()];
   // 每秒張數：perf2Skip 隔一幀跳過一次 → 實際畫的張數大約是 rAF 的一半
   const n=window.__m;D.manual=false;n.start('karuizawa','on');D.manual=false;E('window.__k=0;window.__p2=perf2Skip;perf2Skip=function(){return (++window.__k%2)===0;};window.__rr=0;{const _r=renderer.render;window.__rrO=_r;renderer.render=function(s,c){if(s===scene&&c===camera&&!this.getRenderTarget())window.__rr++;return _r.apply(this,arguments);};}');
   let raf=0,on=true;const tick=()=>{if(!on)return;raf++;requestAnimationFrame(tick);};requestAnimationFrame(tick);const t0=performance.now(),r0=E('window.__rr');await w(4500);
   const sec=(performance.now()-t0)/1000;o.rafHz=Math.round(raf/sec);o.drawHz=Math.round((E('window.__rr')-r0)/sec);on=false;document.getElementById('bPause').click();await w(200);o.qfps=E('QTIP.fps');
   E('perf2Skip=window.__p2;renderer.render=window.__rrO');D.manual=true;
   D.qtipSet('fast');D.qtipSet('bal');o.balGo=D.qtipStore().go;return o;});
  ok('Q1 暫停後開車中提示條收掉',r.b0&&r.pause[0]==='pause'&&!r.pause[1],r);
  ok('Q2 結算後開車中提示條收掉',r.b1&&r.result[0]==='result'&&!r.result[1],r);
  ok('Q3 每秒張數＝真的畫到螢幕的張數',r.qfps>0&&Math.abs(r.qfps-r.drawHz)<=Math.max(4,r.drawHz*.2)&&r.qfps<r.rafHz*.75,{qfps:r.qfps,drawHz:r.drawHz,rafHz:r.rafHz});
  ok('Q4 選「平衡」也記成自己選過',r.balGo===1,r.balGo);
  // localStorage 不能用（存 snowdojo.qtip 會丟錯、讀不到）
  const {br:b2,pg:p2,errs:e2}=await open(390,844,1,{init:INIT+`;{const g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(k){if(k==='snowdojo.qtip')throw new Error('blocked');return g.apply(this,arguments);};Storage.prototype.setItem=function(k){if(k==='snowdojo.qtip')throw new Error('blocked');return s.apply(this,arguments);};}`});
  await p2.evaluate(h=>window.__ev(h),HELP);
  const q=await p2.evaluate(()=>{const E=window.__ev,D=window.__dojo;window.__m.start('karuizawa','on');let n=0;for(let i=0;i<4;i++){E('QTIP.dropN=0');if(D.qtipDrop())n++;D.qtipBarHide();}return{n,store:D.qtipStore()};});
  ok('Q5 localStorage 不能用時提示條仍最多 2 次',q.n===2,q);ok('Q5 沒有頁面錯誤',!e2.length,e2.slice(0,3));await b2.close();}
 const S2L=['city','hwy','rain','park','okinawa','kyushu','fuji'];
 if(ONLY.includes('Y')){for(const hq of['on','ultra'])for(const k of S2L){const r=await pg.evaluate(([k,hq])=>{const E=window.__ev,M=window.__m;E('S2.dbg=true');M.start(k,hq);
   const Y=E('S2.dbgYard||[]'),c=E('S2.stats&&S2.stats.cnt')||{};let bad=0,n=0,hint=0;const pts=E('pts');
   for(const P of Y)for(let i=0;i<P.length;i+=3){n++;let bd=1e18;if(n===1||i===0){for(let j=0;j<pts.length;j++){const q=pts[j],dd=(q.x-P[i])**2+(q.z-P[i+2])**2;if(dd<bd){bd=dd;hint=j;}}}
    const l=E('locate')(P[i],P[i+2],hint);hint=l.i;if(E('s2Reach')(l.s,l.d))bad++;}
   const san=E('CR.length?[s2Reach(CR[0]+5,6.9),s2Reach(CR[0]+5,1.5)]:null');   // 判斷本身有效：路口裡 6.9 m 開得到
   E('S2.dbg=false');return{keep:c.yardKeep||0,drop:c.yardDrop||0,verts:n,bad,san};},[k,hq]);
   ok(`Y ${k} ${hq} 院子的東西車開不到`,r.bad===0&&r.keep>0&&(!r.san||r.san[0]&&r.san[1]),r);}}
 if(ONLY.includes('K')){for(const k of['hwy','rain','city','park']){const r=await pg.evaluate(k=>{const E=window.__ev,M=window.__m,D=window.__dojo;M.start(k,'on');const a=[E('N5.statKids'),E('world.children.length')];
   let scans=0;E('window.__nsb=0;{const _b=n5StatBuild;window.__nsbO=_b;n5StatBuild=function(){window.__nsb++;return _b.apply(this,arguments);};}');
   for(let i=0;i<60*7&&D.state()==='run';i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});scans=E('window.__nsb');E('n5StatBuild=window.__nsbO');return{kids:a,scans,t:E('stats.t')};},k);
   ok(`K ${k} 掃描後 statKids 一致、7 秒內不多掃`,r.kids[0]===r.kids[1]&&r.scans===0,r);}}
 if(ONLY.includes('T')){for(const k of['hwy','rain']){const r=await pg.evaluate(k=>{const E=window.__ev,M=window.__m;M.start(k,'on');const out=[];
   for(const q of[0,1,2,3]){E('QL.apply('+q+')');const o=E(`(()=>{const M=new THREE.Matrix4(),P=new THREE.Vector3(),K=p=>Math.round(p.x*2)+','+Math.round(p.z*2);const A=new Set(),B=new Set();
     for(const im of S2.swOld)for(let i=0;i<im.count;i++){im.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0)continue;P.setFromMatrixPosition(M);A.add(K(P));}
     for(const im of S2.gims){const u=im.userData.s2t,n=s2TreeN(u,QL.trees);for(let i=0;i<n;i++){im.getMatrixAt(i,M);P.setFromMatrixPosition(M);B.add(K(P));}}
     let a=0,b=0;for(const x of A)if(!B.has(x))a++;for(const x of B)if(!A.has(x))b++;return[A.size,B.size,a,b];})()`);out.push([q,...o]);}
   E('QL.apply(0)');return out;},k);
   ok(`T ${k} 新樹＝原本 IM 畫的那一批（QL 0～3）`,r.every(x=>x[1]>0&&x[3]===0&&x[4]===0),r);}}
 if(ONLY.includes('D')){const r=await pg.evaluate(()=>{const E=window.__ev,M=window.__m,D=window.__dojo;M.start('hwy','on');M.frames(5);const old=E('S2.swOld.slice()');let disp=0;for(const im of old)im.addEventListener('dispose',()=>disp++);
   const off=old.filter(im=>!im.parent).length;M.start('rain','on');return{n:old.length,off,disp};});
  ok('D 換關時被換掉的原本樹 IM 會釋放',r.n>0&&r.off===r.n&&r.disp===r.n,r);}
 ok('no page errors',!errs.length,errs.slice(0,5));
 const f=res.filter(x=>!x[1]);console.log('SUMMARY tmerge13',res.length-f.length+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(' | '):'ALL PASS');
 await br.close();})();
