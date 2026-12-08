// [1.4-BEAR] 熊的圖：遊戲引擎（three.js＋遊戲材質）渲染（模型在 index.html 的 [1.4-BEAR]，用 window.__dojo.b14）
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/bear14/shots.js [studio|road|game|all]
// game：實際遊戲畫面（追車視角、HUD 與教練提示照常顯示），熊從路邊走出來
// studio：側面、正面（高畫質模型），標準畫質模型側面；road：路上情境（ヒグマ＝美瑛、ツキノワグマ＝河口湖山路），追車視角＋車內視角
// 輸出 tools/work/bear14/*.png、info.json（三角形數）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const PART=process.argv[2]||'all';
const OUT=path.join(env.WORK,'bear14');fs.mkdirSync(OUT,{recursive:true});
const save=(name,url)=>fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:process.env.GH>process.env.GW?'portrait':'landscape',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris'});
async function evalSrc(pg){await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.b14,null,{timeout:300000});
 await pg.evaluate(()=>{const B=window.__dojo.b14,E=window.__ev;window.__b14={b14Obj:(sp,lo)=>{const g=E('B14_SP')&&new THREE.Group();const m=new THREE.Mesh(E('b14Geo')(sp,!!lo),lo?new THREE.MeshLambertMaterial({vertexColors:true}):E('b14Mat')());g.add(m);E('addShadow')(g,sp==='higuma'?.7:.52,sp==='higuma'?1.15:.85);return g;},b14Board:B.b14Board,b14BoardTex:B.b14BoardTex,B14_SP:B.B14_SP,signTex:B.signTex};});}
async function studio(){const {br,pg,errs}=await open(600,400,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await evalSrc(pg);
  const info=await pg.evaluate(()=>{const E=window.__ev,{b14Obj,B14_SP}=window.__b14;
   const W=1600,H=900,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);
   const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;r.setClearColor(0xc9ced6,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.75));const key=new THREE.DirectionalLight(0xfff4e6,1.0);key.position.set(4,7,5);sc.add(key);
   const fill=new THREE.DirectionalLight(0xdfe8ff,.35);fill.position.set(-6,3,-2);sc.add(fill);const rim=new THREE.DirectionalLight(0xffffff,.45);rim.position.set(-2,4,-7);sc.add(rim);
   const gnd=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshLambertMaterial({color:0x6c737b}));gnd.rotation.x=-Math.PI/2;sc.add(gnd);
   const cam=new THREE.PerspectiveCamera(18,W/H,.1,100);const out={shots:{},tri:{}};
   const tri=g=>{let t=0;g.traverse(o=>{if(o.isMesh&&o.geometry&&o.renderOrder!==1){const q=o.geometry;t+=(q.index?q.index.count:q.attributes.position.count)/3;}});return Math.round(t);};
   for(const sp of['higuma','tsuki'])for(const lo of[false,true]){const g=b14Obj(sp,lo);sc.add(g);g.updateMatrixWorld(true);out.tri[sp+(lo?'_lo':'')]=tri(g);
    const U=!lo&&g.children[0].material.userData.b14U;const L=B14_SP[sp].len,hh=sp==='higuma'?1.15:.82;
    const pose=(ph,am,lk)=>{if(U){U.uPh.value=ph;U.uAm.value=am;U.uLk.value=lk;}};
    // 側面（往右走，鏡頭在左側）
    pose(1.1,.38,0);cam.fov=18;cam.position.set(-8.2*L/1.9,hh*.55,.12);cam.lookAt(0,hh*.5,.12);cam.updateProjectionMatrix();r.render(sc,cam);out.shots[sp+(lo?'_lo':'')+'_side']=cv.toDataURL('image/png');
    if(!lo){// 正面（稍微從左前方、頭轉向鏡頭一點）
     pose(.2,.25,-.18);cam.fov=18;cam.position.set(-1.2*L/1.9,hh*.62,6.4*L/1.9);cam.lookAt(0,hh*.48,0);cam.updateProjectionMatrix();r.render(sc,cam);out.shots[sp+'_front']=cv.toDataURL('image/png');
     // 3/4 近一點（看毛色與月牙）
     pose(2.3,.3,-.3);cam.fov=22;cam.position.set(-2.6*L/1.9,hh*.75,3.2*L/1.9);cam.lookAt(0,hh*.5,.15);cam.updateProjectionMatrix();r.render(sc,cam);out.shots[sp+'_q34']=cv.toDataURL('image/png');}
    sc.remove(g);}
   out.shots.sign_diamond=window.__b14.signTex('bear14').image.toDataURL('image/png');out.shots.sign_board=window.__b14.b14BoardTex().image.toDataURL('image/png');
   return out;});
  for(const k in info.shots)save('studio_'+k,info.shots[k]);fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify(info.tri,null,1));console.log('tri',JSON.stringify(info.tri));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
// 路上情境：熊在車前方橫越，路邊有警告牌
const ROAD=[
 {k:'higuma_road',sp:'higuma',lv:'biei',s:1230,tod:'day',wx:'clear',bear:[17,1.0,-1],board:7,sign:[-30,'bear14','クマ注意'],ck:false},
 {k:'higuma_ck',sp:'higuma',lv:'biei',s:1230,tod:'day',wx:'clear',bear:[12.5,.5,-1],board:6,ck:true},
 {k:'tsuki_road',sp:'tsuki',lv:'fuji',s:3420,tod:'day',wx:'clear',bear:[15,1.0,1],board:7,sign:[-30,'bear14','クマ注意'],ck:false},
 {k:'tsuki_ck',sp:'tsuki',lv:'fuji',s:3420,tod:'day',wx:'clear',bear:[11,.3,1],board:6,ck:true},
 {k:'higuma_close',sp:'higuma',lv:'biei',s:1230,tod:'day',wx:'clear',bear:[14,.6,-1],ck:false,close:[7.5,-1.8,1.25]},
 {k:'tsuki_close',sp:'tsuki',lv:'fuji',s:3420,tod:'day',wx:'clear',bear:[13,.4,1],ck:false,close:[6.2,-1.6,1.05]},
];
async function road(){const {br,pg,errs}=await open(932,430,1.2,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await evalSrc(pg);const only=process.env.ONLY?process.env.ONLY.split(','):null;
  for(const R of ROAD){if(only&&!only.includes(R.k))continue;const t0=Date.now();
   const r=await pg.evaluate(async R=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather=R.wx;st.tod=R.tod;
    D.manual=true;D.camHook=null;E('visSetView')(!!R.ck);
    const i=D.LEVELS.findIndex(l=>l.key===R.lv),lv=D.LEVELS[i];const t0=lv.tod;lv.tod=R.tod;
    if(R.sign){lv.signs=(lv.signs||[]).filter(q=>q.sym!=='bear14').concat([{s:R.s+R.sign[0]+40,sym:R.sign[1],plate:R.sign[2],say:''}]);lv.signs.sort((a,b)=>a.s-b.s);}
    window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(R.s,0);for(let n=0;n<40;n++)D.runFrame(1/60,D.coachPolicy());
    lv.tod=t0;E('coachEl').hidden=true;const scene=E('scene'),posAt=E('posAt'),b14Obj=window.__b14.b14Obj,sim=E('sim');
    const old=window.__b14o||[];for(const o of old)scene.remove(o);window.__b14o=[];
    const s0=sim.s,[ds,dd,dir]=R.bear,p=posAt(s0+ds,dd),g=b14Obj(R.sp,false);g.position.set(p.x,p.y,p.z);g.rotation.y=p.h+dir*Math.PI/2+(dir>0?-.25:.25);scene.add(g);window.__b14o.push(g);
    const U=g.children[0].material.userData.b14U;U.uPh.value=1.3;U.uAm.value=.6;U.uLk.value=dir>0?.55:-.55;
    if(R.board){const q=posAt(s0+R.board,4.6),bd=window.__b14.b14Board();bd.position.set(q.x,q.y+.3,q.z);bd.rotation.y=q.h+Math.PI;scene.add(bd);window.__b14o.push(bd);}
    if(R.close){const[cs,cd,ch]=R.close,cp=posAt(s0+ds+cs,cd),tp=new THREE.Vector3(p.x,p.y+(R.sp==='higuma'?.6:.45),p.z),cpv=new THREE.Vector3(cp.x,cp.y+ch,cp.z);D.camHook=cam=>{cam.position.copy(cpv);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=34;cam.updateProjectionMatrix();};}
    if(R.ck){const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.02;}
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    let pick=null;if(R.pick){const cam=E('camera'),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(R.pick[0],R.pick[1]),cam);const objs=[];E('scene').traverse(o=>{if((o.isMesh||o.isInstancedMesh)&&o.visible&&o.geometry&&o.geometry.attributes.position)objs.push(o);});
     pick=rc.intersectObjects(objs,false).slice(0,4).map(h=>{let n=[],q=h.object;while(q&&n.length<4){n.push((q.name||q.type)+(q.userData&&Object.keys(q.userData).length?'{'+Object.keys(q.userData).slice(0,4).join(',')+'}':''));q=q.parent;}return{d:+h.distance.toFixed(1),y:+h.point.y.toFixed(2),mat:h.object.material&&(h.object.material.type+(h.object.material.name?':'+h.object.material.name:'')),tr:h.object.material&&h.object.material.transparent,ro:h.object.renderOrder,chain:n.join('<')};});}
    return{pick,s:Math.round(sim.s),h:+p.h.toFixed(2),lvl:E('hqLevel()')};},R);
   await frames(pg,2);await pg.screenshot({path:path.join(OUT,R.k+'.png'),timeout:240000});
   await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
   console.log(R.k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
async function game(){const GW=+(process.env.GW||932),GH=+(process.env.GH||430);const {br,pg,errs}=await open(GW,GH,2,{init:`window.__LANG='zh';try{localStorage.setItem('snowdojo.lpTip','1');}catch(e){}window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await evalSrc(pg);const lvk=process.env.GLV||'fuji';
  // 實際遊戲：時速 30 開過去，熊走上路中間停下來看車；在熊前約 18 m 停車 → 教練提示「別按喇叭、別下車…」
  const r=await pg.evaluate(async lvk=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;D.camHook=null;E('visSetView')(false);
   E('QL.sample=function(){}');const i=D.LEVELS.findIndex(l=>l.key===lvk);D.b14.force({on:true,side:-1,pause:9,v:1.3});D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());const plan=D.b14.st().plan;D.teleport(plan.s-85,0);E('sim').u=30/3.6;
   let ds=99;for(let n=0;n<1500;n++){const b=D.b14.st(),c=E('sim');ds=b&&b.on?b.s-c.s:99;const stop=b&&b.on&&ds<19;D.runFrame(1/60,{thr:!stop&&c.u*3.6<30?.25:0,brk:stop?.6:0,steer:-c.d*.03,analog:true,steerAnalog:true});if(b&&b.said&&b.said.near&&c.u<.3)break;}
   const rf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});E('coachUntil=performance.now()+8000');await rf(3);const b=D.b14.st();D.b14.force(null);
   const ce=E('coachEl'),cs=getComputedStyle(ce),rc=ce.getBoundingClientRect();return{ds:+(b.s-E('sim.s')).toFixed(1),d:+b.d.toFixed(2),kmh:+(E('sim').u*3.6).toFixed(0),coach:ce.textContent,hid:ce.hidden,cls:ce.className,op:cs.opacity,disp:cs.display,vis:cs.visibility,rect:[rc.x|0,rc.y|0,rc.width|0,rc.height|0]};},lvk);
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,'game_'+(process.env.GLV||'fuji')+'.png'),timeout:240000});console.log('game',JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
(async()=>{if(PART==='studio'||PART==='all')await studio();if(PART==='road'||PART==='all')await road();if(PART==='game'||PART==='all')await game();})();
