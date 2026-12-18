// [1.6-EMG] 完成畫面原圖：三台車（棚拍）、無限自駕路救護車經過、雪鏈卡片（山路大雪着脱場）、事故處理練習
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 880 node tools/emg16/final_shots.js → tools/work/emg16/f_*.png
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'emg16');fs.mkdirSync(OUT,{recursive:true});
const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const SET=(hq,season)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season,tires:season==='winter'?'studless':'summer',quality:'high',hq,car:'yaris'});
const INIT=(hq,season)=>`window.__LANG='zh';if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq,season))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`;
(async()=>{
 {const {br,pg,errs}=await open(844,390,2,{init:INIT('on','other')});
  try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.emg16,null,{timeout:120000});
   // A) 棚拍
   const st=await pg.evaluate(()=>{const E=window.__ev,M=window.__dojo.emg16,W=1500,H=900,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;r.setClearColor(0xcfd6de,1);
    const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.85));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);const f=new THREE.DirectionalLight(0xdfe8ff,.35);f.position.set(-6,3,-3);sc.add(f);
    const g=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({color:0x737a82}));g.rotation.x=-Math.PI/2;sc.add(g);const cam=new THREE.PerspectiveCamera(26,W/H,.1,200);const out={};
    for(const kind of['amb','fire','pol']){const o=M.build(kind);o.visible=true;sc.add(o);o.userData.litA.visible=true;o.userData.litB.visible=true;for(const h of o.userData.halos)h.visible=true;
     const L=o.userData.dims.len;cam.position.set(L*.95,L*.38,L*1.05);cam.lookAt(0,o.userData.dims.h*.42,0);r.render(sc,cam);out[kind]=cv.toDataURL('image/png');
     cam.position.set(-L*.9,L*.32,-L*1.0);cam.lookAt(0,o.userData.dims.h*.45,0);o.userData.litB.visible=false;r.render(sc,cam);out[kind+'_r']=cv.toDataURL('image/png');sc.remove(o);}return out;});
   for(const k in st)save('f_studio_'+k,st[k]);
   // B) 無限自駕路：救護車從後方經過，玩家靠左停、對向車讓到路邊
   const rd=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,X=D.g23,M=D.emg16;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
    let sd=null;for(let s=1;s<400&&sd==null;s++){const g=X.genSummer23(s);const ev=M.prep({key:'endless',endless:true,_sum23:true},g.ev23.map(e=>Object.assign({},e)));const a=ev.find(e=>e.k==='amb');if(a&&a.dir==='rear'&&a.v==='amb')sd=s;}
    D.settings.season='other';D.setTod('day');D.seed(sd);D.openBrief(idx('endless'));D.startLevel(idx('endless'));const G=E('G23'),e=G.ev.find(q=>q.k==='amb');X.placeSim(e.s-50,1.5,40/3.6);
    let t=0;while(D.state()==='run'&&t<80){D.runFrame(1/60,D.coachPolicy());t+=1/60;if(e.ph==='come'&&e.as-D.sim.s>-9&&e.as-D.sim.s<-6&&D.sim.speed<0.5)break;}
    const R=E('renderer'),S=E('scene'),PA=E('posAt'),sim=E('sim'),sz=R.getSize(new THREE.Vector2());const shot=(a,b,fov)=>{const c=new THREE.PerspectiveCamera(fov,sz.x/sz.y,.1,3000);c.position.set(a.x,a.y,a.z);c.lookAt(b.x,b.y,b.z);R.render(S,c);return R.domElement.toDataURL('image/png');};
    const up=(p,h)=>({x:p.x,y:p.y+h,z:p.z});E('emgFlash')(E('g23Pool')().amb,0.05);E('updateCarVisual')(0,performance.now());
    return{a:shot(up(PA(sim.s-22,0.6),4.2),up(PA(sim.s+12,0.4),0.9),46),b:shot(up(PA(sim.s+16,-3.6),1.7),up(PA(sim.s-6,0.2),1.1),40),rel:e.as-sim.s,t};});
   save('f_road_a',rd.a);save('f_road_b',rd.b);console.log('road rel',rd.rel,rd.t);
   if(process.env.ONLY==='road')return;
   // D) 事故處理練習（選單＋大補帖），點錯一張看教練說明；再一張是結果
   await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=false;E('openMenu')();const M=D.emg16;M.accOpen('road');M.pick('立刻停車，不離開現場');M.pick('雙黃燈，能動就移到路邊');M.pick('先問租車公司要不要報警');});
   await pg.waitForTimeout(700);fs.writeFileSync(path.join(OUT,'f_acc_coach.png'),await pg.screenshot());
   await pg.evaluate(()=>{const M=window.__dojo.emg16;M.EMG.ui.coach=null;for(const s of M.ACC.road.steps.slice(2))M.pick(s);});await pg.waitForTimeout(500);fs.writeFileSync(path.join(OUT,'f_acc_res.png'),await pg.screenshot());
   await pg.evaluate(()=>{const M=window.__dojo.emg16;M.close(true);const I=window.__dojo.IAP;I.owned=true;M.accOpen('hwy');M.pick('雙黃燈，停到路肩');M.pick('發炎筒＋三角警示牌');});await pg.waitForTimeout(500);fs.writeFileSync(path.join(OUT,'f_acc_hwy.png'),await pg.screenshot());
  }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}
 // C) 山路大雪：チェーン着脱場、卡片
 if(process.env.ONLY!=='road'){const {br,pg,errs}=await open(844,390,2,{init:INIT('on','winter')});
  try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.emg16,null,{timeout:120000});
   const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,X=D.g23,M=D.emg16;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='mtnsnow'),C=M.EMG.CH;D.openBrief(i);D.startLevel(i);
    X.placeSim(C-46,1.5,0);for(let k=0;k<20;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const R=E('renderer'),S=E('scene'),PA=E('posAt'),sz=R.getSize(new THREE.Vector2());
    const shot=(a,b,fov)=>{const c=new THREE.PerspectiveCamera(fov,sz.x/sz.y,.1,3000);c.position.set(a.x,a.y,a.z);c.lookAt(b.x,b.y,b.z);R.render(S,c);return R.domElement.toDataURL('image/png');};const up=(p,h)=>({x:p.x,y:p.y+h,z:p.z});
    E('updateCarVisual')(0,performance.now());const lot=shot(up(PA(C-20,-2.2),4.6),up(PA(C+1,7.5),0.4),52);X.placeSim(C+1,6.4,0.25);let t=0;while(t<2&&!M.EMG.ui){D.runFrame(1/60,{thr:0,brk:1,steer:0});t+=1/60;}D.manual=false;return{lot,open:!!M.EMG.ui};});
   save('f_chain_lot',r.lot);await pg.waitForTimeout(900);await pg.evaluate(()=>{const M=window.__dojo.emg16;M.pick('開進チェーン着脱場');M.pick('P 檔、手煞車、雙黃燈');});await pg.waitForTimeout(600);
   fs.writeFileSync(path.join(OUT,'f_chain_ui.png'),await pg.screenshot());await pg.evaluate(()=>{const M=window.__dojo.emg16;M.pick('有雪胎就不用裝');});await pg.waitForTimeout(500);fs.writeFileSync(path.join(OUT,'f_chain_coach.png'),await pg.screenshot());console.log('chain open',r.open);
  }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}
})();
