// v25 效能（[PERF] v25 畫面節奏＋陰影取樣快取）：選單／簡報／結果／暫停背景 20 fps；120 Hz 螢幕開車最多 60 fps；
// 低耗電／過熱（vsync 30 Hz）時畫質至少 tier 1；地形與路面的太陽陰影每個像素只算一次（畫面和不快取時完全一樣）
// 用法：node t37.js（TF=en_test.html 跑英文頁）；ONLY=skip,saver,rate,shadow,v23pre
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(24),info==null?'':JSON.stringify(info).slice(0,700));};
const ONLY=(process.env.ONLY||'skip,saver,rate,shadow,v23pre').split(',');const want=k=>ONLY.includes(k);
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const pg=await br.newPage({viewport:{width:640,height:320}});pg.on('pageerror',e=>errs.push(e.message));await route(pg);
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:900000,waitUntil:'domcontentloaded'});
await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.g24&&window.__perf&&window.__perf.p2,null,{timeout:900000});await pg.waitForTimeout(600);
const ev=(fn,a)=>pg.evaluate(fn,a);const idx=k=>`window.__dojo.LEVELS.findIndex(l=>l.key==='${k}')`;

// ---- 1 節奏判斷（純函式）：選單 20 fps、開車 60 Hz 不跳、120 Hz 每兩張畫一張、重播照舊 ----
if(want('skip')){const S=await ev(()=>{const D=window.__dojo,P=window.__perf,X=D.g24,G=X.G24P,o={};const sk=P.p2Skip,p2=P.p2;const m0=D.manual;D.manual=false;
 const seq=(step,n)=>{let t=1e6,c=0;p2.lastDraw=-1e9;for(let k=0;k<n;k++){t+=step;if(!sk(t)){p2.lastDraw=t;c++;}}return +(c/(n*step/1000)).toFixed(1);};
 D.openMenu();o.menu60=seq(1000/60,600);o.menu120=seq(1000/120,1200);
 const vs0=G.vs,ok0=G.vsOK;G.vsOK=true;G.vs=1000/60;
 const i=D.LEVELS.findIndex(l=>l.key==='free');D.manual=true;D.openBrief(i);D.manual=false;o.brief=seq(1000/60,600);
 D.manual=true;D.startLevel(i);D.manual=false;o.run60=seq(1000/60,600);G.vs=1000/120;o.run120=seq(1000/120,1200);G.vs=1000/60;
 // 時鐘倒退（測試時鐘、回前景）時要馬上畫
 p2.lastDraw=5e6;o.backwards=!sk(1e6);
 G.vs=vs0;G.vsOK=ok0;D.manual=true;D.openMenu();D.manual=m0;return o;});
 ok('skip-menu20',S.menu60>=19&&S.menu60<=21&&S.menu120>=19&&S.menu120<=21,S);
 ok('skip-brief20',S.brief>=19&&S.brief<=21,S);
 ok('skip-run60',S.run60>=59&&S.run120>=59&&S.run120<=61,S);
 ok('skip-clockBack',S.backwards,S);}

// ---- 2 低耗電／過熱（量到 vsync 30 Hz）：畫質自動時至少 tier 1，恢復後下限回到 0；手動畫質不受影響 ----
if(want('saver')){const V=await ev(()=>{const D=window.__dojo,P=window.__perf,X=D.g24,G=X.G24P,QL=X.QL,o={};const vs0=G.vs,ok0=G.vsOK,q0=D.settings.quality;
 const i=D.LEVELS.findIndex(l=>l.key==='free');D.manual=true;D.openBrief(i);D.startLevel(i);D.settings.quality='auto';QL.floor=0;QL.apply(0);
 G.vsOK=true;G.vs=1000/30;P.p2Saver();o.hot={floor:QL.floor,lvl:QL.lvl,saver:P.p2.saver};
 G.vs=1000/60;P.p2Saver();o.cool={floor:QL.floor,lvl:QL.lvl,saver:P.p2.saver};
 QL.apply(0);D.settings.quality='high';G.vs=1000/30;P.p2Saver();o.manualHigh={floor:QL.floor,lvl:QL.lvl};
 D.settings.quality=q0;G.vs=vs0;G.vsOK=ok0;QL.floor=0;QL.apply(0);D.openMenu();return o;});
 ok('saver-hotFloor1',V.hot.floor===1&&V.hot.lvl>=1&&V.hot.saver,V);ok('saver-coolRelease',V.cool.floor===0&&!V.cool.saver,V);ok('saver-manualUntouched',V.manualHigh.floor===0&&V.manualHigh.lvl===0,V);}

// ---- 3 真的 rAF：選單、暫停每秒畫圖次數 ≤ 21（原本 30） ----
if(want('rate')){const n=async(ms)=>{await pg.waitForTimeout(600);const a=await ev(()=>[window.__perf.p2.draw,performance.now()]);await pg.waitForTimeout(ms);const b=await ev(()=>[window.__perf.p2.draw,performance.now(),window.__dojo.state()]);return{fps:+((b[0]-a[0])/((b[1]-a[1])/1000)).toFixed(1),st:b[2]};};
 await ev(()=>window.__dojo.openMenu());const m=await n(3000);
 await ev(()=>{const D=window.__dojo,i=D.LEVELS.findIndex(l=>l.key==='free');D.openBrief(i);D.startLevel(i);});await pg.waitForTimeout(3500);
 await ev(()=>document.getElementById('bPause').click());const p=await n(3000);await ev(()=>window.__dojo.openMenu());
 ok('rate-menu',m.st==='menu'&&m.fps>0&&m.fps<=21,m);ok('rate-pause',p.st==='pause'&&p.fps>0&&p.fps<=21,p);}

// ---- 4 陰影取樣快取：同一個畫面，快取和不快取逐像素一樣（時間凍結）；地形／路面的 shader 真的用到快取 ----
if(want('shadow')){for(const k of(process.env.SHLV||'karuizawa,start').split(',')){const R=await ev(k=>{const D=window.__dojo,V=window.__vis,lv=D.LEVELS.findIndex(l=>l.key===k);const q0=D.settings.quality;D.settings.quality='high';D.setTod('day');
  D.manual=true;D.openBrief(lv);D.startLevel(lv);D.teleport(D.totalLen()*0.35,30/3.6);for(let q=0;q<10;q++){D.runFrame(1/60,{thr:0.3,brk:0,steer:0});D.g24.carVis(1/60,performance.now());D.g24.camUpd(1/60);}
  // [1.4-LOOKB] 地面影子是分幀補算的（每次畫面最多 2.5 ms），同一畫面連畫幾次影子條數會變多：先一次算完，三次畫面才會一樣
  if(D.lb&&D.lb.all){D.lb.build();D.lb.all();}   // 畫質剛改成高畫質：先照新畫質重建一次（不然第一次畫面時才重建）
  const Rr=V.renderer,gl=Rr.getContext(),sc=V.scene,cam=V.camera;const pn=performance.now.bind(performance),T0=pn();performance.now=()=>T0;Rr.shadowMap.autoUpdate=false;Rr.shadowMap.needsUpdate=true;
  const grab=()=>{Rr.render(sc,cam);const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p;};
  // 用到快取的材質：看真的編出來、這張畫面真的在用的著色器裡有沒有 visShDir（[1.8.1] 原本比對 onBeforeCompile 的程式文字，外面多包一層〔路面 [1.8.1-FLICK]〕就認不出來，路面等於沒測到）
  grab();const mats=[],nm=[];{sc.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||mats.includes(m))return;const p=Rr.properties.get(m).currentProgram;if(!p||!/visShDir\(\s*directionalShadowMap/.test(gl.getShaderSource(p.fragmentShader)||''))return;mats.push(m);nm.push(m.type+(m.bumpMap?'+凹凸':'')+(m.envMap?'+反射':''));});}
  // A 和 C 設定一模一樣：兩張不同＝畫面本身還在變（分幀補算的東西剛好算到），這次比較不算、重拍，最多 6 次；A、B、C 要逐像素一樣的標準不變
  let used=0,dAB=0,dAC=0,mx=0,tries=0;const again=[];for(;tries<6;tries++){used=dAB=dAC=mx=0;grab();const a=grab();
  for(const m of mats){const ob=m.onBeforeCompile,key='t37nc'+m.id+'_'+tries;m.__t37=ob;m.onBeforeCompile=function(sh,r){ob.call(this,sh,r);if(/visShDir\(\s*directionalShadowMap/.test(sh.fragmentShader))used++;sh.fragmentShader=sh.fragmentShader.replace(/visShDir\(\s*directionalShadowMap/g,'getShadow( directionalShadowMap');};m.customProgramCacheKey=()=>key;m.needsUpdate=true;}
  grab();const b=grab();for(const m of mats){m.onBeforeCompile=m.__t37;delete m.__t37;delete m.customProgramCacheKey;m.needsUpdate=true;}grab();const c=grab();
  for(let j=0;j<a.length;j++){if(a[j]!==b[j]){dAB++;mx=Math.max(mx,Math.abs(a[j]-b[j]));}if(a[j]!==c[j])dAC++;}if(dAC===0)break;again.push(dAC);}
  performance.now=pn;Rr.shadowMap.autoUpdate=true;D.settings.quality=q0;D.openMenu();return{k,mats:mats.length,nm,used,again,shadow:Rr.shadowMap.enabled,dAB,mx,dAC,tries};},k);
 ok('shadow-same-'+k,R.used>0&&R.shadow&&R.dAC===0&&R.dAB===0,R);}}

// ---- 5 路人／動物模型在簡報頁閒置時先建好（開車中不再第一次建模） ----
// [1.4-OPT] 修偶爾誤報：預建走 requestIdleCallback（沒給 timeout）；無頭 Chromium 用軟體繪圖、機器忙的時候，簡報頁每張畫面都畫不完，
//   一直沒有「閒置」，30 秒內一種都沒建（have 0、ms 0）。iPhone 上一張只要幾毫秒，閒置時間很多，不是遊戲的問題。
//   測試裡把 requestIdleCallback 包一層、補上 timeout 1 秒（還是排在閒置時做，只是不會被餓死）；另外記下預建時的錯誤，失敗時看得到原因。
if(want('v23pre')){await ev(()=>{const D=window.__dojo;if(window.requestIdleCallback&&!window.__t37ric){const ric=window.requestIdleCallback.bind(window);window.__t37ric=1;window.requestIdleCallback=(cb,o)=>ric(cb,Object.assign({timeout:1000},o||{}));}
  D.openMenu();D.openBrief(D.LEVELS.findIndex(l=>l.key==='citysnow'));});
 let V=null;for(let k=0;k<60;k++){await pg.waitForTimeout(500);V=await ev(()=>{const T=window.__dojo.V23C.types,L=window.__perf.p2V23;const el=window.__errlog;return{have:L.filter(k=>T[k]).length,n:L.length,ms:+(window.__perf.p2.v23ms||0).toFixed(0),st:window.__dojo.state(),err:el&&el.buf?el.buf.filter(x=>/v23/.test(JSON.stringify(x))).slice(0,2):[]};});if(V.have===V.n)break;}
 await ev(()=>window.__dojo.openMenu());ok('v23pre-built',V.have===V.n&&V.st==='brief',V);}

ok('noPageErrors',errs.length===0,errs.slice(0,5));
await br.close();const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));})();
