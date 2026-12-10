// [1.5-MONKEY] 猴子的預覽圖：遊戲引擎（three.js＋遊戲材質）渲染（模型在 index.html 的 [1.5-MONKEY]，用 window.__dojo.mk15）
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 880 node tools/mk15/shots.js [studio|road|signs|all]
// studio：三種動作（坐、走、跳開）高畫質＋標準畫質；road：路上情境（富士關的秋天山路＋臨時護欄，真的用 mk15Spawn 放猴子，追車視角）；
// signs：號誌圖鑑新圖、告示牌貼圖、圖鑑頁面（中文）。輸出 tools/work/mk15/*.png、info.json（三角形數、draw call）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const PART=process.argv[2]||'all';
const OUT=process.env.MK15OUT||path.join(env.WORK,'mk15');   // MK15OUT＋APP_HTML＝拍改前的打包（對照圖用）fs.mkdirSync(OUT,{recursive:true});
const save=(name,url)=>fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
const INIT=hq=>`window.__LANG='zh';window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lpTip','1');}`;
async function ready(pg){await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.mk15,null,{timeout:300000});}
async function studio(){const {br,pg,errs}=await open(600,400,1,{init:INIT('ultra')});
 try{await ready(pg);
  const info=await pg.evaluate(()=>{const E=window.__ev,X=window.__dojo.mk15;
   const W=1600,H=900,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);
   const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;r.setClearColor(0xcfd3d8,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.8));const key=new THREE.DirectionalLight(0xfff4e6,1.0);key.position.set(3,6,5);sc.add(key);
   const fill=new THREE.DirectionalLight(0xdfe8ff,.35);fill.position.set(-6,3,-2);sc.add(fill);
   const gnd=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshLambertMaterial({color:0x6c737b}));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
   const cam=new THREE.PerspectiveCamera(20,W/H,.05,100);const out={shots:{},tri:{}};
   const mkIM=(pose,lo,n)=>{const geo=X.mk15Geo(pose,lo),g=new THREE.InstancedBufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);const im=new THREE.InstancedMesh(g,X.mk15Mat(),n);im.frustumCulled=false;return im;};
   const put=(im,i,x,y,z,yaw,pitch,sc,iA)=>{const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch||0,yaw,0,'YXZ')),new THREE.Vector3(sc,sc,sc));im.setMatrixAt(i,m);im.geometry.attributes.iA.setXYZW(i,...iA);im.instanceMatrix.needsUpdate=true;im.geometry.attributes.iA.needsUpdate=true;};
   for(const p of['quad','sit'])for(const lo of[false,true])out.tri[p+(lo?'_lo':'')]=Math.round(X.mk15Geo(p,lo).attributes.position.count/3);
   const shot=(name,pos,look,fov)=>{cam.fov=fov||20;cam.position.set(...pos);cam.lookAt(...look);cam.updateProjectionMatrix();r.render(sc,cam);out.shots[name]=cv.toDataURL('image/png');};
   for(const lo of[false,true]){const Q=mkIM('quad',lo,2),S=mkIM('sit',lo,1);sc.add(Q,S);const t=lo?'_lo':'';
    // 1) 四腳走（側面）
    Q.count=1;S.count=0;put(Q,0,0,0,0,Math.PI/2,0,1,[1.1,.55,0,0]);shot('walk_side'+t,[0,.32,-3.2],[0,.3,0],16);
    if(!lo){// 2) 走（斜前方近看臉）
     put(Q,0,0,0,0,Math.PI*.15,0,1,[2.3,.55,0,-.35]);shot('walk_q34',[1.25,.62,1.55],[0,.4,.1],18);
     // 3) 跳開（側面，空中）
     put(Q,0,0,.35,0,Math.PI/2,0,1,[.5,0,1,0]);shot('leap_side',[0,.55,-3.4],[0,.5,0],16);
     put(Q,0,0,.25,0,Math.PI/2,-.2,1,[.2,0,1,0]);shot('leap_take',[0,.5,-3.4],[0,.45,0],16);
     put(Q,0,0,.3,0,Math.PI/2,.22,1,[.85,0,1,0]);shot('leap_land',[0,.5,-3.4],[0,.45,0],16);
     // 4) 坐（斜前方，頭轉向鏡頭）
     Q.count=0;S.count=1;put(S,0,0,0,0,-.35,0,1,[0,0,0,.3]);shot('sit_q34',[.55,.5,1.35],[0,.32,0],20);
     // 5) 坐（正面）
     put(S,0,0,0,0,0,0,1,[0,0,0,0]);shot('sit_front',[0,.42,1.6],[0,.3,0],18);
     shot('face',[.1,.46,.78],[0,.425,.12],16);put(S,0,0,0,0,-.6,0,1,[0,0,0,0]);shot('sit_side',[.9,.4,.75],[0,.25,.05],22);
     // 6) 三種動作一起（棚拍總覽）：坐（大）、走（大）、跳開（小）
     Q.count=2;S.count=1;put(S,0,-.85,0,.1,.5,0,1,[0,0,0,.4]);put(Q,0,0,0,0,Math.PI/2-.35,0,1,[1.1,.55,0,-.4]);put(Q,1,.9,.32,-.2,Math.PI/2+.25,0,.8,[.45,0,1,0]);
     shot('group',[.1,.75,3.6],[0,.32,0],26);}
    else{Q.count=0;S.count=1;put(S,0,0,0,0,-.35,0,1,[0,0,0,.3]);shot('sit_q34_lo',[.55,.5,1.35],[0,.32,0],20);}
    sc.remove(Q,S);}
   return out;});
  for(const k in info.shots)save('studio_'+k,info.shots[k]);fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({tri:info.tri},null,1));console.log('tri',JSON.stringify(info.tri));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
// 路上情境：富士關（秋天山路）。放一段臨時護欄（白色、梁頂 0.78 m），用 mk15Spawn 放一群猴子，強制出現，照情境擺狀態
const RAIL={d:4.3,y:.93};   // 富士關這一段的護欄（梁頂離路面 0.92 m、d＝4.3；用探針量的）
const MIX=[[13,4.3,.93,0,-1.75],[15.8,4.3,.93,0,-1.1],[12.2,.9,0,1,-Math.PI/2],[14.2,2.5,0,1,-Math.PI/2]];
const ROAD=[
 {k:'road_mix',s:3400,hq:'ultra',set:MIX,sign:30},
 {k:'road_close',s:3400,hq:'ultra',set:MIX,close:[6.5,2.2,1.05,13.6,2.6,.45]},
 {k:'road_rail',s:3400,hq:'ultra',set:MIX,close:[10.6,2.1,1.25,14,4.3,1.12]},
 {k:'road_leap',s:3400,hq:'ultra',set:[[6.2,-.6,0,2,-1],[12.5,4.3,.93,0,-1.6],[15,4.3,.93,0,-2.1]],close:[10.5,-2.3,1.1,4,.2,.65],kmh:25},
 {k:'road_lo',s:3400,hq:'off',set:MIX,close:[6.5,2.2,1.05,13.6,2.6,.45]},
];
async function road(){for(const hq of['ultra','off']){if(process.env.ONLY&&!ROAD.some(R=>R.hq===hq&&process.env.ONLY.split(',').includes(R.k)))continue;const {br,pg,errs}=await open(932,430,1.2,{init:INIT(hq)});
 try{await ready(pg);
  const only=process.env.ONLY?process.env.ONLY.split(','):null;
  for(const R of ROAD){if(R.hq!==hq||only&&!only.includes(R.k))continue;const t0=Date.now();
   const r=await pg.evaluate(async R=>{const D=window.__dojo,E=window.__ev,X=D.mk15;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;D.camHook=null;E('visSetView')(false);
    const i=D.LEVELS.findIndex(l=>l.key==='fuji'),lv=D.LEVELS[i];lv.mk15=[];X.mk15Spawn(lv,{s:R.s+14,side:1,n:R.set.length,kind:'rail',rail:{d:4.3,y:.93},sign:false});X.force({on:true});
    if(R.sign){lv.signs=(lv.signs||[]).filter(q=>q.sym!=='j_monkey').concat([X.mk15Sign(R.s+R.sign+40)]);lv.signs.sort((a,b)=>a.s-b.s);delete lv._mk15sg;}
    window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});D.teleport(R.s,(R.kmh||0)/3.6);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    E('coachEl').hidden=true;const scene=E('scene'),world=E('world'),posAt=E('posAt'),sim=E('sim'),s0=sim.s;
    if(R.board)X.mk15PutBoard(s0+R.board,4.9,1);
    if(R.close){const[cs,cd,ch,ts,td,th]=R.close,cp=posAt(s0+cs,cd),tp=posAt(s0+ts,td),A=new THREE.Vector3(cp.x,cp.y+ch,cp.z),T=new THREE.Vector3(tp.x,tp.y+th,tp.z);D.camHook=cam=>{cam.position.copy(A);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=40;cam.updateProjectionMatrix();};}
    // 讓猴子出現，再照情境擺：[ds, d, y, 狀態(0 坐／1 走／2 跳), 面向]
    for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const M15=X.st();const g=M15&&M15.G[0];if(!g)return{noGroup:true};g.on=1;g.seen=1;
    R.set.forEach(([ds,d,y,stt,a],j)=>{const m=g.m[j];Object.assign(m,{s:s0+ds,d,y,st:stt,a,ph:1.3+j,lk:stt===0?(j%2?.6:-.5):0,lp:1,t:.2});if(stt===2){m.L=[s0+ds-.3,1.5,0,s0+ds+.3,-5,0,.5];m.t=.22;m.s=s0+ds;m.d=d;m.y=.42;m.dir=-1;m.a=-Math.PI/2;}if(j===R.set.length-1&&R.set.length>=4)m.sc=.7;});
    E('mk15Draw')(E('L._st'));
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    const info=E('renderer').info.render;return{s:Math.round(s0),lvl:E('hqLevel()'),drawn:E('MK15.drawn'),calls:info.calls,tri:info.triangles,ims:['quad','sit','sh'].map(k=>{const I=E('MK15.im')[E('n4HQ()')?'hi':'lo'];return k+':'+I[k].count+'/'+I[k].visible;})};},R);
   await frames(pg,2);await pg.screenshot({path:path.join(OUT,R.k+'.png'),timeout:240000});
   await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.mk15.force(null);window.__dojo.camHook=null;});
   console.log(R.k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}}
// 號誌：圖鑑新圖（つづら折り右／左、猴子）、改前的 g23 猴子路標（照原本程式畫）、告示牌貼圖；圖鑑頁面（中文，直式）
async function signs(){const {br,pg,errs}=await open(430,932,2,{init:INIT('off')});
 try{await ready(pg);
  const o=await pg.evaluate(()=>{const E=window.__ev,X=window.__dojo.mk15,out={};const c=s=>E('gameSignCanvas')(s,512).toDataURL('image/png');
   out.tsuR=c('j_tsuR');out.tsuL=c('j_tsuL');out.monkey=c('j_monkey');out.board=X.mk15BoardTex().image.toDataURL('image/png');
   // 改前（[1.2] g23 的 a23_monkey，照原本程式畫一次）
   const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle='#111';g.fillRect(-86,-86,172,172);g.fillStyle='#ffd100';g.fillRect(-78,-78,156,156);g.fillStyle='#111';g.fillRect(-72,-72,144,144);g.fillStyle='#ffd100';g.fillRect(-68,-68,136,136);g.rotate(-Math.PI/4);
   g.fillStyle='#111';g.strokeStyle='#111';g.lineCap='round';g.lineJoin='round';const S=[18,18,.8];g.beginPath();g.ellipse(2,4,S[0],S[1],0,0,7);g.fill();g.lineWidth=7;for(const x of[-S[0]*.65,-S[0]*.3,S[0]*.4,S[0]*.75]){g.beginPath();g.moveTo(x,10);g.lineTo(x,10+34*S[2]);g.stroke();}
   g.beginPath();g.ellipse(4,-26,11,8,0,0,7);g.fill();out.oldMonkey=cv.toDataURL('image/png');return out;});
  for(const k in o)save('sign_'+k,o[k]);
  await pg.evaluate(()=>window.__dojo.gameSignsOpen?window.__dojo.gameSignsOpen():window.__ev('gameSignsOpen')());await pg.waitForTimeout(800);
  for(const sym of['j_tsuR','j_monkey']){const box=await pg.evaluate(sym=>{const el=[...document.querySelectorAll('.gm-sign')].find(a=>a.querySelector('img')&&a.querySelector('img').src===window.__ev('gameSignURL')(sym));if(!el)return null;el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};},sym);
   await pg.waitForTimeout(300);if(box)await pg.screenshot({path:path.join(OUT,'gallery_'+sym+'.png'),clip:{x:0,y:Math.max(0,box.y-8),width:430,height:Math.min(932-Math.max(0,box.y-8),box.h+16)}});console.log('gallery',sym,JSON.stringify(box));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
(async()=>{if(PART==='studio'||PART==='all')await studio();if(PART==='road'||PART==='all')await road();if(PART==='signs'||PART==='all')await signs();})();
