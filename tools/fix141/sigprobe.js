// [1.4.1-WARM] 自由練習／無限雪路（冬）：每個路口前 60 m，前方路口的號誌是綠燈（紅燈不亮）；燈對到的路口離燈多遠；跟舊的 locate 對法差幾支
const {open}=require('../hitch/probe');
(async()=>{const {br,pg,errs}=await open();
 try{for(const LV of (process.env.LV||'free,endless').split(',')){const r=await pg.evaluate(async(LV)=>{const E=window.__ev,D=window.__dojo;E("settings.season='winter'");const i=D.LEVELS.findIndex(l=>l.key===LV);D.manual=true;D.startLevel(i);
   const CR=E('CR'),SIG_C=E('SIG_C'),out={cr:CR.length,checked:0,bad:[],far:0,maxD:0,oldDiff:0,greenN:0};
   for(const c of CR.slice(0,6)){D.teleport(Math.max(5,c-60),30/3.6);for(let n=0;n<3;n++){D.runFrame(1/30,{thr:0,brk:0,steer:0});E('frame()');}
    const s=E('sim.s'),R=E('SIG.reg');for(const e of R){if(!e.cr||e.ob||e.fx141==null)continue;const ds=e.fx141-s;if(!(ds>-30&&ds<240))continue;if(Math.abs(e.fx141-c)>1)continue;out.checked++;
     const col=e.m.material.color,K=e.k;const want=K==='g'?SIG_C.lit.g:K==='r'?SIG_C.off.r:K==='y'?SIG_C.off.y:null;if(want&&!col.equals(want))out.bad.push(K+'@'+Math.round(c));if(K==='g')out.greenN++;}}
   for(const e of E('SIG.reg')){if(!e.cr||e.fx141==null)continue;const q=E('posAt')(e.fx141,1.5),d=Math.hypot(q.x-e.p.x,q.z-e.p.z);out.maxD=Math.max(out.maxD,+d.toFixed(1));if(d>30)out.far++;
    const lc=E('locate')(e.p.x,e.p.z,0);let bx=CR[0],bd=1e9;for(const c of CR){const dd=Math.abs(lc.s-c);if(dd<bd){bd=dd;bx=c;}}if(bx!==e.fx141)out.oldDiff++;}
   out.state=E('state');return out;},LV);console.log((r.checked>0&&!r.bad.length&&!r.far&&r.greenN>0?'PASS':'FAIL'),LV,JSON.stringify(r));}}
 finally{console.log('errs',JSON.stringify(errs.slice(0,3)));await br.close();}})();
