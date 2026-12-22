// [1.7-FORK] 岔路核心：兩個關卡的每個分支——牆的位置＝畫面（邊界內 0.2 m 沒牆、外 0.2 m 有牆；往下打射線：裡面打到柏油／標線，外面不是柏油）、
// 分支裡路面是柏油不是路肩、開進支路撞牆會擋住（不穿過）、在支路裡不會被判「衝出路面」或「打轉」、原本的房子／樹／電線桿不會留在分支上；三種畫質都建得起來
// 用法：python3 app/mkapp.py && node tools/suites/tfork17.js   ONLY=wall,ray,drive,clear,light,replay,hq  LV=icmiss17,jnav17
const T=require('../p17c/tlib');const {ok}=T;const ONLY=(process.env.ONLY||'wall,ray,drive,clear,light,replay,hq').split(',');const want=k=>ONLY.includes(k);const LVS=(process.env.LV||'icmiss17,jnav17').split(',');
(async()=>{const {pg,errs,ctx}=await T.page({hq:'on'});
 for(const key of LVS){
  await pg.evaluate(key=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);Ev('cd=0');Ev('L.__t17=L.__t17||L.tick;L.tick=function(){return null}');for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});},key);
  if(want('wall')||want('ray')){const r=await pg.evaluate(([key,doRay])=>{const Ev=window.__ev,THREE=window.THREE;const F=Ev('FK'),wallAt=Ev('wallAt'),fkLoc=Ev('fkLoc'),fkInB=Ev('fkInB'),BANK=Ev('BANK'),world=Ev('world');
   const ray=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),road=new Set([Ev('MAT.road'),Ev('MAT.mark')]);const meshes=[];world.traverse(o=>{if((o.isMesh)&&o.visible&&o.geometry&&!o.isSprite)meshes.push(o);});
   const isRoad=h=>h&&(h.object.name==='fkAsph'||h.object.name==='fkMark'||h.object.name==='fkYel'||road.has(h.object.material));
   const first=(x,z,y)=>{ray.set(new THREE.Vector3(x,y+0.5,z),dn);ray.far=2;const hs=ray.intersectObjects(meshes,false).filter(h=>h.object.visible&&!(h.object.material&&h.object.material.transparent&&h.object.material.opacity<0.3));return hs[0]||null;};
   let n=0,badIn=[],badOut=[],rIn=[],rOut=[];
   for(const b of F.B){if(b.kind==='box')continue;const hint=b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X;
    for(const e of b.E){const a=e[0],c=e[1],L0=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L0<0.5)continue;const tx=(c[0]-a[0])/L0,tz=(c[1]-a[1])/L0;
     for(let t=0.25;t<L0-0.2;t+=Math.max(1.5,L0/4)){const mx=a[0]+tx*t,mz=a[1]+tz*t;let nx=-tz,nz=tx;   // 往多邊形裡面的方向：試兩邊
      if(!fkInB(b,mx+nx*0.3,mz+nz*0.3)){nx=-nx;nz=-nz;}if(!fkInB(b,mx+nx*0.3,mz+nz*0.3))continue;
      const ix=mx+nx*0.2,iz=mz+nz*0.2,ox=mx-nx*0.2,oz=mz-nz*0.2,li=fkLoc(ix,iz,hint,400),lo=fkLoc(ox,oz,hint,400);
      if(Math.abs(lo.d)<=BANK+0.05)continue;if(F.B.some(q=>q!==b&&fkInB(q,ox,oz)))continue;if(b.sp.holes&&b.sp.holes.some(h=>li.s>h[0]-0.5&&li.s<h[1]+0.5))continue;
      n++;const wi=wallAt(li.s,li.d),wo=wallAt(lo.s,lo.d);if(wi)badIn.push([b.id,+li.s.toFixed(1),+li.d.toFixed(2)]);if(!wo)badOut.push([b.id,+lo.s.toFixed(1),+lo.d.toFixed(2)]);
      if(doRay){const hi=first(ix,iz,li.y),ho=first(ox,oz,lo.y);if(!isRoad(hi))rIn.push([b.id,+li.s.toFixed(1),+li.d.toFixed(1),hi?(hi.object.name||hi.object.material.type):'none']);if(ho&&(ho.object.name==='fkAsph'))rOut.push([b.id,+lo.s.toFixed(1),+lo.d.toFixed(1)]);}}}}
   // 洞（收費站的島）
   let holes=0,holeBad=[];for(const b of F.B){for(const h of b.sp.holes||[]){const s=(h[0]+h[1])/2,d=(h[2]+h[3])/2;holes++;if(!wallAt(s,d))holeBad.push([b.id,s,d]);if(wallAt(s,h[2]-0.3)||wallAt(s,h[3]+0.3))holeBad.push(['edge',b.id,s]);}}
   return{n,badIn:badIn.slice(0,6),nIn:badIn.length,badOut:badOut.slice(0,6),nOut:badOut.length,rIn:rIn.slice(0,6),nrIn:rIn.length,rOut:rOut.slice(0,6),nrOut:rOut.length,holes,holeBad};},[key,want('ray')]);
   ok(key+' wall: inside every branch edge = no wall, outside = wall ('+r.n+' samples)',r.n>40&&r.nIn===0&&r.nOut===0,r);
   if(key==='icmiss17')ok(key+' wall: toll islands are solid, lanes beside them open',r.holes===4&&r.holeBad.length===0,r.holeBad);
   if(want('ray'))ok(key+' ray: asphalt drawn exactly where you can drive (inside hits road, outside not asphalt)',r.nrIn<=Math.max(2,r.n*0.02)&&r.nrOut===0,{nrIn:r.nrIn,rIn:r.rIn,nrOut:r.nrOut,rOut:r.rOut});}
  if(want('drive')){const r=await pg.evaluate(key=>{const Ev=window.__ev,D=window.__dojo;const F=Ev('FK'),fkLoc=Ev('fkLoc'),fkInB=Ev('fkInB'),out=[];
   for(const b of F.B){if(b.kind==='box')continue;const hint=b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X;const u=b.kind==='sd'?Math.min(b.len*0.55,160):Math.min(b.len-14,22);let k=0;while(k<b.C.length-2&&b.U[k+1]<u)k++;
    const a=b.C[k],c=b.C[k+1],hd=Math.atan2(c[0]-a[0],c[1]-a[1]),l=fkLoc(a[0],a[1],hint,400);
    // 1) 沿分支慢慢開 3 秒：不會失敗、路面不是路肩
    Ev('placeSim')(l.s,l.d,Ev('wrapA')(hd-l.h),3);Ev('L._st.pend=null');let surf=null,fail=null;for(let n=0;n<180;n++){D.runFrame(1/60,{thr:0.1,brk:0,steer:0});if(n===30)surf=Ev('sim.keyF');if(Ev('state')!=='run'){fail=Ev('lastResult&&lastResult.title');break;}}
    const inside=fkInB(b,Ev('sim.x'),Ev('sim.z'))||Math.abs(Ev('sim.d'))<=Ev('BANK');
    if(Ev('state')!=='run'){Ev('state="run"');Ev('show')('hud');}
    // 2) 斜 50° 撞側牆（時速 12）：會被擋住、不會穿出去
    Ev('placeSim')(l.s,l.d,Ev('wrapA')(hd+0.87-l.h),12/3.6);Ev('L._st.pend=null');let wall=false,maxOut=0;for(let n=0;n<150;n++){D.runFrame(1/60,{thr:0.15,brk:0,steer:0});if(Ev('sim.onWall'))wall=true;const x=Ev('sim.x'),z=Ev('sim.z');
     if(!fkInB(b,x,z)&&Math.abs(Ev('sim.d'))>Ev('BANK')&&!F.B.some(q=>fkInB(q,x,z))){let m=1e9;for(const e of b.E){const r=Ev('fkSegD')(x,z,e[0][0],e[0][1],e[1][0],e[1][1]);m=Math.min(m,r.d);}maxOut=Math.max(maxOut,m);}
     if(Ev('state')!=='run'){Ev('state="run"');Ev('show')('hud');Ev('L._st.pend=null');}}
    out.push({id:b.id,surf,fail,inside,wall,maxOut:+maxOut.toFixed(2)});}
   return out;},key);
   const bad1=r.filter(x=>x.fail||!x.inside||/fresh|snow/.test(x.surf||''));ok(key+' drive: driving inside every branch: no crash/spin fail, asphalt surface',bad1.length===0,bad1.length?bad1:r.map(x=>x.id+':'+x.surf));
   const bad2=r.filter(x=>!x.wall||x.maxOut>0.45);ok(key+' drive: hitting a branch side wall stops the car at the visible edge (≤0.45 m)',bad2.length===0,bad2.length?bad2:r.map(x=>x.id+':'+x.maxOut));}
  if(want('clear')){const r=await pg.evaluate(()=>{const Ev=window.__ev,THREE=window.THREE;const F=Ev('FK'),fkInB=Ev('fkInB'),world=Ev('world'),fkLoc=Ev('fkLoc'),BANK=Ev('BANK');const M=new THREE.Matrix4(),P=new THREE.Vector3(),bad=[];world.updateMatrixWorld(true);
   const inB=(x,z)=>F.B.some(b=>b.kind!=='box'&&fkInB(b,x,z));
   world.traverse(o=>{let p=o;while(p){if(p.userData&&(p.userData.fk17||p.userData.dims))return;p=p.parent;}if(!o.visible)return;
    if(o.isInstancedMesh){if(o.material===Ev('MAT.terrain')||o.userData.lbSh)return;/* lbSh＝太陽的地面影子貼片：旁邊的樹影落在匝道上是對的 */for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0&&M.elements[10]===0)continue;P.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);if(inB(P.x,P.z)){const l=fkLoc(P.x,P.z,Ev('sim.s'),3000);if(Math.abs(l.d)>BANK+0.3)bad.push(['inst',(o.name||o.material.type)+'/'+o.geometry.type+'/'+o.count+'/'+(o.material.color?o.material.color.getHexString():'')+'/'+Object.keys(o.userData).join('+')+'/'+(o.parent===world?'world':o.parent.name||Object.keys(o.parent.userData).join('+')),+P.x.toFixed(1),+P.z.toFixed(1)]);}}}
    else if(o.isMesh&&o.geometry){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const bs=o.geometry.boundingSphere;if(bs.radius>8)return;P.copy(bs.center).applyMatrix4(o.matrixWorld);if(inB(P.x,P.z)){const l=fkLoc(P.x,P.z,Ev('sim.s'),3000);if(Math.abs(l.d)>BANK+0.3)bad.push(['mesh',o.name||o.material.type,+P.x.toFixed(1),+P.z.toFixed(1),+bs.radius.toFixed(1)]);}}});
   return{n:bad.length,bad:bad.slice(0,8),stat:F.stat};});
   ok(key+' clear: no leftover houses/trees/poles standing on a branch',r.n===0,r);}}
 if(want('light'))for(const key of LVS){   // 光不能漂移：主迴圈照常畫，開 60 秒模擬時間每 5 秒量一次；暫停、對話停格、淡出淡入、回放各量一次（基準值＝畫完還原後；eff＝真的在畫的時候）
  const r=await pg.evaluate(async key=>{const Ev=window.__ev,D=window.__dojo,fr=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===key);Ev('LEVELS')[i].tick=Ev('LEVELS')[i].__t17||Ev('LEVELS')[i].tick;D.startLevel(i);Ev('cd=0');const sc=Ev('scene'),cam=Ev('camera'),p0=sc.onBeforeRender;let eff=null,draws=0;sc.onBeforeRender=function(q,s,c){if(c===cam){eff=[Ev('sun.intensity'),Ev('hemi.intensity')];draws++;}if(p0)return p0.apply(this,arguments);};
    const log=[],bad=[];let ref=null;const S=async tag=>{await fr(4);const v=[Ev('sun.intensity'),Ev('hemi.intensity'),Ev('scene.fog.density'),eff[0],eff[1]];log.push([tag].concat(v.map(x=>+x.toFixed(5))));if(!ref)ref=v;else if(!v.every((x,k)=>Math.abs(x-ref[k])<=1e-3*Math.max(1e-6,Math.abs(ref[k]))))bad.push(tag);};
    const still=async n=>{for(let k=0;k<n;k++){D.runFrame(1/60,{thr:0,brk:0,steer:0});if(k%4===0)await fr(1);}};
    try{const right=key==='icmiss17';await fr(20);await S('t0');
     for(let t=5;t<=60;t+=5){for(let k=0;k<20;k++){await window.__drv({dAt:()=>Ev(right?'-LANE':'LANE'),vAt:()=>right?80:24,T:0.25});await fr(1);}await S('t'+t);}
     const st1=Ev('state');Ev('pause()');await fr(15);await S('paused');Ev('resume()');Ev('cd=0');
     if(right){Ev('exTalkOpen')(Ev('L._st'),Ev('L'));await still(40);await S('dialogue');Ev('L._st.ex.talk=null');document.getElementById('exTalk').hidden=true;}else{Ev('fkHold')(true);await still(40);await S('hold');}Ev('fkHold')(false);
     Ev('fkReroute')({t:'x',s:'y',sec:2.2,back:{s:210,d:Ev('LANE'),u:6}});await still(80);await S('fading');await still(90);await S('rejoined');
     const ro=Ev('gameRepOpen')('result');await fr(25);await S('replay');Ev('gameRepClose()');Ev('cd=0');await S('replay closed');const nD=draws;
     // 對照組：故意在 render 之外叫 visFrame（12-22 拍圖過曝的原因）——這個量法要抓得到，量完放回去
     const b0=[Ev('sun.intensity'),Ev('hemi.intensity'),Ev('scene.fog.density')];for(let k=0;k<3;k++)Ev('visFrame')();await fr(4);const ctl=+(Ev('sun.intensity')/b0[0]).toFixed(3);Ev('sun').intensity=b0[0];Ev('hemi').intensity=b0[1];Ev('scene').fog.density=b0[2];
     return{bad,ref:ref.map(x=>+x.toFixed(5)),n:log.length,draws:nD,st1,ro,ctl,log:bad.length?log:undefined};}
    finally{sc.onBeforeRender=p0;}},key);
  ok(key+' light: sun/hemi/fog do not drift – 60 s driving, pause, dialogue/hold, fade, replay ('+r.n+' samples, '+r.draws+' draws)',r.bad.length===0&&r.n>=18&&r.draws>240&&r.st1==='run'&&r.ro,r);
  ok(key+' light: control – calling visFrame outside render IS caught by this measurement',Math.abs(r.ctl-1)>0.05,r.ctl);}
 if(want('replay')){const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,o={};D.manual=true;
    const drv=async(key,s,d,dpsi)=>{Ev('EX.mode="miss"');const i=D.LEVELS.findIndex(l=>l.key===key);Ev('LEVELS')[i].tick=Ev('LEVELS')[i].__t17||Ev('LEVELS')[i].tick;D.startLevel(i);Ev('cd=0');await window.__drv({dAt:()=>Ev(key==='icmiss17'?'-LANE':'LANE'),vAt:()=>key==='icmiss17'?80:24,T:2});const own=key==='icmiss17'?Ev('EX.objs.trucks'):Ev('NV.objs.cars'),B=Ev('GR').buf,dyn=new Set(B[B.length-1].dyn.filter((x,k)=>k%8===0));const rec=own.every(t=>dyn.has(t));
     Ev('placeSim')(s,d,dpsi||0,3);await window.__drv({pt:c=>({x:c.x+Math.sin(c.psi)*9,z:c.z+Math.cos(c.psi)*9}),vAt:()=>10,T:0.6});Ev('fkReroute')({t:'x',s:'y',sec:2.2,back:{s:key==='icmiss17'?1300:210,d:Ev('LANE'),u:7}});for(let n=0;n<200&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});await window.__drv({dAt:()=>Ev('LANE'),vAt:()=>24,T:1.5});
     const G=Ev('GR'),F=Ev('FK');const from=G.buf.findIndex(b=>Math.abs(b.s-s)<14);Ev('gameRepOpen')('result');G.play=false;let off=0,n=0,ex=[];for(let t=G.buf[Math.max(0,from)].t;t<G.buf[G.buf.length-1].t;t+=1/60){G.t=t;Ev('gameRepApply')(true);const x=Ev('sim.x'),z=Ev('sim.z'),near=G.buf.some(b=>Math.hypot(b.x-x,b.z-z)<2.5);n++;if(!near){off++;if(ex.length<3)ex.push([+t.toFixed(2),Math.round(x),Math.round(z)]);}}Ev('gameRepClose()');return{rec,n,off,ex};};
    const g=Ev('EX_IC')[0].g;o.icmiss17=await drv('icmiss17',g.sN+110,g.laneIn(g.sN+110)+1.75,0.2);const X=Ev('NV_X');o.jnav17=await drv('jnav17',X.lf+100,Ev('nvLfD')(X.lf+100)+1.6,0.26);return o;});
   for(const k in r){ok(k+' replay: the level’s own cars are recorded',r[k].rec,r[k]);ok(k+' replay: the car never slides through houses between the wrong road and the rejoin point',r[k].n>60&&r[k].off<=2,r[k]);}}
 if(want('hq')){const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,out={};for(const hq of['off','on','ultra']){Ev('hqSetLevel')(hq);for(const key of['icmiss17','jnav17']){const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0.2,brk:0,steer:0});await new Promise(r=>requestAnimationFrame(r));out[hq+'_'+key]={n:Ev('FK.B.length'),grp:!!Ev('FK.grp&&FK.grp.parent'),ms:Ev('FK.stat.ms')};}}return out;});
  ok('hq: both levels build in standard / high / ultra',Object.values(r).every(v=>v.n>0&&v.grp),r);}
 const fe=await pg.evaluate(()=>({fk:window.__ev('FK.err'),nv:window.__ev('NV.err'),ex:window.__ev('EX.err')}));ok('no swallowed errors in FORK/NAV/EXIT builders',fe.fk===0&&fe.nv===0&&fe.ex===0,fe);
 ok('no page errors',errs.length===0,errs);await ctx.close();T.summary('tfork17');await T.close();})().catch(async e=>{T.ok('crash',false,e.message);T.summary('tfork17');await T.close();});
