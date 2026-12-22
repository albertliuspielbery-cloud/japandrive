// [1.6.1-MIR] 交叉審查修正：小跑車 rs15 車頂開，車內視角不畫車外方向盤圈／A 柱（同一個幾何設索引）跟車損凹痕（V21D）相容
// 用法（App 打包，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tmir161.js（HQS=off；on 見下）
//   A：車內視角撞到 → 車內仍不畫方向盤圈；V21D 存的原始幾何（g0）不帶索引；離開車內 → 整個車身都畫、凹痕還在；重來 → 換回 g0、車內又剪掉、離開又完整
//   B：先撞（車外）→ 進車內 → 剪掉、凹痕還在；車內再撞一次 → 離開時兩個凹痕都在；車內視角時重來 → 車內仍剪掉（不會又看到方向盤圈）、離開完整
//   共同：進出車內視角車身幾何物件不換（[1.6.1-CRASH] 依幾何物件判斷要不要重套分區變形 → 不會重套）；鏡座快取：靜止時不每幀重建
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,700));};
// 預設只跑標準畫質：HQS=on 在無頭瀏覽器（swiftshader）跑到一半整頁執行環境會消失（沒有頁面錯誤、沒有 framenavigated，原因未查明）；
// 高畫質的車身索引另由 mir161/slope.js（hq on：rs15 車頂開 wheel 有剪、坡上／平地相對姿態一樣）看過
const HQS=(process.env.HQS||'off').split(',');
// 畫質在開頁前寫進設定（hqSetLevel 會重新載入頁面）
const INIT=hq=>{const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq,car:'rs15',weather:'clear'});
 return `if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','out');localStorage.setItem('snowdojo.roof15','1');}`;};
const LIB=`window.__m=(()=>{const D=window.__dojo,E=window.__ev,T=window.THREE;
 const lv=()=>D.LEVELS.findIndex(l=>l.key==='free');
 const start=()=>{D.manual=true;D.camHook=null;D.startLevel(lv());for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});};
 const upd=()=>{E('car').updateMatrixWorld(true);E('updateCamera')(1/60,false);E('visCockpitUpdate')(1/60,E('TOD.P'),0);};
 const view=ck=>{E('visSetView')(ck);upd();upd();};
 const body=()=>E('m161Body')();
 const st=()=>{const b=body(),g=b.geometry,full=g.attributes.position.count/3|0,drawn=g.index?g.index.count/3|0:full;const P=E('V21D.parts');const bp=P&&P.find(p=>p.kind==='body'&&p.o===b);
  return{full,drawn,cut:drawn<full,geoId:g.id,isG0:bp?g===bp.g0:null,g0Idx:bp?!!bp.g0.index:null,parts:!!P};};
 // 凹痕量：目前幾何跟 g0 在某個車身區域（z 前／後）的最大位移
 const dentAt=(zSign)=>{const b=body(),P=E('V21D.parts');const bp=P&&P.find(p=>p.kind==='body'&&p.o===b);if(!bp||bp.o.geometry===bp.g0)return 0;const A=bp.o.geometry.attributes.position,O=bp.g0.attributes.position;let m=0;
  for(let i=0;i<A.count;i++){if(zSign*O.getZ(i)<.8)continue;m=Math.max(m,Math.hypot(A.getX(i)-O.getX(i),A.getY(i)-O.getY(i),A.getZ(i)-O.getZ(i)));}return +m.toFixed(4);};
 // 撞擊點：照 v21dDent 換算車身座標的方式反推（車頭／車尾正中、離地 60 cm）
 const dent=(zSign)=>{const c=D.sim,Dm=E('car').userData.dims,lz=zSign>0?Dm.front-.05:-Dm.rear+.05,cp=Math.cos(c.psi),sp=Math.sin(c.psi);E('v21dDent')(c.x+sp*lz,c.y+.6,c.z+cp*lz,4,'car');};
 return{D,E,start,upd,view,st,dentAt,dent,body};})();`;
(async()=>{const allErrs=[];
 for(const hq of HQS){const P=await open(390,844,1,{init:INIT(hq)});const pg=P.pg;await pg.waitForTimeout(1200);
  let step='';pg.on('console',m=>{const t=m.text();if(t.startsWith('[m161step]'))step=t.slice(10);});pg.on('framenavigated',f=>{if(f===pg.mainFrame())console.log('navigated',hq,'after step',step||'-',f.url().slice(-40));});pg.on('crash',()=>console.log('page crash',hq,'after step',step));
 try{
  // 高畫質在軟體繪圖（swiftshader）下開頁初期偶爾會自己重新載入一次 → 頁面換掉就等它載好、重跑（最多 3 次）
  let r=null;for(let k=0;k<3&&!r;k++){try{await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(1500);await pg.evaluate(LIB);
  r=await pg.evaluate(async(hq)=>{const M=window.__m,{D,E}=M;const s=E('settings'),o0hq=s.hq;if(s.car!=='rs15'){s.car='rs15';D.setCar('rs15');}D.c15.c15RoofSet(true);
   const S=k=>console.log('[m161step]'+k);S('init');const o={hq:o0hq,hqOn:E('hqOn()')};M.start();S('start');o.type=E('car').userData.type;o.open=E('C15.open');
   // ---- A：車內視角撞到
   M.view(true);S('a0');o.a0=M.st();const gA=o.a0.geoId;
   M.dent(1);S('a1dent');M.upd();o.a1=M.st();o.a1.dentF=M.dentAt(1);
   M.view(false);o.a2=M.st();o.a2.dentF=M.dentAt(1);
   M.view(true);o.a2b=M.st();M.view(false);o.a2c=M.st();
   S('a3');M.start();M.view(false);o.a3=M.st();M.view(true);o.a4=M.st();M.view(false);o.a5=M.st();
   // ---- B：先撞再進車內
   S('b0');M.start();M.view(false);M.dent(1);M.upd();o.b0=M.st();o.b0.dentF=M.dentAt(1);
   M.view(true);o.b1=M.st();o.b1.dentF=M.dentAt(1);
   S('b2');M.dent(-1);M.upd();o.b2=M.st();
   M.view(false);o.b3=M.st();o.b3.dentF=M.dentAt(1);o.b3.dentR=M.dentAt(-1);
   M.view(true);o.b4=M.st();M.start();M.upd();M.upd();o.b5=M.st();M.view(false);o.b6=M.st();
   // ---- 鏡座快取（流星，車內靜止 30 幀）
   S('mount');const m=E('M161');s.car='ryusei';D.setCar('ryusei');M.start();M.view(true);const n0=m.mBuild||0;for(let k=0;k<30;k++)M.upd();o.mount={builds:(m.mBuild||0)-n0,vis:!!(m.mount&&m.mount.visible),dbg:(m.dbg||[]).length};
   o.scan=m.bodyScan;s.car='rs15';D.setCar('rs15');D.c15.c15RoofSet(true);M.start();M.view(false);
   return o;},hq);}catch(e){if(!/context was destroyed|navigation/i.test(String(e))||k===2)throw e;console.log('retry',hq,k+1);}}
  const T=hq+':';
  ok(T+'setup',r.type==='rs15'&&r.open===true&&r.hq===hq&&r.a0.cut&&r.a0.full>0,{hq:r.hq,hqOn:r.hqOn,type:r.type,open:r.open,a0:r.a0});
  ok(T+'A-dent-in-cockpit-still-cut',r.a1.cut&&r.a1.parts&&r.a1.isG0===false&&r.a1.g0Idx===false&&r.a1.dentF>.01,r.a1);
  ok(T+'A-leave-full-dent-kept',!r.a2.cut&&r.a2.drawn===r.a2.full&&r.a2.dentF>.01,r.a2);
  ok(T+'A-reenter-same-geo',r.a2b.cut&&r.a2b.geoId===r.a2.geoId&&!r.a2c.cut,{a2b:r.a2b,a2c:r.a2c});
  ok(T+'A-retry-restored',r.a3.isG0!==false&&!r.a3.cut&&r.a3.drawn===r.a3.full&&r.a4.cut&&!r.a5.cut,{a3:r.a3,a4:r.a4,a5:r.a5});
  ok(T+'B-enter-cut-dent-kept',r.b1.cut&&r.b1.geoId===r.b0.geoId&&r.b1.dentF>.01,{b0:r.b0,b1:r.b1});
  ok(T+'B-leave-both-dents',!r.b3.cut&&r.b3.dentF>.01&&r.b3.dentR>.01&&r.b3.geoId===r.b0.geoId,r.b3);
  ok(T+'B-retry-in-cockpit-cut',r.b5.cut&&r.b5.isG0!==false&&r.b5.g0Idx!==true&&!r.b6.cut,{b5:r.b5,b6:r.b6});
  ok(T+'mount-cached',r.mount.builds<=1&&r.mount.vis,r.mount);
 }catch(e){console.log('ERR',hq,String(e).slice(0,500));res.push(['run-'+hq,false]);}
 allErrs.push(...P.errs.filter(e=>!/favicon|net::/.test(e)));await P.br.close();}
 const errs=allErrs;ok('no-page-errors',errs.length===0,errs.slice(0,3));
 const nf=res.filter(x=>!x[1]).length;console.log(`SUMMARY tmir161: ${res.length-nf}/${res.length} PASS`+(nf?` (${nf} FAIL)`:''));})();
