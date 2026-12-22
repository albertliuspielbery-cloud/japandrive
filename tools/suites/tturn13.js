// [1.3-TURN] 直角路口：標誌／路面標示、路口四周街廓、提示卡的回歸測試（App 打包 app/www/index.html；先 python3 app/mkapp.py）
// 檢查（沖繩 okinawa、市區 city、交通規則 rules × 標準 off／高畫質 on／極高 ultra）：
//  1 建出來：路口數、標誌網格（所有畫質）、街廓網格（只有高畫質以上）、標準畫質只有標誌類碰撞盒
//  2 draw call：這段新網格這一幀實際畫的次數 ≤ 2
//  3 看得到＝撞得到：每個碰撞盒在路口附近都有效，而且同一個位置有畫得出來的網格（頂點在盒子範圍內、網格可見、在場景裡）；
//    每棟新房子只要車開得到（|d|≤30 且沒有牆）就一定有碰撞盒
//  4 撞得到：開向最近的一棟新房子／一根紅白柱 → 被擋住（不穿過），N5 記為 static
//  5 中途切到標準畫質：自己的樓房網格隱藏、碰撞一起拿掉；STREET2 房子照 STREET2 的規則（還畫著就還撞得到）
//  6 提示：追車視角距路口 150 m 出現「下一個路口」卡（有距離）、300 m 不出現、車內直拿不出現；100 m 前教練提示
//  7 沒有頁面錯誤
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/suites/tturn13.js   （LV=okinawa,city；HQS=off,on,ultra）
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,700));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris'});
const EXP={okinawa:1,city:2,rules:2,kyoto:3};   // [1.4-KYOTO] 京都：五条通右轉、嵯峨街道左轉、渡月橋北詰左轉
const HELP=`window.__tt={
 start(key,hq){const E=window.__ev,D=window.__dojo;D.manual=true;E("settings.hq='"+hq+"';HQL.drop=0;hqRefresh()");const i=D.LEVELS.findIndex(l=>l.key===key);D.openBrief(i);E('disposeWorld()');D.startLevel(i);
  for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});return E('hqLevel()');},
 at(s,d){const E=window.__ev;E('placeSim('+s+','+(d==null?1.5:d)+',0,0)');try{E('s2Frame()');}catch(e){}E('tnFrame()');for(let n=0;n<4;n++)E('updateCamera(1/60,false)');},
 inScene(m){const E=window.__ev,scene=E('scene');let p=m;while(p&&p!==scene){if(!p.visible)return false;p=p.parent;}return p===scene;},
 // 盒子範圍內的頂點數（高於地面 yMin）
 vin(m,B,yMin){const P=m.geometry.attributes.position.array;let n=0;for(let i=0;i<P.length;i+=3){if(P[i+1]<yMin)continue;const dx=P[i]-B.x,dz=P[i+2]-B.z,a=dx*B.fx+dz*B.fz,b=dx*B.lx+dz*B.lz;if(Math.abs(a)<=B.hl+.2&&Math.abs(b)<=B.hw+.2)n++;}return n;},
 meshFor(B){const E=window.__ev,TN=E('TN'),S2=E('S2');if(B.tn==='all')return TN.sgn;if(B.tn==='own')return TN.hqm;return S2.meshes.find(m=>m.userData.s2&&m.userData.s2.s0===B.ck*S2.CH)||null;},
 check(){const E=window.__ev,TN=E('TN'),on=E('tnBoxOn');const bad=[];let n=0;
  for(const J of TN.J){this.at(J.s-6);for(const B of TN.boxes){if(Math.hypot(B.x-J.P(J.R,0).x,B.z-J.P(J.R,0).z)>260)continue;n++;const m=this.meshFor(B),act=on(B);
    const vis=!!(m&&this.inScene(m)),cnt=m?this.vin(m,B,J.y+(B.kind==='pole'?.3:.8)):0;
    if(!act)bad.push(B.tn+':inactive@'+Math.round(B.x)+','+Math.round(B.z));if(!vis)bad.push(B.tn+':meshHidden');if(cnt<4)bad.push(B.tn+':noVerts'+cnt+'@'+Math.round(B.x)+','+Math.round(B.z));}}
  return{n,bad:bad.slice(0,12),nb:bad.length};},
 reach(){const E=window.__ev,TN=E('TN'),r30=E('tnReach30');const bad=[];let n=0,rn=0;
  for(const h of TN.dbg){if(h[0]!=='house')continue;n++;const x=h[2],z=h[3];const l=E('locate('+x+','+z+','+Math.round(TN.J[0].s)+')');let r=false;
   for(const[a,b]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const q=E('locate('+(x+a)+','+(z+b)+','+Math.round(l.s)+')');if(r30(q.s,q.d))r=true;}
   if(!r)continue;rn++;if(!TN.boxes.some(B=>Math.hypot(B.x-x,B.z-z)<1))bad.push(h.join(':'));}return{n,rn,bad};},
 calls(){const E=window.__ev,R=E('renderer'),scene=E('scene'),camera=E('camera'),TN=E('TN');camera.updateMatrixWorld(true);const ms=[TN.sgn,TN.hqm].filter(Boolean);let n=0;
  const seen=new Set();for(const m of ms)m.onBeforeRender=function(){seen.add(this.uuid);};R.render(scene,camera);for(const m of ms)m.onBeforeRender=function(){};return seen.size;},
 // 開向盒子 B：從盒子中心反方向 6 m＋半徑處出發，朝盒子中心開
 drive(B){const E=window.__ev,D=window.__dojo,TN=E('TN'),J=TN.J[0];E('window.__oo=window.__oo||openOff;openOff=()=>false');const c=J.P(J.R,0);let ux=B.x-c.x,uz=B.z-c.z;const L0=Math.hypot(ux,uz)||1;ux/=L0;uz/=L0;
  if(B.kind!=='pole'){let best=null;const r30=E('tnReach30');for(const sg of[1,-1]){const vx=B.lx*sg,vz=B.lz*sg;let okp=true,dd=0;for(let k=B.hw+.3;k<=B.hw+6.01;k+=.5){const q=E('locate('+(B.x+vx*k)+','+(B.z+vz*k)+','+Math.round(J.s)+')');if(!r30(q.s,q.d)){okp=false;break;}dd=Math.abs(q.d);}
   if(okp&&(!best||dd<best.d))best={d:dd,vx,vz};}if(!best)return{skip:1};ux=-best.vx;uz=-best.vz;}   // 從房子正面（車開得到的那一側）開過去
  const dist=(B.kind==='pole'?.06:(Math.abs(ux*B.lx+uz*B.lz)>.9?B.hw:Math.max(B.hl,B.hw)))+6,x=B.x-ux*dist,z=B.z-uz*dist,l=E('locate('+x+','+z+','+Math.round(J.s)+')'),p=E('posAt('+l.s+','+l.d+')');const psi=Math.atan2(ux,uz);
  E('placeSim('+l.s+','+l.d+','+(psi-p.h)+','+(12/3.6)+')');E('sim.x='+x+';sim.z='+z);E('N5.lastHit=null');let minD=1e9;
  for(let i=0;i<300&&D.state()==='run';i++){D.runFrame(1/60,{thr:.25,brk:0,steer:0});const s=E('sim');const dx=s.x-B.x,dz=s.z-B.z;minD=Math.min(minD,Math.hypot(dx,dz));}
  const r={why:E('sim.crashKind||""'),minD:+minD.toFixed(2),need:+(B.kind==='pole'?.6:B.hw).toFixed(2),hit:E('N5.lastHit?N5.lastHit.kind:null'),st:D.state()};E('openOff=window.__oo');return r;},
 hud(){const E=window.__ev,D=window.__dojo,TN=E('TN'),J=TN.J[0];const q=s=>{this.at(s);E('state="run"');E('tnFrame()');const e=document.getElementById('tnTurn');return e&&!e.hidden?e.textContent:null;};
  E('visSetView(false)');const a=q(J.s-150),b=q(J.s-300);E('visSetView(true)');E('N1V.hudOn=true');const c=q(J.s-150);E('visSetView(false)');
  E('coachUntil=0;coachPri=0;TN.said={}');E('placeSim('+(J.s-125)+',1.5,0,'+(30/3.6)+')');let said=null;for(let i=0;i<400&&E('sim.s')<J.s-70;i++){D.runFrame(1/60,{thr:.2,brk:0,steer:0});if(!/100 m/.test(E('coachText')||''))E('coachUntil=0');E('tnFrame()');const t=E('coachText');if(/100 m/.test(t||''))said=t;}
  return{a,b,c,said};}};`;
(async()=>{const {br,pg,errs}=await open(393,852,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','out');}`});
 await pg.evaluate(h=>window.__ev(h),HELP);
 const LV=(process.env.LV||'okinawa,city,rules').split(','),HQS=(process.env.HQS||'off,on,ultra').split(',');
 for(const key of LV)for(const hq of HQS){
  const r=await pg.evaluate(([key,hq])=>{const E=window.__ev,T=window.__tt;const lvl=T.start(key,hq);const TN=E('TN');const J=TN.J[0];
   const st=TN.stats,srcs={};for(const B of TN.boxes)srcs[B.tn]=(srcs[B.tn]||0)+1;
   const sgn=!!(TN.sgn&&T.inScene(TN.sgn)),hqm=!!(TN.hqm&&TN.hqm.parent);T.at(J.s-50);const dc=T.calls();
   const ck=T.check(),rc=T.reach();const fx=!!(window.__dojo.fx&&window.__dojo.fx.FX.town[key]);return{lvl,J:TN.J.length,st,srcs,sgn,hqm,dc,ck,rc,fx};},[key,hq]);
  // [1.4.1-FIX] 沖繩（FX.town）標準畫質也建街廓（使用者核准）：標準畫質時 hqm 要有、房子的碰撞盒是 'own'（[1.4.1-WARM] 市區、交通規則也是）
  ok(`${key} ${hq} built`,r.J===EXP[key]&&r.sgn&&(r.lvl>=1||r.fx?r.hqm:!r.hqm)&&(r.lvl>=1||r.fx||Object.keys(r.srcs).every(k=>k==='all')),{lvl:r.lvl,J:r.J,st:r.st,srcs:r.srcs,hqm:r.hqm,fx:r.fx});
  ok(`${key} ${hq} drawcalls<=2`,r.dc<=2,{dc:r.dc});
  ok(`${key} ${hq} collide=visible`,r.ck.nb===0&&(r.ck.n>0||(r.lvl===0&&!r.fx)),r.ck);   // [1.4.1-WARM] 標準畫質有補街廓（FX.town：沖繩、市區、交通規則）就要有碰撞盒
  ok(`${key} ${hq} reachable→box`,!r.rc.bad.length,r.rc);
  if(hq!=='off'){
   const d=await pg.evaluate(([key,hq])=>{const E=window.__ev,T=window.__tt;T.start(key,hq);const TN=E('TN'),J=TN.J[0],c=J.P(J.R,0);
    const pick=k=>TN.boxes.filter(B=>B.kind===k&&E('tnBoxOn')(B)).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));
    const out={tries:0};for(const B of pick('big')){T.start(key,hq);T.at(J.s-6);const q=T.drive(B);if(q.skip)continue;out.big=q;out.bigSrc=B.tn;if(q.hit||++out.tries>=4)break;}   // 斜著放車時偶爾先判「打轉」結束（跟碰撞無關）→ 換下一棟
    T.start(key,hq);const P=pick('pole')[0];if(P){T.at(J.s-6);out.pole=T.drive(P);}return out;},[key,hq]);
   ok(`${key} ${hq} house blocks`,d.big&&d.big.hit==='static'&&d.big.minD>=d.big.need-0.05,d);
   if(d.pole)ok(`${key} ${hq} pole blocks`,d.pole.hit==='static'&&d.pole.minD>=0.5,d.pole);
   // 中途切到標準畫質
   const m=await pg.evaluate(([key,hq])=>{const E=window.__ev,T=window.__tt,D=window.__dojo;T.start(key,hq);const TN=E('TN'),J=TN.J[0];E("hqSetLevel('off')");D.runFrame(1/60,{thr:0,brk:1,steer:0});T.at(J.s-6);
    const own=TN.boxes.filter(B=>B.tn==='own'),hv=!!(TN.hqm&&T.inScene(TN.hqm)),ck=T.check();return{own:own.length,ownOn:own.filter(B=>E('tnBoxOn')(B)).length,hqmVis:hv,ck};},[key,hq]);
   const ownBad=m.ck.bad.filter(x=>!/^own:/.test(x));
   ok(`${key} ${hq}→off consistent`,!m.hqmVis&&m.ownOn===0&&!ownBad.length,m);}
  if(hq==='on'){const h=await pg.evaluate(key=>{const T=window.__tt;T.start(key,'on');return T.hud();},key);
   ok(`${key} hud card`,h.a&&/\d+ m/.test(h.a)&&!h.b&&!h.c&&h.said,h);}}
 ok('no page errors',!errs.length,errs.slice(0,5));
 const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.map(x=>x[0]).join(' | '));
 await br.close();})();
