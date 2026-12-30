// [1.6.1-PHY] 坡道起步：後滑中踩油門能往前、R 檔往前滑時踩油門能往後、後滑速度合理、平地起步不變；車內視角俯仰隨坡度微調
// 用法（App 打包，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/thill161.js；ONLY=hill,rev,flat,src,cam,lamp
//   hill：箱根 7% 直線（s=530），D 檔煞停後放開 2 秒 → 往後滑（≤3 km/h）；鍵盤全油門 → 1.5 秒內轉正、4 秒後 >10 km/h；後滑 6 秒也不超過 3 km/h
//         PHY161.off（原本行為）對照：同樣操作 4 秒後還在往後（證明測得到這個 bug）
//   rev：車頭朝下坡、R 檔，放開 → 往前滑；按 ↑（R 檔＝倒車）→ 1.5 秒內轉成往後、不會被當成換 D；倒車過（revMoved）也一樣
//   flat：平地（s=1350）D 檔全油門／半油門 3 秒、R 檔倒車 2 秒：速度曲線和 PHY161.off 完全相同
//   src：鍵盤（↑）、觸控踏板（類比 0.8）、手把扳機（0.8）都走 readInput：後滑中踩下去都能在 1.5 秒內往前
//   cam：車內視角：上坡（7% 接髮夾彎前）往下看 0.5～9°；平地＝0；追車視角不動；額外俯仰每幀變化 ≤0.004 rad（平滑）、過坡度階梯時鏡頭淨俯仰不跳
//        交叉審查：車內群組（VCK.grp）跟車身固定（鏡頭往下看時角度差 <0.01°、位置＝基本眼位）；箱根 7% 前方 20 m 路面在導航條上緣上方（畫面 y 比導航條小 ≥20 px）
//   lamp：反轉阻力（交叉審查）：倒滑 ≤2 m/s 全額、3 m/s 一半、≥4 m/s 為 0；冰上每一軸分到的不超過該軸剩下抓地的 0.8（兩驅＝前輪）；
//         01 雪坡起步冰面後滑（VSC 開／關）、冰上高速倒退（像撞牆彈回）、06 甩尾打轉（VSC 關）：反轉阻力作用的那幾幀沒有輪子空轉／TRC；
//         stats.spinT、TRC、VSC 燈幀數不比 PHY161.off 多
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,600));};
const ONLY=(process.env.ONLY||'hill,rev,flat,src,cam,lamp').split(','),want=k=>ONLY.includes(k);
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'off',car:'yaris',weather:'clear'});
const INIT=`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','out');}`;
const LIB=`window.__h=(()=>{const D=window.__dojo,E=window.__ev,c=D.sim;
 const start=()=>{const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.manual=true;D.camHook=null;D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});};
 const quiet=()=>{try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}catch(e){}try{const st=D.L()._st;if(st&&st.npc)for(const n of st.npc)n.hide=true;}catch(e){}};
 const place=(s,dpsi,gear)=>{E('placeSim')(s,E('LANE'),dpsi,0);Object.assign(c,{u:0,v:0,r:0,speed:0,ax:0,thr:0,brk:0,engF:0,gear:gear||'D',revMoved:false,rHold:0,fHold:0,aF:0,aR:0,steer:0,thrT:0,brkT:0});E('cam.init=false;physAcc=0');quiet();};
 const run=(sec,inp,f)=>{const log=[];for(let n=0;n<Math.round(sec*60);n++){const i=typeof inp==='function'?inp():inp;D.runFrame(1/60,i);if(f)f(n);log.push(c.u*3.6);}return log;};
 return{D,E,c,start,quiet,place,run};})();`;
(async()=>{const P=await open(390,844,1,{init:INIT});const pg=P.pg;
 await pg.waitForTimeout(1500);await pg.evaluate(LIB+';0');
 const EV=f=>pg.evaluate(f);
 try{
 await EV(()=>window.__h.start());
 if(want('hill')){
  await EV(()=>window.__h.start());
  const r=await EV(()=>{const {E,c,place,run}=window.__h;const P=E('PHY161');const out={};
   const one=(off)=>{P.off=off;place(530,0,'D');run(.5,{thr:0,brk:1,steer:0});const g=E('L').grade(c.s);
    const roll=run(2,{thr:0,brk:0,steer:0});const thr=run(4,{thr:1,brk:0,steer:0,analog:false});
    const tPos=thr.findIndex(v=>v>0);return{g:+g.toFixed(3),roll2:+roll[roll.length-1].toFixed(2),tPos:tPos<0?-1:+(tPos/60).toFixed(2),v4:+thr[thr.length-1].toFixed(1),gear:c.gear};};
   out.fix=one(false);out.orig=one(true);P.off=false;
   place(530,0,'D');run(.5,{thr:0,brk:1,steer:0});const long=run(6,{thr:0,brk:0,steer:0});out.roll6=+Math.min(...long).toFixed(2);out.s6=+c.s.toFixed(1);
   return out;});
  ok('hill-grade7',r.fix.g>0.06,r.fix.g);
  ok('hill-rollback',r.fix.roll2<-0.2&&r.fix.roll2>=-3,r.fix);
  ok('hill-throttle-forward',r.fix.tPos>=0&&r.fix.tPos<=1.5&&r.fix.v4>10&&r.fix.gear==='D',r.fix);
  ok('hill-rollback-bounded',r.roll6>=-3,{roll6:r.roll6,s6:r.s6});
  ok('hill-orig-bug-seen',r.orig.v4<0,r.orig);
 }
 if(want('rev')){
  await EV(()=>window.__h.start());
  const r=await EV(()=>{const {E,c,place,run}=window.__h;const out={};
   for(const moved of [false,true]){place(530,Math.PI,'R');c.revMoved=moved;run(.5,{thr:0,brk:1,steer:0});c.revMoved=moved;
    const roll=run(1.5,{thr:0,brk:0,steer:0});const thr=run(4,{thr:1,brk:0,steer:0});const tNeg=thr.findIndex(v=>v<0);
    out[moved?'moved':'fresh']={roll:+roll[roll.length-1].toFixed(2),tNeg:tNeg<0?-1:+(tNeg/60).toFixed(2),v4:+thr[thr.length-1].toFixed(1),gear:c.gear};}
   return out;});
  for(const k of ['fresh','moved']){const x=r[k];ok('rev-'+k+'-rollfwd',x.roll>0.2&&x.roll<=3,x);ok('rev-'+k+'-throttle-back',x.tNeg>=0&&x.tNeg<=1.5&&x.v4<-5&&x.gear==='R',x);}
 }
 if(want('flat')){
  await EV(()=>window.__h.start());
  const r=await EV(()=>{const {E,c,place,run}=window.__h;const P=E('PHY161');const out={};
   const tr=(off,gear,inp,sec)=>{P.off=off;place(1350,0,gear);run(.3,{thr:0,brk:1,steer:0});return run(sec,inp).map(v=>+v.toFixed(6));};
   for(const [k,gear,inp,sec] of [['full','D',{thr:1,brk:0,steer:0},3],['half','D',{thr:.5,brk:0,steer:0,analog:true},3],['rev','R',{thr:1,brk:0,steer:0},2],['coast','D',{thr:0,brk:0,steer:0},2]]){
    const a=tr(false,gear,inp,sec),b=tr(true,gear,inp,sec);const di=a.findIndex((v,i)=>v!==b[i]);out[k]={same:di<0,di,min:Math.min(...a),end:a[a.length-1],grade:+E('L').grade(c.s).toFixed(3)};}
   P.off=false;return out;});
  for(const k of Object.keys(r))ok('flat-'+k+'-same',r[k].same&&r[k].grade===0,r[k]);
  ok('flat-full-moves',r.full.end>15,r.full.end);ok('flat-rev-moves',r.rev.end<-5,r.rev.end);
 }
 if(want('src')){
  await EV(()=>window.__h.start());
  const r=await EV(()=>{const {E,c,place,run}=window.__h;const out={};const keys=E('keys'),touch=E('touch');
   const mk=b=>{const a=[];for(let i=0;i<17;i++)a.push({pressed:false,value:0});a[7]={pressed:b>0.5,value:b};return{axes:[0,0,0,0],buttons:a,connected:true};};
   const reset=()=>{keys.arrowup=false;touch.gasOn=false;touch.gas=0;E('pad=null');};
   for(const src of ['key','touch','pad']){reset();place(530,0,'D');run(.5,{thr:0,brk:1,steer:0});run(2,{thr:0,brk:0,steer:0});const roll=c.u*3.6;
    window.__padObj=mk(.8);if(src==='key')keys.arrowup=true;if(src==='touch'){touch.gasOn=true;touch.gas=.8;}
    const log=run(3,()=>{if(src==='pad')E('pad=window.__padObj');return E('readInput')();});reset();
    const t=log.findIndex(v=>v>0);out[src]={roll:+roll.toFixed(2),t:t<0?-1:+(t/60).toFixed(2),v3:+log[log.length-1].toFixed(1)};}
   return out;}).catch(e=>({err:String(e)}));
  // 手把：頁面裡要先放一個假的 pad 物件
  if(r.err)console.log('src err',r.err);
  for(const k of ['key','touch','pad']){const x=r[k]||{};ok('src-'+k,x.roll<0&&x.t>=0&&x.t<=1.5&&x.v3>5,x);}
 }
 if(want('cam')){
  await EV(()=>window.__h.start());
  const r=await EV(async()=>{const {D,E,c,place,run}=window.__h;const out={};const K=E('PHY161').ck;const view=E('visSetView');
   const frame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
   // 車內，上坡接近髮夾彎：手動開 20 km/h（不渲染，只跑 runFrame＋updateCamera 由遊戲迴圈）
   view(true);place(540,0,'D');c.u=c.speed=15/3.6;const ps=[],nets=[],ths=[];
   run(2.5,()=>({thr:c.u<15/3.6?.4:0,brk:0,steer:E('(()=>{const a=posAt(Math.min(sim.s+6,totalLen-1),LANE);return clamp(wrapA(Math.atan2(a.x-sim.x,a.z-sim.z)-sim.psi)*2.2,-1,1);})()')}),()=>{E('updateCamera')(1/60,false);ps.push(K.p);nets.push(K.net);ths.push(Math.atan(E('L').grade(c.s)*Math.cos(E('wrapA')(c.psi-c.roadH))));});
   out.upP=+ps[ps.length-1].toFixed(4);out.upMin=+Math.min(...ps).toFixed(4);out.act=K.act;
   let dmax=0,njump=0;for(let i=1;i<ps.length;i++){dmax=Math.max(dmax,Math.abs(ps[i]-ps[i-1])-Math.abs(ths[i]-ths[i-1]));njump=Math.max(njump,Math.abs(nets[i]-nets[i-1]));}
   out.dmax=+dmax.toFixed(5);out.netJump=+njump.toFixed(5);out.thJump=+Math.max(...ths.slice(1).map((v,i)=>Math.abs(v-ths[i]))).toFixed(4);
   // 平地
   place(1350,0,'D');run(.5,{thr:0,brk:1,steer:0},()=>E('updateCamera')(1/60,false));out.flatP=K.p;
   // 真的畫一幀：鏡頭真的往下轉（跟沒有修正時比）
   place(560,0,'D');E('PHY161').ck.on=false;run(.3,{thr:0,brk:1,steer:0});await frame();await frame();const q0=E('camera').getWorldDirection(new window.THREE.Vector3()).y;
   E('PHY161').ck.on=true;place(560,0,'D');run(.3,{thr:0,brk:1,steer:0});await frame();await frame();const q1=E('camera').getWorldDirection(new window.THREE.Vector3()).y;out.dirY=[+q0.toFixed(4),+q1.toFixed(4)];out.renderP=K.p;
   // 交叉審查：車內群組跟車身固定（不跟著額外俯仰、不跟著抬眼）；前方 20 m 路面在導航條上緣上方
   {const T=window.THREE,cam=E('camera'),body=E('car').userData.body,g=E('VCK').grp;g.updateMatrixWorld(true);
    const qb=body.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI));
    out.grpDeg=+(qb.angleTo(g.getWorldQuaternion(new T.Quaternion()))*180/Math.PI).toFixed(4);out.camGrpDy=+((cam.position.y-g.position.y)*100).toFixed(2);out.dy=+(K.dy*100).toFixed(2);out.app=K.app;
    const py=v=>{const q=v.clone().project(cam);return Math.round((1-q.y)/2*innerHeight);};const q=E('posAt')(Math.min(c.s+20,E('totalLen')-1),c.d);out.road20=py(new T.Vector3(q.x,q.y,q.z));
    const H=E('typeof N1HUD!=="undefined"?N1HUD:null');if(H&&H.m&&H.m.visible){H.m.geometry.computeBoundingBox();const bb=H.m.geometry.boundingBox;out.navTop=py(new T.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,0).applyMatrix4(H.m.matrixWorld));}else out.navTop=null;}
   // 追車視角
   view(false);place(560,0,'D');run(.5,{thr:0,brk:1,steer:0},()=>E('updateCamera')(1/60,false));out.chaseAct=K.act;out.chaseP=K.p;out.state=D.state();
   return out;});
  const M=0.157;
  ok('cam-uphill-looks-down',r.upP<=-0.5*Math.PI/180&&r.upMin>=-M-1e-9&&r.act,r);
  ok('cam-smooth',r.dmax<=0.004&&r.netJump<=0.004,{dmax:r.dmax,netJump:r.netJump,thJump:r.thJump});
  ok('cam-flat-zero',Math.abs(r.flatP)<1e-6,r.flatP);
  ok('cam-render-down',r.dirY[1]<r.dirY[0]-0.003,{dirY:r.dirY,p:r.renderP});
  ok('cam-chase-untouched',r.chaseAct===false&&r.chaseP===0,{act:r.chaseAct,p:r.chaseP});
  ok('cam-grp-bodyfixed',r.app===true&&r.renderP<-0.01&&r.grpDeg<0.01&&Math.abs(r.camGrpDy-r.dy)<0.05,{grpDeg:r.grpDeg,camGrpDy:r.camGrpDy,dy:r.dy,p:r.renderP});
  ok('cam-road-above-nav',r.navTop!=null&&r.road20<=r.navTop-20,{road20:r.road20,navTop:r.navTop});
 }
 if(want('lamp')){
  await EV(()=>window.__h.start());
  const r=await EV(()=>{const {D,E,c,run}=window.__h;const P=E('PHY161'),drv=E('phy161Drive'),V=E('VEH'),S=E('settings'),out={};const vsc0=S.vsc;
   // 單元：淡出、抓地上限（engF＝0、沒煞車；capF 很大＝不限）
   const t={engF:0,brk:0,FyF:0,FyR:0};const f=u=>drv(t,false,u,1e9,1e9)/V.m;out.fade={u1:+f(-1).toFixed(3),u2:+f(-2).toFixed(3),u3:+f(-3).toFixed(3),u4:+f(-4).toFixed(3),u6:+f(-6).toFixed(3)};
   // 冰：前後軸抓地上限都設很小 → 每一軸分到的反轉阻力（依前後輪驅動分配）不超過該軸的 0.8
   const capIce=0.08*V.m*9.81*0.6,w4=S.drive==='4wd',fd=V.layout&&V.layout!=='ff'?E('gameDriveSplit')(w4,5.4)[0]:(w4?.6:1);out.cap={cap:+(capIce/V.m).toFixed(3),cr:+(drv(t,false,-1.5,capIce,capIce)/V.m).toFixed(3),drive:S.drive,fd};
   // 情境：每幀記 空轉／TRC／VSC 燈、反轉阻力作用時有沒有空轉或 TRC
   const cnt=(sec,inp)=>{const o={spin:0,trc:0,vsc:0,crBad:0,crOn:0};for(let n=0;n<Math.round(sec*60)&&D.state()==='run';n++){D.runFrame(1/60,typeof inp==='function'?inp():inp);if(c.spin)o.spin++;if(c.trcOn)o.trc++;if(c.vscOn)o.vsc++;if(P.cr>0){o.crOn++;if(c.spin||c.trcOn)o.crBad++;}}
    const st=D.stats();o.spinT=+st.spinT.toFixed(3);o.trcT=+st.trcT.toFixed(3);return o;};
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
   const both=(fn)=>{const a={};for(const off of[false,true]){P.off=off;a[off?'off':'on']=fn();}P.off=false;return a;};
   // ① 01 雪坡起步：起步冰面，D 檔放開煞車後滑（VSC 開、關）
   for(const v of['on','off']){out['ice01_'+v]=both(()=>{S.vsc=v;D.startLevel(idx('start'));Object.assign(c,{u:0,v:0,r:0,thr:0,brk:1});cnt(.5,{thr:0,brk:1,steer:0});return Object.assign(cnt(3,{thr:0,brk:0,steer:0}),{key:c.keyF,u:+c.u.toFixed(2)});});}
   // ② 冰上高速倒退（像撞牆彈回）：06 冰面 s=190，D 檔、倒退 6／3 m/s、沒踩油門
   S.vsc='off';for(const u0 of[6,3]){out['bounce'+u0]=both(()=>{D.startLevel(idx('over'));E('placeSim')(190,E('LANE'),0,0);Object.assign(c,{u:-u0,v:0,r:0,speed:u0,ax:0,thr:0,brk:0,engF:0,gear:'D',aF:0,aR:0,steer:0});return Object.assign(cnt(1.5,{thr:0,brk:0,steer:0}),{key:c.keyF});});}
   // ③ 06 甩尾（VSC 關）：教練開到甩尾點，之後不反打、輕踩油門 → 打轉、可能倒退
   out.spin06=both(()=>{D.startLevel(idx('over'));let k=0;while(D.state()==='run'&&!D.L()._st.kicked&&k++<1200)D.runFrame(1/60,D.coachPolicy());return Object.assign(cnt(12,{thr:.25,brk:0,steer:0}),{kicked:!!D.L()._st.kicked,minU:+c.u.toFixed(2)});});
   S.vsc=vsc0;return out;});
  const F=r.fade;ok('lamp-fade',F.u1>0.5&&F.u2>=F.u1&&Math.abs(F.u3-0.8)<0.01&&F.u4===0&&F.u6===0,F);
  ok('lamp-cap-ice',r.cap.cr>0&&r.cap.cr*r.cap.fd<=0.8*r.cap.cap+1e-3&&r.cap.cr*(1-r.cap.fd)<=0.8*r.cap.cap+1e-3,r.cap);
  for(const k of['ice01_on','ice01_off','bounce6','bounce3','spin06']){const x=r[k];
   ok('lamp-'+k,x.on.crBad===0&&x.on.spin<=x.off.spin&&x.on.trc<=x.off.trc&&x.on.vsc<=x.off.vsc+2&&x.on.spinT<=x.off.spinT+1e-6,x);}
 }
 }catch(e){console.log('ERR',String(e).slice(0,500));res.push(['run',false]);}
 const errs=P.errs.filter(e=>!/favicon|net::/.test(e));ok('no-page-errors',errs.length===0,errs.slice(0,3));
 const nf=res.filter(x=>!x[1]).length;console.log(`SUMMARY thill161: ${res.length-nf}/${res.length} PASS`+(nf?` (${nf} FAIL)`:''));
 await P.br.close();})();
