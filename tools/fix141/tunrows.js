// [1.4.1-WARM] 隧道洞口外那一列（FX 原本多壓的 r0／r1）：舊程式會把哪些頂點壓到路面＋0.2 m、原本多高
const {open}=require('../hitch/probe');
(async()=>{const {br,pg,errs}=await open();
 try{for(const LV of (process.env.LV||'fuji,gifu').split(',')){const r=await pg.evaluate(async(LV)=>{const E=window.__ev,D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key===LV);D.manual=true;D.startLevel(i);
   const lv=E('L'),T=lv.tunnel,pts=E('pts'),world=E('world'),N=pts.length,MAT=E('MAT'),out=[];
   for(const g of world.children){if(!(g.isGroup&&g.children[0]&&g.children[0].material===MAT.terrain))continue;const P=g.children[0].geometry.attributes.position.array,cols=P.length/3/N;if(cols!==Math.round(cols))continue;
    for(const r of[Math.floor(T.s0)-1,Math.ceil(T.s1)+1]){const p=pts[r],off=E('gameOff')(lv,p.s),c0=Math.cos(p.h),s0=Math.sin(p.h);
     for(let c=0;c<cols;c++){const q=(r*cols+c)*3,dd=(P[q]-p.x)*c0-(P[q+2]-p.z)*s0,ad=dd>0?dd:-dd-off;if(ad>5&&ad<5.6)out.push({r,s:+p.s.toFixed(1),side:dd>0?'L':'R',ad:+ad.toFixed(2),h:+(P[q+1]-p.y).toFixed(2)});}}}
   return{s0:T.s0,s1:T.s1,stat:D.fx.FX.stat.tun,rows:out};},LV);console.log(LV,JSON.stringify(r));}}
 finally{console.log('errs',JSON.stringify(errs.slice(0,3)));await br.close();}})();
