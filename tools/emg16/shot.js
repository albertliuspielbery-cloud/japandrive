// [1.6-EMG] 設計預覽用：無限自駕路（夏季）裡現有的救護車／消防車從後方鳴笛接近，拍遊戲畫面（追車視角＋往後看的「後照鏡」視角）
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 880 node tools/emg16/shot.js [fire]
// 輸出 tools/work/emg16/amb_main.png、amb_mirror.png（fire 參數＝消防車）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'emg16');fs.mkdirSync(OUT,{recursive:true});
const FIRE=process.argv[2]==='fire';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris'});
const INIT=`window.__LANG='zh';if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});}`;
(async()=>{const {br,pg,errs}=await open(932,430,1.5,{init:INIT});
 try{await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async(FIRE)=>{const D=window.__dojo,E=window.__ev;D.manual=true;
   const i=D.LEVELS.findIndex(l=>l.key==='endless');D.startLevel(i);
   for(let k=0;k<30;k++)D.runFrame(1/60,D.coachPolicy());
   const G=E('G23'),sim=E('sim');let ev=G.ev.find(e=>e.k==='amb'&&e.s>sim.s+80&&e.s<sim.s+500);
   if(!ev){G.ev=G.ev.filter(e=>e.k!=='amb');/* 這條隨機路線沒有救護車：找一段直線（無彎）臨時放一個 */const L=E('L');let a=0,x=-1;for(const sg of L.segs){const n=Math.round(sg.len);if(!sg.r&&n>150&&a>sim.s+60){x=a+30;break;}a+=n;}if(x<0)return{err:'no straight',segs:L.segs.slice(0,30).map(q=>(q.r?'c':'s')+Math.round(q.len)).join(' ')};ev={k:'amb',s:x,fire:FIRE};G.ev=G.ev.filter(e=>Math.abs((e.s0??e.s)-x)>400);G.ev.push(ev);G.ev.sort((p,q)=>(p.s0??p.s)-(q.s0??q.s));}
   ev.fire=FIRE;
   let t=0,rel=null;while(t<150){D.runFrame(1/60,D.coachPolicy());t+=1/60;const A=G.amb;if(A&&A.ph==='come'){rel=A.as-sim.s;if(rel>-13)break;}}
   const R=E('renderer'),S=E('scene'),C=E('camera'),P=E('g23Pool')(),o=FIRE?P.fire:P.amb;const bar=FIRE?P.fireBar:P.ambBar;if(bar)bar.visible=true;
   const PA=E('posAt'),sz=R.getSize(new THREE.Vector2());
   const shotAt=(from,to,fov,asp)=>{const c=new THREE.PerspectiveCamera(fov,asp,0.1,3000);c.position.set(from.x,from.y,from.z);c.lookAt(to.x,to.y,to.z);c.updateProjectionMatrix();R.setSize(sz.x,Math.round(sz.x/asp),false);R.render(S,c);const u=R.domElement.toDataURL('image/png');return u;};
   const up=(p,h)=>({x:p.x,y:p.y+h,z:p.z});
   const main=shotAt(up(PA(sim.s-26,0.2),5.2),up(PA(sim.s+10,0.6),0.6),44,sz.x/sz.y);
   const mir=shotAt(up(PA(sim.s+0.3,sim.d-0.2),1.25),up(PA(sim.s-40,sim.d-1.6),1.0),30,2.6);
   const ex={};for(const[nm,ob,br] of [['amb',P.amb,P.ambBar],['fire',P.fire,P.fireBar]]){if(br)br.visible=true;const vis=ob.visible;ob.visible=true;const q=PA(sim.s+60,-1.4);ob.position.set(q.x,q.y,q.z);ob.rotation.set(0,q.h,0);ob.updateMatrixWorld(true);
    const f=PA(sim.s+67,-4.2);ex[nm]=shotAt(up(f,1.7),up(q,1.0),36,1.5);ob.visible=vis;
    const kids=[];ob.traverse(m=>{if(m.isMesh)kids.push((m.material&&m.material.color?m.material.color.getHexString():'?')+(m.visible?'':'(h)'));});ex[nm+'_c']=kids.join(',');}
   R.setSize(sz.x,sz.y,false);const car={position:new THREE.Vector3()};
   return{ex,main,mir,rel,t,kmh:E('g23Kmh')(),d:sim.d,dbg:{cp:car.position.toArray().map(v=>+v.toFixed(1)),op:o.position.toArray().map(v=>+v.toFixed(1)),ov:o.visible,par:o.parent&&o.parent.type,cam:C.position.toArray().map(v=>+v.toFixed(1)),s:sim.s,evs:ev.s,ph:ev.ph,init:ev.init,keys:G.ev.map(e=>e.k+':'+(e.s0??e.s)).join(' '),lv:G.lvKey,on:G.on}};},FIRE);
  if(r.err){console.log(JSON.stringify(r));return;}
  const sv=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
  sv((FIRE?'fire':'amb')+'_main',r.main);sv((FIRE?'fire':'amb')+'_mirror',r.mir);sv('studio_amb',r.ex.amb);sv('studio_fire',r.ex.fire);console.log(r.ex.amb_c);console.log(r.ex.fire_c);console.log(JSON.stringify(r.dbg));console.log('rel',r.rel,'t',r.t,'kmh',r.kmh,'d',r.d);
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
