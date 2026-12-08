// [1.4-MOVE] 會動的東西：火車、腳踏車、人力車、車影
// 檢查（三種畫質）：
//  train  規則關（2 節）、京都（1 節）：火車經過平交道時每幀「畫的車身＝碰撞」——車身網格的範圍跟碰撞盒一樣、京都只有 1 節時第 2 節的位置撞不到、
//         車身上一點撞得到；平交道規則照舊（警報、柵欄、火車出現的時間）；draw call：火車 2 個（＋高畫質光暈 1）、標準約 1.1k 三角形
//  bike   京都 3 台、富士 1 台、規則關左轉：每台代理（碰撞用）都有一台畫在同一個位置、代理本身不畫（layers 31）、會踩（曲柄角度在變）
//  rick   人力車：車身＋車夫都在碰撞盒裡（車夫是人形系統的代理，會畫）、模型的範圍不超出盒子
//  shadow 京都公車：白天 QL0 25 m 內真陰影（車身 1 個網格投影、暗影藏起來）、QL1 太陽方向地面影子、夜裡暗影
// 用法：node tools/suites/tmove14.js（用 App 打包；先 python3 app/mkapp.py）。ONLY=train,bike,rick,shadow、HQS=off,on,ultra
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,600));};
const ONLY=(process.env.ONLY||'train,bike,rick,shadow').split(','),HQS=(process.env.HQS||'off,on,ultra').split(',');
(async()=>{const {br,pg,errs}=await open(390,844,1);
 const lib=`const D=window.__dojo,E=window.__ev,M=D.mv;D.manual=true;const start=(k,hq)=>{E("settings.hq='"+hq+"';HQL.drop=0;hqRefresh()");const i=D.LEVELS.findIndex(l=>l.key===k);D.openBrief(i);D.startLevel(i);};
  const frame=(inp)=>{D.runFrame(1/30,inp||D.coachPolicy());E('updateCarVisual(1/30,performance.now());if(TR.on)trafficVisual(1/30);visFrame()');};`;
 for(const hq of HQS){
  if(ONLY.includes('train'))for(const key of['rules','kyoto']){const r=await pg.evaluate(new Function('a',lib+`const [key,hq]=a;start(key,hq);const X=key==='rules'?360:E('KY_EV.RAIL');
    D.teleport(X-60,25/3.6);let seen=0,bad=[],ghost=0,hit=0,maxT=0,box=null,cars=0,tris=0,calls=null,gateOK=true,t=0;
    for(let i=0;i<30*24&&D.state()==='run';i++){frame();t+=1/30;const tr=E('GN.train'),T=M.MV.tr;if(!tr.visible)continue;seen++;
     const g=T.mesh.geometry;if(!box){g.computeBoundingBox();box=[g.boundingBox.min.z,g.boundingBox.max.z,g.boundingBox.max.x].map(v=>+v.toFixed(2));cars=T.cars.length;tris=g.attributes.position.count/3;}
     for(const m of M.ghost(80))bad.push(m);
     // 碰撞＝看得到的車身：車身上的點撞得到；京都第 2 節（原本的 +10 m）撞不到
     const f=[Math.sin(tr.rotation.y),Math.cos(tr.rotation.y)],p=tr.position;
     const hitAt=(k)=>E('gameNpcHit')(tr,.5,.5,p.x+f[0]*k,p.z+f[1]*k,tr.rotation.y);
     const sim=E('sim'),sv={x:sim.x,z:sim.z,psi:sim.psi};const put=(k)=>{sim.x=p.x+f[0]*k;sim.z=p.z+f[1]*k;};
     put(T.cars[0].zc);if(E('gameNpcHit')(tr,9.75,1.45,p.x,p.z,tr.rotation.y))hit++;
     if(key==='kyoto'){put(17);if(E('gameNpcHit')(tr,9.75,1.45,p.x+f[0]*10,p.z+f[1]*10,tr.rotation.y))ghost++;}
     sim.x=sv.x;sim.z=sv.z;
     const dc=Math.abs((p.x-E('posAt')(X+4.5,0).x)*f[0]+(p.z-E('posAt')(X+4.5,0).z)*f[1]);if(calls==null&&dc<3){E('updateCamera(1/30,false)');E('renderer.info.autoReset=false;renderer.info.reset()');let c=0;const fn=function(){c++;};T.mesh.onBeforeRender=fn;T.blob.onBeforeRender=fn;if(T.glow)T.glow.onBeforeRender=fn;E('renderer.render(scene,camera)');E('renderer.info.autoReset=true');calls=c;T.mesh.onBeforeRender=T.blob.onBeforeRender=function(){};if(T.glow)T.glow.onBeforeRender=function(){};}
     maxT=Math.max(maxT,t);}
    const sp=D.GRU.spots.find(q=>q.k==='rail'&&Math.abs(q.s-X)<1);return{seen,bad:[...new Set(bad)].slice(0,5),ghost,hit,box,cars,tris,calls,state:D.state(),alarmDone:sp&&sp.st.alarmDone,kind:M.MV.tr&&M.MV.tr.kind};`),[key,hq]);
   const L=key==='rules'?[-19.75,19.75]:[-7,7];
   ok(`train ${key} ${hq}`,r.seen>60&&!r.bad.length&&r.ghost===0&&r.hit===r.seen&&Math.abs(r.box[0]-L[0])<.35&&Math.abs(r.box[1]-L[1])<.35&&r.cars===(key==='rules'?2:1)&&r.kind===(key==='rules'?'emu':'tram')&&r.calls>=1&&r.calls<=(hq==='off'?2:3)&&(hq!=='off'||r.tris<1300),r);}
  if(ONLY.includes('bike')){
   for(const[key,setup]of[['kyoto',"D.teleport(688,18/3.6);frame();for(const n of L._st.npc){if(n.id==='kyc2'){n.s=712;n.d=2.05;n.ph='ride';n.hide=0;}if(n.id==='kyc3'){n.s=712.6;n.d=1.2;n.ph='ride';n.hide=0;}if(n.id==='kyc1'){n.s=742;n.d=-2.05;n.ph='ride';n.hide=0;}}"],
     ['fuji',"const E2=L.fj;D.teleport(E2.CYC-40,30/3.6);"],['rules',"const sp=D.GRU.spots.find(q=>q.k==='lturn');D.teleport(sp.s-60,25/3.6);"]]){
    const r=await pg.evaluate(new Function('a',lib+`const [key,hq,setup]=a;start(key,hq);const L=D.LEVELS.find(l=>l.key===key);eval(setup);let seen=0,maxN=0,bad=[],drawnLayer=0,crank=[];
     for(let i=0;i<30*14&&D.state()==='run';i++){frame();const S=M.MV.bk;if(!S)continue;const n=S.im.visible?S.im.count:0;maxN=Math.max(maxN,n);if(n)seen++;for(const m of M.ghost(80))bad.push(m);
      for(const e of S.drawn||[]){let p=e.o;e.o.traverse(m=>{if(m.isMesh&&m.layers.mask!==(1<<31))drawnLayer++;});}
      if(n)crank.push(+E('MV.bkI.iBk').getY(0).toFixed(2));}
     return{seen,maxN,bad:[...new Set(bad)].slice(0,5),drawnLayer,crankVar:new Set(crank).size,state:D.state(),tris:M.MV.bk&&M.MV.bk.im.geometry.userData.tris};`),[key,hq,setup]);
    const want=key==='kyoto'?3:1;ok(`bike ${key} ${hq}`,r.seen>20&&r.maxN>=want&&!r.bad.length&&r.drawnLayer===0&&r.crankVar>5&&(hq!=='off'||r.tris<800),r);}}
  if(ONLY.includes('rick')){const r=await pg.evaluate(new Function('a',lib+`const [hq]=a;start('kyoto',hq);D.teleport(1930,10/3.6);let seen=0,out=0,maxOff=0,pv=0;
    for(let i=0;i<30*10&&D.state()==='run';i++){frame({thr:0,brk:1,steer:0});const K=M.MV.rk;if(!K||!K.o.visible)continue;seen++;
     const o=K.o;o.updateWorldMatrix(true,false);const inv=o.matrixWorld.clone().invert();
     // 碰撞盒（模型座標）：x 從 -2.35 到 0.97、z ±0.68
     const g=o.geometry;g.computeBoundingBox();const bb=g.boundingBox;if(bb.min.x<-2.36||bb.max.x>.98||bb.max.z>.69||bb.min.z<-.69)out++;
     if(K.p&&K.p.visible){pv++;const q=K.p.position.clone().applyMatrix4(inv);maxOff=Math.max(maxOff,-(q.x-.23),Math.abs(q.z)+.25);if(q.x-.23<-2.36||Math.abs(q.z)+.25>.69)out++;}}
    return{seen,pv,out,maxOff:+maxOff.toFixed(2),tris:M.MV.rk&&M.MV.rk.o.geometry.attributes.position.count/3,state:D.state()};`),[hq]);
   ok(`rick ${hq}`,r.seen>50&&r.pv>50&&r.out===0,r);}
  if(ONLY.includes('shadow')&&hq!=='ultra'){const r=await pg.evaluate(new Function('a',lib+`const [hq]=a;const out={};for(const[ql,tod]of[[0,'day'],[1,'day'],[0,'night']]){E('QL.apply(0);QL.floor=0');const lv=D.LEVELS.find(l=>l.key==='kyoto');const t0=lv.tod;lv.tod=tod;start('kyoto',hq);lv.tod=t0;E('QL.apply('+ql+');QL.cool=1e9;QL.sample=function(){}');
    D.teleport(272,8/3.6);for(let i=0;i<40;i++)frame({thr:0,brk:1,steer:0});const o=E('VIS3.objs.kyb1'),ci=o.userData.visCast,sh=E('SHD13.map').get(o);
    out[ql+tod]={m13:ci&&ci.m13,cast:ci&&ci.cast.length,castOn:ci&&ci.cast.filter(m=>m.castShadow).length,blob:ci&&ci.blob&&ci.blob.visible,sun:!!(sh&&sh.visible)};}E('QL.apply(0);QL.floor=0');return out;`),[hq]);
   const a=r['0day'],b=r['1day'],c=r['0night'];ok(`shadow bus ${hq}`,a.m13==='real'&&a.cast===1&&a.castOn===1&&!a.blob&&b.m13==='sun'&&b.sun&&!b.blob&&c.m13==='blob'&&c.blob,r);}
 }
 ok('no page errors',!errs.length,errs.slice(0,5));
 const nf=res.filter(r=>!r[1]).length;console.log(`tmove14: ${res.length-nf}/${res.length} PASS`);await br.close();process.exit(nf?1:0);})();
