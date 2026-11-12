// [1.2-N4] 功能檢查：各畫質下 ABS 鹿關判定一致（撞擊幀、反應時間、評分）、新模型有建出來、沒有錯誤
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/n4/func.js
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 let pass=0,fail=0;const ok=(n,c,d)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+n,d!==undefined?JSON.stringify(d):'');};
 try{const res={};
  for(const hq of['off','on','ultra']){res[hq]=await pg.evaluate(async(hq)=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));E('hqSetLevel')(hq);D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='start'));
   const i=D.LEVELS.findIndex(l=>l.key==='abs');const out={};
   // A：完全不煞車 → 撞鹿（記錄撞到的幀與位置）
   for(const mode of['nobrake','brake']){window.__seed(4242);if(mode==='brake')D.startLevel(D.LEVELS.findIndex(l=>l.key==='start'));D.startLevel(i);let n=0,trigN=-1,hitN=-1,brkN=-1;
    while(n<1500&&E('state')==='run'){const st=E('L._st');if(st.trig&&trigN<0)trigN=n;const inp={thr:0,brk:0,steer:0};
     if(mode==='brake'&&trigN>=0&&n-trigN>=42){inp.brk=1;if(brkN<0)brkN=n;}D.runFrame(1/60,inp);n++;if(st.deerHit&&hitN<0)hitN=n;if(n%60===0)await raf();}
    const ob=E('obstacleObj');await raf();await raf();
    out[mode]={trigN,hitN,brkN,n,state:E('state'),s:+E('sim.s').toFixed(3),u:+E('sim.u').toFixed(4),react:E('L._st.reactT')!=null?+(+E('L._st.reactT')).toFixed(3):null,
     grade:(E('lastResult')||{}).grade||null,pos:[+ob.position.x.toFixed(3),+ob.position.z.toFixed(3)],hqDeer:!!ob.userData.n4hq,kids:ob.children.length};}
   // 新模型：v23 類型、單隻鹿 shader 編得過
   out.lvl=E('hqLevel()');return out;},hq);console.log(hq,JSON.stringify(res[hq]));}
  for(const m of['nobrake','brake'])ok('abs-'+m+'-same',['on','ultra'].every(h=>JSON.stringify(Object.assign({},res[h][m],{hqDeer:0,kids:0,pos:0}))===JSON.stringify(Object.assign({},res.off[m],{hqDeer:0,kids:0,pos:0}))),[res.off[m],res.on[m],res.ultra[m]]);
  ok('abs-hit-when-no-brake',res.off.nobrake.hitN>0);ok('hq-deer-model',res.on.nobrake.hqDeer&&res.ultra.nobrake.hqDeer&&!res.off.nobrake.hqDeer);
  // 行人／動物／車：HQ 時建出新幾何、畫得出來（spawn 後渲染）
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};
   for(const hq of['off','on']){E('hqSetLevel')(hq);const i=D.LEVELS.findIndex(l=>l.key==='city');D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
    const s0=E('sim.s');const ids=[];['adult','down','child','elder','dark','umbrella','coat'].forEach((t,k)=>{const p=E('posAt')(s0+12+k,-2+k*.6);ids.push(window.__v23ped.spawn(t,{x:p.x,y:p.y,z:p.z,h:p.h,anim:'walk'}));});
    {const p=E('posAt')(s0+20,3);ids.push(window.__v23animal.spawn('deer',{x:p.x,y:p.y,z:p.z,h:p.h,anim:'run'}));}
    for(let k=0;k<4;k++)await raf();const T=E('V23C').types;out[hq]=Object.keys(T).filter(k=>T[k].near.count+T[k].far.count>0).map(k=>k+':'+(T[k].near.count+T[k].far.count));
    for(const id of ids)window.__v23ped.remove(id);}
   const B=E('VIS3');return out;});
  console.log(JSON.stringify(r));ok('hq-ped-types',r.on.some(k=>k.startsWith('elder@n4'))&&r.on.some(k=>k.startsWith('deer@n4'))&&r.on.some(k=>k.startsWith('kid@n4')),r.on);
  ok('std-ped-types-unchanged',!r.off.some(k=>k.includes('@n4')),r.off);
  const v=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};
   for(const[k,lv]of[['bus','citysnow'],['t2','mtnsnow'],['t1','mtnsnow']]){for(const hq of['off','on']){E('hqSetLevel')(hq);D.startLevel(D.LEVELS.findIndex(l=>l.key==='start'));D.startLevel(D.LEVELS.findIndex(l=>l.key===lv));for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());await raf();await raf();
     const o=E('VIS3').objs[k];let n4=0,dims=o.userData.dims;o.traverse(q=>{if(q.isMesh&&q.visible&&q.material===E('N4').vmat)n4++;if(q.isMesh&&q.visible&&q.geometry&&q.geometry===E('N4').plow)n4++;});out[k+'_'+hq]={n4,dims:dims?[+dims.len.toFixed(2),+dims.wid.toFixed(2)]:null};}}
   return out;});
  console.log(JSON.stringify(v));ok('veh-bus',v.bus_on.n4>0&&v.bus_off.n4===0&&JSON.stringify(v.bus_on.dims)===JSON.stringify(v.bus_off.dims),v);ok('veh-truck',v.t2_on.n4>0&&v.t2_off.n4===0&&JSON.stringify(v.t2_on.dims)===JSON.stringify(v.t2_off.dims));ok('veh-plow',v.t1_on.n4>0&&v.t1_off.n4===0);
 }catch(e){console.log('EXC',e.stack);fail++;}finally{ok('no-page-errors',errs.filter(e=>!/toNonIndexed/.test(e)).length===0,errs.slice(0,8));console.log('SUMMARY pass',pass,'fail',fail);await br.close();}})();
