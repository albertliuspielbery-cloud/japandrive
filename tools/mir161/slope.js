// [1.6.1-MIR] 坡上驗證（合併 [1.6.1-PHY] 後）：車內群組 VCK.grp 相對車身網格的姿態，平地和坡上要一樣 → 鏡座／上緣框的座標假設成立
// 用法：node tools/mir161/slope.js <hq> <車,…>（ROOF=1 小跑車車頂開；LV=hakone、FLAT=1350、SLOPE=560）
const {open,frames}=require('../hq/lib');const HQV=process.argv[2]||'off',CARS=(process.argv[3]||'rs15,ryusei,yaris').split(',');
const LV=process.env.LV||'hakone',FL=+(process.env.FLAT||1350),SL=+(process.env.SLOPE||560);
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:CARS[0]});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','in');localStorage.setItem('snowdojo.roof15','${process.env.ROOF==='1'?1:0}');}`});
 try{for(const car of CARS){const r=await pg.evaluate(async([car,HQV,LV,FL,SL])=>{const D=window.__dojo,E=window.__ev,T=window.THREE;const st=E('settings');st.car=car;D.setCar(car);if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(true);const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());
   const frame=()=>new Promise(r=>requestAnimationFrame(()=>r()));const out={car,open:E('C15.open')};
   const at=async s=>{D.teleport(s,12/3.6);for(let n=0;n<70;n++){const p=D.coachPolicy();const v=D.sim.u;p.thr=v<12/3.6-0.3?0.5:0;p.brk=v>12/3.6+0.5?0.3:0;D.runFrame(1/60,p);}await frame();await frame();await frame();
    const body=E('m161Body')(),g=E('VCK').grp;g.updateMatrixWorld(true);body.updateMatrixWorld(true);const rel=new T.Matrix4().copy(g.matrixWorld).invert().multiply(body.matrixWorld);
    let K=null;try{K=E('typeof PHY161!=="undefined"?PHY161.ck:null');}catch(e){}const M=E('M161');
    return{s:Math.round(D.sim.s),g:+(E('L').grade(D.sim.s)*100).toFixed(1),phy:K?{app:K.app,p:+(K.p*180/Math.PI).toFixed(2),dy:+(K.dy*100).toFixed(1)}:null,rel:Array.from(rel.elements),
     dbg:JSON.stringify(M.dbg||[]),mount:!!(M.mount&&M.mount.visible),rail:!!(M.rail&&M.rail.visible),railKey:M.railKey||'',wheel:!!M.wb,cut:M.wb?M.wb.g.index.count/3:0};};
   const a=await at(FL),b=await at(SL);let d=0;for(let k=0;k<16;k++)d=Math.max(d,Math.abs(a.rel[k]-b.rel[k]));
   out.flat={s:a.s,g:a.g,phy:a.phy,mount:a.mount,rail:a.rail,wheel:a.wheel};out.slope={s:b.s,g:b.g,phy:b.phy,mount:b.mount,rail:b.rail,wheel:b.wheel,cut:b.cut};out.relMaxDiff=+d.toExponential(2);out.dbgSame=a.dbg===b.dbg;out.railSame=a.railKey===b.railKey;out.dbg=b.dbg.slice(0,300);
   return out;},[car,HQV,LV,FL,SL]);console.log(JSON.stringify(r));}}
 finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
