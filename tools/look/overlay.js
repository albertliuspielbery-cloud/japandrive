// [1.4-LOOKB] 影子有沒有畫到車、人、動物身上：比遊戲真正畫出來的畫面（含後製，遊戲停住只開關地面影子）
//   影子開、關照 ABBA 交錯各抓 5 幀（下雪、雨的粒子先不畫）；剪影＝只畫車、NPC、行人、熊、鹿（白色、離地 0.15 m 以上，其他全藏）和連它們也藏的兩張比，再往內縮 1 像素。
//   剪影裡「開」的最亮值比「關」的最暗值還暗 18（RGB 加總）以上＝影子蓋到它們身上；每個場景 ≤ 5 像素才算過。
// 用法：node tools/look/overlay.js <off|on|ultra> sweep <關卡,…>        各關 4 個位置 × 2 個鏡頭（跟車、斜上方）
//       node tools/look/overlay.js <off|on|ultra> <場景檔.json> [場景,…]  （格式同 shots.js）；OVDBG=<資料夾> 存 A｜B｜剪影
const {open}=require('../hq/lib');const fs=require('fs');
const HQV=process.argv[2]||'on',MODE=process.argv[3]||'sweep';
const CAMS={chase:[0,2.7,-7.6,0,1.1,14,58],top:[-7,10,-9,0,0,12,55],roof:[1.4,2.1,-3.6,0,.9,.6,52]};
let SC={};
if(MODE==='sweep'){for(const lv of (process.argv[4]||'city').split(','))for(const f of[.15,.4,.65,.9])for(const c of['chase','top'])SC[`${lv}_${f}_${c}`]={lv,f,u:30,t:1,cam:CAMS[c]};}
else{SC=JSON.parse(fs.readFileSync(MODE,'utf8'));const only=process.argv[4];if(only){const o={};for(const k of only.split(','))if(SC[k])o[k]=SC[k];SC=o;}}
(async()=>{let bad=0,tot=0;const byLv={};for(const k of Object.keys(SC))(byLv[SC[k].lv]=byLv[SC[k].lv]||[]).push(k);
 for(const lv in byLv){const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:/^(okinawa|kyushu|fuji|kyoto|hwy|city|park|rain)$/.test(lv)?'other':'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
 const {br,pg,errs}=await open(390,414,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of byLv[lv]){const S=SC[k];
  try{if(process.env.OVDBG)await pg.evaluate(()=>{window.__OVDBG=1;});const r=await pg.evaluate(async(S)=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');}catch(e){}
    const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(!window.__lvStarted||window.__lvStarted!==S.lv){window.__seed(1000+i);D.startLevel(i);window.__lvStarted=S.lv;for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());}
    if(S.pre)(0,eval)(S.pre);const s=S.f!=null?E('totalLen')*S.f:S.s;if(s!=null)D.teleport(s,(S.u||0)/3.6);
    if(S.set){D.runFrame(1/60,D.coachPolicy());const lv=D.LEVELS[i];for(const n of (lv._st&&lv._st.npc)||[]){const q=S.set[n.id];if(q){n.s=q[0];n.d=q[1];n.ph=q[2];n.hide=0;if(q[3]!=null)n.v=q[3];if(n.delay!=null)n.delay=0;}}}
    for(let n=0;n<(S.t||1)*60;n++)D.runFrame(1/60,S.idle?{thr:0,brk:1,steer:0,analog:true,steerAnalog:true}:D.coachPolicy());
    const car=E('car');car.visible=true;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
    const getT=()=>{const t=S.tgt||'car';if(t==='car')return car;if(t.startsWith('npc:'))return E('VIS3.objs')[t.slice(4)];if(t==='deer')return E('DEER');if(t==='bear'){const b=E('B14.obj');for(const q in b)if(b[q].visible)return b[q];}return car;};
    if(c)D.camHook=cam=>{const T=getT()||car;T.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);T.localToWorld(V);Tt.set(c[3],c[4],c[5]);T.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
    if(S.post)(0,eval)(S.post);
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=8)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    if(S.post2){(0,eval)(S.post2);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}   // 影子建好之後才跑（陽性對照用）
    const R=E('renderer'),scene=E('scene'),cam=E('camera'),sh=E('LB.sh');if(!sh||!sh.visible||!sh.count)return{skip:sh?(sh.visible?'count0':'hidden'):'none'};
    // 車、人、動物
    const acts=[car];const V3=E('VIS3.objs');for(const q in V3)acts.push(V3[q]);const tryA=x=>{try{const o=E(x);if(o)acts.push(o);}catch(e){}};tryA('DEER');
    try{const b=E('B14.obj');for(const q in b)acts.push(b[q]);}catch(e){}if(window.__ovAct)acts.push(window.__ovAct);try{for(const m of E('P14.ims'))acts.push(m);}catch(e){}
    try{scene.traverse(o=>{if(o.userData&&(o.userData.ped||o.userData.npc||o.userData.bear||o.userData.deer))acts.push(o);});}catch(e){}
    // 真正遊戲畫面：在遊戲自己的 render 之後、同一個工作裡讀畫布（含後製）
    const gl=R.getContext(),raf=()=>new Promise(r=>requestAnimationFrame(r));if(!R.__ovWrap){const orig=R.render.bind(R);R.render=function(a,b){orig(a,b);if(window.__cap&&R.getRenderTarget()===null){const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,buf=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf);window.__capB={buf,W,H};}};R.__ovWrap=1;}
    const grab=async()=>{window.__capB=null;window.__cap=1;await raf();window.__cap=0;return window.__capB;};
    // 影子開、關各抓 5 幀：每個像素「開」的最亮值還比「關」的最暗值暗 18（RGB 加總）以上，才算被影子蓋到（車身微動、閃爍不會誤判）
    const PT=[];scene.traverse(o=>{if(o.isPoints||o.isSprite){PT.push([o,o.layers.mask]);o.layers.set(31);}});   // 下雪、雨的粒子先不畫（每幀亂飄）
    const LBo=E('LB'),FA=[],FB=[];await raf();for(const on of[1,0,0,1,1,0,0,1,1,0]){LBo.on=!!on;(on?FA:FB).push(await grab());}LBo.on=true;for(const[o,m]of PT)o.layers.mask=m;await raf();   // 開關 ABBA 交錯抓（車身慢慢晃、輪子轉也不會誤判）
    if(FA.some(x=>!x)||FB.some(x=>!x))return{skip:'nocap'};const w=FA[0].W,h=FA[0].H,A=FA[0].buf,B=FB[0].buf;
    const LA=new Int16Array(w*h).fill(-1),LBm=new Int16Array(w*h).fill(9999);for(const F of FA){const b=F.buf;for(let p=0;p<w*h;p++){const v=b[p*4]+b[p*4+1]+b[p*4+2];if(v>LA[p])LA[p]=v;}}
    for(const F of FB){const b=F.buf;for(let p=0;p<w*h;p++){const v=b[p*4]+b[p*4+1]+b[p*4+2];if(v<LBm[p])LBm[p]=v;}}
    const rt=new THREE.WebGLRenderTarget(w,h);
    const rd=()=>{R.setRenderTarget(rt);R.clear();R.render(scene,cam);const b=new Uint8Array(w*h*4);R.readRenderTargetPixels(rt,0,0,w,h,b);R.setRenderTarget(null);return b;};
    // 剪影：D＝只畫車、人、動物（其他全藏），D0＝連它們也藏：D≠D0 的像素
    const isAct=new Set(),anc=new Set();for(const a of acts){if(!a.visible)continue;a.traverse(o=>isAct.add(o));for(let p=a.parent;p;p=p.parent)anc.add(p);}
    const sv=[];scene.traverse(o=>{if(o!==scene&&!isAct.has(o)&&!anc.has(o)){sv.push([o,o.visible]);o.visible=false;}});
    // 剪影只算離地 0.15 m 以上（輪胎、腳底貼地的地方本來就會有接觸陰影）：白色材質，片段世界高度 < 底 + 0.15 就丟掉
    const mkW=(base,inst,skin)=>{const m=new THREE.MeshBasicMaterial({color:0xffffff,fog:false,side:THREE.DoubleSide,skinning:!!skin});m.onBeforeCompile=sh=>{sh.uniforms.uBase={value:base};
      sh.vertexShader='uniform float uBase;varying float vWY;varying float vB;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;vB=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;\n#else\n vB=uBase;\n#endif\n vWY=(modelMatrix*wq).y;');
      sh.fragmentShader='varying float vWY;varying float vB;\n'+sh.fragmentShader.replace('void main() {','void main() {\n if(vWY<vB+.15)discard;');};m.customProgramCacheKey=()=>'ovw'+(inst?1:0)+(skin?1:0)+'_'+base.toFixed(3);return m;};
    const swap=[],SW=new Set();for(const a of acts){if(!a.visible)continue;const bb=new THREE.Box3().setFromObject(a),base=a===car?car.position.y:bb.min.y;
     a.traverse(o=>{const om=Array.isArray(o.material)?o.material[0]:o.material;if(!SW.has(o)&&(o.isSprite||o.isPoints||o.isLine||(o.isMesh&&om&&(om.transparent||om.isShaderMaterial||(om.blending!=null&&om.blending!==THREE.NormalBlending))))){SW.add(o);sv.push([o,o.visible]);o.visible=false;return;}   // 車燈光暈、光束、雪痕、玻璃之類半透明或特效著色器的不算車身（透過去看到的是地面）
      if(o.isMesh&&om&&!SW.has(o)&&o.userData&&o.userData.v23){SW.add(o);return;}   // 行人（自己的動作著色器）：照原樣畫（不切腳底）
      if(o.isMesh&&o.material&&!SW.has(o)){SW.add(o);swap.push([o,o.material]);o.material=mkW(isFinite(base)?base:-1e4,!!o.isInstancedMesh,!!o.isSkinnedMesh);}});}
    const Dm=rd(),Dm2=rd();const LM=[];for(const a of acts)a.traverse(o=>{LM.push([o,o.layers.mask]);o.layers.set(31);});const D0=rd(),D02=rd();   // 各畫兩次：每次畫都會動的（雪痕）不算剪影for(const[o,m]of LM)o.layers.mask=m;for(const[o,v]of sv)o.visible=v;   // D0：用圖層藏（遊戲每次畫之前會重設 visible）
    for(const[o,m]of swap){o.material.dispose();o.material=m;}rt.dispose();
    // 剪影往內縮 1 像素（邊緣反鋸齒不算）
    const IN=new Uint8Array(w*h);for(let p=0;p<w*h;p++){const q=p*4;const st=Math.abs(Dm[q]-Dm2[q])+Math.abs(Dm[q+1]-Dm2[q+1])+Math.abs(Dm[q+2]-Dm2[q+2])+Math.abs(D0[q]-D02[q])+Math.abs(D0[q+1]-D02[q+1])+Math.abs(D0[q+2]-D02[q+2]);IN[p]=st<9&&Math.abs(Dm[q]-D0[q])+Math.abs(Dm[q+1]-D0[q+1])+Math.abs(Dm[q+2]-D0[q+2])>=30?1:0;}
    const ER=new Uint8Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;ER[p]=IN[p]&IN[p-1]&IN[p+1]&IN[p-w]&IN[p+w];}
    let mask=0,hit=0,mx=0;const hx=[],HM=[];for(let p=0;p<w*h;p++){if(!ER[p])continue;mask++;const d=LBm[p]-LA[p];if(d>18){hit++;if(window.__OVDBG)HM.push(p);if(hx.length<5)hx.push([p%w,h-1-(p/w|0),d]);}mx=Math.max(mx,d);}
    let shPx=0;for(let p=0;p<w*h;p++)if(LBm[p]-LA[p]>18)shPx++;
    let img=null;if(window.__OVDBG){const cv=document.createElement('canvas');cv.width=w*3;cv.height=h;const g=cv.getContext('2d');for(const[ox,X]of[[0,A],[w,B],[w*2,Dm]]){const id=g.createImageData(w,h);for(let y=0;y<h;y++)id.data.set(X.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(id,ox,0);}
     g.fillStyle='#f0f';for(const p of HM){g.fillRect(p%w,h-1-(p/w|0),1,1);}img=cv.toDataURL('image/png');}
    return{img,s:Math.round(E('sim.s')),uSh:+E('LB.uSh.value').toFixed(2),uE:E('LB.uE.value'),mask,hit,mx,shPx,n:sh.count,acts:acts.filter(a=>a.visible).length,hx};},S);
   tot++;const ok=!r.skip&&r.hit<=5;if(!r.skip&&!ok)bad++;
   if(r.img){fs.writeFileSync(`${process.env.OVDBG}/${HQV}_${k}.png`,Buffer.from(r.img.split(',')[1],'base64'));delete r.img;}
   console.log((r.skip?'SKIP':ok?'ok':'HIT').padEnd(4),HQV,k,JSON.stringify(r));
  }catch(e){console.log('ERR',k,e.message.slice(0,300));}}
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}
 console.log('overlay',HQV,'scenes',tot,'hit',bad);})();
