// v12: 止まれ判定、除雪／撒鹽路面、清晨橋面、文字修正、個人化字詞、關於頁
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2500);
const out=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const R={};const KMH=3.6;const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const idx=k=>D.LEVELS.findIndex(l=>l.key===k),RL=idx('rules');
 // ---- D12 止まれ
 const stopTest=(hold,overshoot)=>{D.startLevel(RL);D.teleport(740,20/KMH);const sp=D.GRU.spots.filter(x=>x.k==='stop')[1],X=sp.s;const s=D.sim;let t=0,held=0,phase=0,minK=99,mx=0,stopAt=null;
  while(D.state()==='run'&&t<60&&s.s<X+30){const fb=s.s+D.carCorners()[0],tgt=X-0.8+overshoot;const a=D.posAt(s.s+8,1.5);const steer=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2));const v=s.speed*KMH;let inp;
   if(phase===0){inp=fb<tgt-1.2?{thr:v<10?0.25:0,brk:v>12?0.3:0,steer,analog:true,steerAnalog:true}:{thr:0,brk:1,steer,analog:true,steerAnalog:true};if(s.speed<0.01&&fb>tgt-4){phase=1;stopAt=+(fb-X).toFixed(2);}}
   else if(phase===1){inp={thr:0,brk:1,steer,analog:true,steerAnalog:true};held+=1/60;if(held>=hold)phase=2;}
   else inp={thr:0.5,brk:0,steer,analog:true,steerAnalog:true};
   if(Math.abs(fb-X)<4)minK=Math.min(minK,v);D.runFrame(1/60,inp);t+=1/60;mx=Math.max(mx,sp.st.stopAcc||0);}
  const fbEnd=s.s;return{hold,overshootM:overshoot,stopped:sp.st.stopped,maxStopAcc:+mx.toFixed(2),noseVsLine:stopAt,viol:D.GRU.v.filter(v=>v.k==='stop').map(v=>v.txt)};};
 R.stop_hold0_2=stopTest(0.2,0);R.stop_hold0_6=stopTest(0.6,0);R.stop_hold1_3=stopTest(1.3,0);R.stop_nosePast=stopTest(2.0,1.25);
 R.ruleText=D.LEVELS[RL].tips?undefined:undefined;
 // ---- E3 除雪／撒鹽
 const kz=D.LEVELS[idx('karuizawa')];D.startLevel(idx('karuizawa'));const T=D.gameTruckSpawn('plow',1500);T.v=5;
 const plow={};for(const k of['snow','fresh','slush','ice','black','mirror','dry','wet','mixed','hardsnow'])plow[k]=D.gameTruckSurf(k,1450,D.L());R.plowBehind=plow;
 const T2=D.gameTruckSpawn('salt',1500);T2.v=5;const salt={};for(const[k,ds]of[['snow',50],['ice',50],['black',50],['mirror',50],['snow',600],['ice',600],['dry',50]])salt[k+'@'+ds+'m後('+Math.round(ds/5)+'s)']=D.gameTruckSurf(k,1500-ds,D.L());R.saltBehind=salt;
 R.mu={plowed:D.SURF.plowed.s+'/'+D.SURF.plowed.su,slush:D.SURF.slush.s+'/'+D.SURF.slush.su,thinice:D.SURF.thinice.s+'/'+D.SURF.thinice.su,snow:D.SURF.snow.s+'/'+D.SURF.snow.su};
 // ---- D9 橋面
 const bl=D.LEVELS[idx('bridge')];const b0=(D.L(),null);D.setTod('dawn');const br={};const fake={todDay:true,key:'x',shade:[],bridges:undefined};
 const onBr=s=>true;const o0=D.todKey('day');for(const t of['dawn','dusk','night','day']){D.todKey(t);const row={};D.setL(idx('karuizawa'));const L=D.L();const bs=(L.bridges||[]).length?L.bridges[0][0]+2:null;
  for(const k of['dry','wet','snow','slush'])row[k]=bs!=null?D.surfAdjust(k,bs,0,L):'-';br[t]=row;}R.bridgeByTod=br;D.todKey(o0);
 // ---- 文字
 const book=D.BOOK.map(c=>c[1].join(' ')).join(' ');R.text={E1:/有中央線的一般道路/.test(book)&&/2026 年 9 月起/.test(book)&&/部分路段/.test(book),D11:(()=>{const s0=D.settings.season;D.settings.season='winter';D.g20Check();const t=/夏天的 3 倍以上/.test(document.getElementById('menu').innerText);D.settings.season=s0;D.g20Check();return t;})(),D14:/上下客，或 5 分鐘內的裝卸貨可以/.test(book),   /* v20：行前清單依季節；駐車禁止上下客不限 5 分鐘 */plowSalt:/刮不掉冰/.test(book)&&/先變成雪泥/.test(book),E6:/文獻常見 0\.1–0\.2/.test(document.getElementById('menu').innerText)};
 // runtime personal words in all level strings + DOM
 const TERMS=['使用者','三家人','家人','你的行程','你這趟','這趟','12 月','12月','17–21','三家'];const strs=[];for(const lv of D.LEVELS)for(const k of['name','short','scene','goal','tag'])if(typeof lv[k]==='string')strs.push(lv[k]);for(const lv of D.LEVELS)for(const k of['tips'])if(Array.isArray(lv[k]))strs.push(...lv[k]);
 D.openMenu();strs.push(document.body.innerText);const hit=[];for(const t of TERMS)for(const s of strs)if(s.includes(t)){hit.push(t);break;}R.personalWordsRuntime={terms:TERMS,hits:hit};
 // about
 R.about={version:D.GAME_VERSION,menuBtn:!!document.getElementById('gmAboutBtn'),footer:(document.querySelector('#menu .gm-foot')||{}).innerText};
 return R;});
for(const k in out)console.log(k.padEnd(18),JSON.stringify(out[k]));console.log('errs',errs);await br.close();})();
