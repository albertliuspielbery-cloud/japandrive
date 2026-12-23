// [1.8-FIX] 修前修後的圖：node tools/fix18/shots.js <標籤>（APP17＝要拍的 app/www/index.html）→ tools/work/fix18/<標籤>_wheel_<關卡>.png、_card_<zh|en>.png
//   輪子：高畫質、一般追車鏡頭，找一台已經換成遠景網格（20 公尺外）的車流，以它為中心裁出來放大。同一關、同一秒、同一台
const T=require('../p17c/tlib');const fs=require('fs'),path=require('path');const TAG=process.argv[2]||'x',OUT=path.join(T.env.WORK,'fix18');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {pg,ctx}=await T.page({hq:'on',dpr:3,vp:{width:400,height:700}});
 for(const [k,s0]of[['city',60],['hwy',80],['sapporo',60]]){const r=await pg.evaluate(async([k,s0])=>{const Ev=window.__ev,D=window.__dojo;D.manual=true;D.camHook=null;D.startLevel(D.LEVELS.findIndex(l=>l.key===k));Ev('cd=0');const raf=n=>new Promise(r=>{let i=0;const f=()=>++i>=n?r():requestAnimationFrame(f);requestAnimationFrame(f);});
    const V=new window.THREE.Vector3(),all=()=>{const S=[];Ev('scene').traverse(o=>{if(o.userData&&o.userData.wheels&&o.userData.c161&&o!==Ev('car')&&o.visible)S.push(o);});return S;};let best=null;
    for(let n=0;n<240&&!best;n++){await window.__drv({dAt:()=>1.5,vAt:()=>32,T:.25});await raf(2);const cam=Ev('camera');for(const o of all()){const u=o.userData.c161;if(!u.lvl||u.dead)continue;V.set(0,.6,0);o.localToWorld(V);const d=V.distanceTo(cam.position);V.project(cam);const W=o.userData.wheels,a=W&&W[0].children[0]?W[0].children[0].rotation.x:0;
        if(d<34&&V.z<1&&Math.abs(V.x)<.8&&Math.abs(V.y)<.6&&Math.sin(a)>.6){best={x:(V.x+1)/2,y:(1-V.y)/2,d:+d.toFixed(1),lvl:u.lvl,a:+a.toFixed(2),t:u.Q.c161.type,s:Math.round(Ev('sim.s'))};break;}}}
    return best;},[k,s0]);console.log(k,JSON.stringify(r));if(!r)continue;const w=170,h=150,x=Math.max(0,Math.min(400-w,r.x*400-w/2)),y=Math.max(0,Math.min(700-h,r.y*700-h*.55));
  await pg.addStyleTag({content:'#hud,#touch,#coach{visibility:hidden!important}#hud *,#touch *{visibility:hidden!important}'}).catch(()=>{});await pg.screenshot({path:path.join(OUT,TAG+'_wheel_'+k+'.png'),clip:{x,y,width:w,height:h},timeout:240000});}
 await ctx.close();
 for(const lang of['zh','en']){const {pg,ctx}=await T.page({lang,dpr:2.5,vp:{width:432,height:708}});await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='rules'));Ev('cd=0');await window.__drv({dAt:()=>1.5,vAt:()=>30,T:6});Ev('gameViol')('left','沒有靠左（開在右側車道）','靠左！日本是左側通行，回到中央線左邊');await window.__drv({dAt:()=>1.5,vAt:()=>30,T:2});Ev('finish')({grade:'B',title:'抵達，但有 1 次違規',stats:[['違規','1 次']],lines:['a','b']});await w(4500);});
  await pg.screenshot({path:path.join(OUT,TAG+'_card_'+lang+'.png'),timeout:240000});await ctx.close();}
 await T.close();})().catch(async e=>{console.log('EXC',String(e).slice(0,500));await T.close();});
