// [1.2.1-GHOST] 「幽靈車」回歸測試：看不見卻撞得到的車
// 使用者回報（1.2.1 build，札幌／美瑛類路線）：跟在撒鹽車後面，前方突然冒出一台車、撞上。原因：除雪車／撒鹽車不看前車，
// 直接穿過紅燈前停著的車（或在平交道前等的車流），那台車被大車車身包住看不到，大車開走才在眼前出現。
// 檢查：
//  1 路線三關（美瑛、札幌、輕井澤）× 標準／高畫質／極高：大車排在紅燈前車後面、不重疊；玩家跟著大車不會撞上看不見的車；前車綠燈起步後大車照常開走；
//    前車開遠被藏起來後「重來」同一關：前車回到路口而且看得到（這是使用者遇到的幽靈車：位置放回去了卻還是隱形）
//  2 全部關卡 × 每個畫質（開到一半切換畫質）：玩家 60 m 內每台撞得到的車都畫得出來（整條父節點可見、在場景裡、有網格、畫的位置就是碰撞的位置、沒有被別台車包住）
// 用法：node tools/suites/tghost.js（用 App 打包 app/www/index.html；先 python3 app/mkapp.py）。LV=biei,free 只跑部分關卡
const fs=require('fs');process.chdir(__dirname+'/../work');
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,500));};
const CHK=`window.__gchk=function(R){const out=[];const sc=scene,veh=[];
 const rend=(o)=>{let p=o,k=0;while(p){if(!p.visible)return 'hidden'+(k?'@parent'+k+(p===world?'(world)':''):'');k++;if(p===sc)break;p=p.parent;}if(p!==sc)return 'notInScene';
   let ok=0;o.traverse(q=>{if(!q.isMesh||(q.isInstancedMesh&&q.count===0))return;let a=q,v=true;while(a&&a!==o){if(!a.visible)v=false;a=a.parent;}if(!v)return;const m=q.material;if(!m||m.visible===false||(m.transparent&&m.opacity<.3))return;const g=q.geometry,pa=g&&g.attributes.position;if(!pa||pa.count<24||g.drawRange.count===0)return;if(typeof shadowGeo!=='undefined'&&g===shadowGeo)return;ok++;});return ok?'':'noMesh';};
 const chk=(name,o,x,z,s,d,half)=>{veh.push({name,s,d,half});const dx=x-sim.x,dz=z-sim.z;if(dx*dx+dz*dz>R*R)return;if(!o){out.push(name+':noObj');return;}let r=rend(o);
   if(!r){o.updateMatrixWorld(true);const w=new THREE.Vector3();o.getWorldPosition(w);const e=Math.hypot(w.x-x,w.z-z);if(e>2)r='drawnAt+'+e.toFixed(1)+'m';}if(r)out.push(name+':'+r);};
 if(TR.built)for(const t of TR.cars)if(t.active){const d=t.d==null?(t.dir>0?LANE:-LANE):t.d,p=posAt(clamp(t.s,0,totalLen-1),d);chk('TR:'+t.type,t.obj,p.x,p.z,t.s,d,t.half);}
 if(GT.truck&&GT.truck.active){const T=GT.truck,p=posAt(T.s,T.d);chk('GT:'+T.kind,T.obj,p.x,p.z,T.s,T.d,T.half);}
 if(L&&L.obstacle&&obstacleObj&&(L.obstacle.trigger===0||(L._st&&L._st.trig))&&!(L._st&&L._st.deerHit)){const g=obstacleObj,o=L.obstacle;if(g.position.x<1e5&&o.s<1e8){const D=g.userData.dims;chk('OBS:'+o.kind,g,g.position.x,g.position.z,o.s,o.d??LANE,D?D.len/2:2.2);}}
 if(L&&L.visLv&&L._st&&L._st.npc)for(const n of L._st.npc){if(n.hide||n.kind==='ped')continue;const P=visNpcPose(n);chk('V3:'+n.id,VIS3.objs[n.id],P.x,P.z,null,null,0);}
 // [1.4-MOVE] 腳踏車（instanced，代理不畫）、火車：看得到的代理都畫在同一個位置、火車碰撞盒＝車身
 if(window.__dojo.mv)for(const x of window.__dojo.mv.ghost(R))out.push(x);
 // 被別台車包住（同車道、車身前後重疊）＝畫了也看不到
 for(const a of veh)for(const b of veh){if(a===b||a.s==null||b.s==null)continue;if(Math.abs(a.s-sim.s)>R)continue;if(Math.abs(a.d-b.d)<1.6&&Math.abs(a.s-b.s)<a.half+b.half-0.5&&a.name<b.name)out.push(a.name+':overlaps:'+b.name);}
 return out;}`;
(async()=>{const {br,pg,errs}=await open(390,844,1);await pg.evaluate(c=>window.__ev(c),CHK);
 const only=(process.env.LV||'').split(',').filter(Boolean);
 // ---- 1 路線：大車遇到紅燈前停著的車 ----
 for(const key of ['biei','sapporo','karuizawa'])for(const hq of ['off','on','ultra']){if(only.length&&!only.includes(key))continue;
  const r=await pg.evaluate(([key,hq])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===key);D.openBrief(idx);D.startLevel(idx);
   const os=E('L.obstacle.s');D.g22.placeSim(os-75,1.5,22/3.6,0);E(`gameTruckSpawn('salt',${os}-45);GT.truck.v=20/3.6;for(const t of TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}`);
   const bad={};let minGap=99,green=false,passed=false,t=0;
   for(let i=0;i<1800&&D.state()==='run';i++){const c=D.sim,T=E('GT.truck');const tg=T&&T.active?T.s-T.half-(c.s+2.3):99;const og=E('L.obstacle.s')-2.3-(c.s+2.3);const g=Math.min(tg,og);
    D.runFrame(1/30,{thr:g>14&&c.speed<6?0.25:0,brk:g<9?0.7:0,steer:0});E('updateCarVisual(1/30,performance.now());if(TR.on)trafficVisual(1/30)');t+=1/30;
    if(i%30===0)E('updateCamera(1/30,false);renderer.render(scene,camera)');
    const o=E('L.obstacle.s');if(T&&T.active&&o<1e8)minGap=Math.min(minGap,o-2.2-(T.s+T.half));if(E('L._st.green'))green=true;if(green&&T&&T.active&&T.s-T.half>os+2.2&&T.v>3)passed=true;
    if(i%3===0)for(const x of E('__gchk(60)'))bad[x]=(bad[x]||0)+1;}
   const lr=D.state()!=='run'?D.lastResult():null;const hid=E('!obstacleObj.visible&&L.obstacle.s>=1e8');
   // 重來（同一關、不重建世界）：前車回到路口，而且要看得到
   D.startLevel(idx);D.runFrame(1/30,{thr:0,brk:1,steer:0});const re={vis:E('obstacleObj.visible'),s:+E('L.obstacle.s').toFixed(1),home:+E('Math.hypot(obstacleObj.position.x-obstacleObj.userData.home.x,obstacleObj.position.z-obstacleObj.userData.home.z)').toFixed(2)};
   D.g22.placeSim(os-40,1.5,0,0);D.runFrame(1/30,{thr:0,brk:1,steer:0});re.chk=E('__gchk(60)');return{bad,hid,re,minGap:+minGap.toFixed(2),green,passed,state:D.state(),title:lr&&lr.title,t:+t.toFixed(1),pend:E('L._st.pend?L._st.pend.reason:null')};},[key,hq]);
  ok(`route ${key} ${hq}`,r.hid&&r.re.vis&&r.re.home<0.5&&!r.re.chk.length&&!Object.keys(r.bad).length&&r.minGap>0.5&&r.green&&r.passed&&r.state==='run'&&!r.pend,r);}
 // ---- 2 全部關卡 × 畫質（中途切換） ----
 const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
 const plan=[['off','ultra'],['on','off'],['ultra','on']];
 for(const key of keys){if(only.length&&!only.includes(key))continue;const out={};let pass=true;
  for(const[q0,q1]of plan){const r=await pg.evaluate(([key,q0,q1])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${q0}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===key);
    try{D.openBrief(idx);D.startLevel(idx);}catch(e){return{err:String(e)};}const bad={};let n=0;
    for(let i=0;i<300&&D.state()==='run';i++){if(i===150){E(`hqSetLevel('${q1}')`);}let inp;try{inp=E('coachPolicy()');}catch(e){inp={thr:.25,brk:0,steer:0};}
     D.runFrame(1/30,inp);E('updateCarVisual(1/30,performance.now());if(TR.on)trafficVisual(1/30)');if(i%50===0||i===151)E('updateCamera(1/30,false);renderer.render(scene,camera)');
     if(i%3===0){n++;for(const x of E('__gchk(60)'))bad[x]=(bad[x]||0)+1;}}
    return{bad,n,lvl:E('hqLevel()')};},[key,q0,q1]);
   out[q0+'>'+q1]=r;if(r.err||Object.keys(r.bad).length)pass=false;}
  ok('level '+key,pass,pass?Object.values(out).map(r=>r.n).join('/'):out);}
 ok('no page errors',!errs.length,errs.slice(0,5));
 const nf=res.filter(r=>!r[1]).length;console.log(`tghost: ${res.length-nf}/${res.length} PASS`);await br.close();process.exit(nf?1:0);})();
