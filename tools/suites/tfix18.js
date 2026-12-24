// [1.8-FIX] ① 高畫質／極高：每種車、每個遠近等級、每一關的車流，輪子都在自己的位置轉（以前遠處的輪子會繞著車身轉）
//   ② 講評、重點卡、小地圖、重播列：同一個字不出現兩次（以前「違規：違規：…」），中文英文都看，每一關每一種失誤
// 用法：python3 app/mkapp.py && node tools/suites/tfix18.js　ONLY=cars,levels,text　HQS=on,ultra　LV=city,…　修之前的樣子：APP17=<舊的 app/www/index.html>
const T=require('../p17c/tlib');const {ok}=T;const ONLY=(process.env.ONLY||'cars,levels,text').split(','),want=k=>ONLY.includes(k),HQS=(process.env.HQS||'on,ultra').split(','),LV=(process.env.LV||'').split(',').filter(Boolean);
// 頁內：照 shader 的算法轉 1 弧度，看每個頂點離自己那個輪子的中心多遠（原地轉＝跟沒轉一樣遠）
const PRE=()=>{const Ev=window.__ev;window.__fly=root=>{const out=[];root.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||!o.material.customProgramCacheKey)return;let k='';try{k=o.material.customProgramCacheKey();}catch(e){}if(k!=='carwheelHQspin')return;
   let g=o;while(g&&!(g.userData&&g.userData.wheels))g=g.parent;if(!g)return;const W=g.userData.wheels,p=o.geometry.attributes.position,z=o.geometry.attributes.wz,ca=Math.cos(1),sa=Math.sin(1);let mx=0;
   for(let i=0;i<p.count;i++){let bd=1e9,pz=0;for(const w of W){const d=Math.hypot(p.getX(i)-w.position.x,p.getZ(i)-w.position.z);if(d<bd){bd=d;pz=w.position.z;}}const c=z?z.getX(i):0,y=p.getY(i),q=p.getZ(i)-c,y2=ca*y-sa*q,z2=sa*y+ca*q+c;mx=Math.max(mx,Math.abs(Math.hypot(y2,z2-pz)-Math.hypot(y,p.getZ(i)-pz)));}
   out.push({m:o,off:+mx.toFixed(2),wz:!!z});});return out;};
  window.__lods=g=>{const u=g.userData.c161,r=[];if(!u||u.dead||!u.Q.c161.lod||!u.m.wheel){for(const f of window.__fly(g))r.push([-1,f.off]);return r;}const l0=u.lvl;u.g=g;for(const L of[0,1,2]){if(!Ev('c161Set')(u,L)){r.push([L,'換不了']);break;}for(const f of window.__fly(g))r.push([L,f.off]);}if(!u.dead)Ev('c161Set')(u,l0);return r;};};
(async()=>{
 if(want('cars')||want('levels'))for(const hq of HQS){const {pg,errs,ctx}=await T.page({hq});await pg.evaluate(PRE);
  if(want('cars')){const r=await pg.evaluate(()=>{const Ev=window.__ev,D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='city'));const out={},no=[];let n=0;for(const t of Object.keys(Ev('CAR_SPECS'))){let g;try{g=Ev('newCar')(0xb9bec4,false,t);}catch(e){no.push(t+' '+String(e).slice(0,40));continue;}const q=window.__lods(g);if(!q.length){no.push(t);continue;}n++;const b=q.filter(a=>a[1]!==0);if(b.length)out[t]=b;}return{n,bad:out,none:no};});
   ok('cars '+hq+': every car type, 3 distances, wheels spin in place',r.n>=8&&!Object.keys(r.bad).length,r);}
  if(want('levels')){const keys=(await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz).map(l=>l.key))).filter(k=>!LV.length||LV.includes(k)),bad={},cnt={};let tot=0;
   for(const k of keys){const r=await pg.evaluate(async k=>{const Ev=window.__ev,D=window.__dojo;D.manual=true;try{D.startLevel(D.LEVELS.findIndex(l=>l.key===k));Ev('cd=0');for(let i=0;i<90&&Ev('state')==='run';i++)D.runFrame(1/60,{thr:.35,brk:0,steer:0});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}catch(e){return{e:String(e).slice(0,120)};}
      const S=new Set();Ev('scene').traverse(o=>{if(o.userData&&o.userData.wheels&&o!==Ev('car'))S.add(o);});const b=[];let n=0;for(const g of S){const q=window.__lods(g);if(q.length)n++;for(const a of q)if(a[1]!==0){b.push((g.userData.type||(g.userData.c161&&g.userData.c161.Q.c161.type)||'?')+' 等級'+a[0]+' 偏 '+a[1]);break;}}return{n,b};},k);
    if(r.e){bad[k]=r.e;continue;}cnt[k]=r.n;tot+=r.n;if(r.b.length)bad[k]=r.b.length+' 台：'+[...new Set(r.b)].slice(0,3).join('、');}
   ok('levels '+hq+': '+keys.length+' levels, traffic wheels spin in place',tot>10&&!Object.keys(bad).length,{bad,cars:cnt});}
  ok('hq '+hq+': no page errors',!errs.length,errs.slice(0,4));await ctx.close();}
 if(want('text'))for(const lang of['zh','en']){const {pg,errs,ctx}=await T.page({lang});await pg.evaluate(PRE);
  // 每一關：開一下，記一個違規，結束，讀四個地方的字
  const read=(k,ev)=>pg.evaluate(async([k,ev])=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===k));Ev('cd=0');for(let i=0;i<70&&Ev('state')==='run';i++)D.runFrame(1/60,{thr:.3,brk:0,steer:0});if(Ev('state')!=='run')return{k,skip:Ev('state')};
     if(ev[0]==='sch')Ev('SE')(ev[1],'Did not stop while children were on the crosswalk (guard\'s flag up)');if(ev[0]==='sch')Ev('schViol')(Ev('L')._st.sch||{viol:[],t:1},'zz',ev[1],ev[1]);else if(ev[0]==='rec')Ev('gameRecEv')('rule',ev[1]);else Ev('gameViol')('zz',ev[1],ev[1]);
     for(let i=0;i<40&&Ev('state')==='run';i++)D.runFrame(1/60,{thr:.3,brk:0,steer:0});Ev('finish')({grade:'B',title:'t',stats:[],lines:['a','b']});for(let i=0;i<20&&!document.querySelector('#result .u13-key');i++)await w(30);if(Ev('I18N.on'))await w(160);const o={k};const q=s=>{const e=document.querySelector(s);return e?e.textContent.trim():null;};
     o.card=q('#result .u13-key h3');o.jump=q('#v23Jump');const mk=document.querySelector('#result .v23-mk');o.aria=mk?mk.getAttribute('aria-label'):null;if(mk){mk.click();if(Ev('I18N.on'))await w(160);o.pop=q('#result .v23-pop b');}const m=(Ev('UI23.M')||[]).find(m=>m.kind==='rule');if(m&&m.rep){Ev('ui23Rep')(m);await w(Ev('I18N.on')?160:30);o.rep=q('#v23RLab');Ev('gameRepClose()');}return o;},[k,ev]);
  const DUP=/(違規|撞擊)[：:・\s]*(\1)|Violations?\s*[:・：]\s*Violation|Violations?[：:・]\s*(違規)/i,HAN=/[\u3400-\u9fff]/,show=o=>[o.card,o.jump,o.aria,o.pop,o.rep];
  const keys=(await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz).map(l=>l.key))).filter(k=>!LV.length||LV.includes(k)),bad={},skip=[];let n=0,ex=null;
  for(const k of keys){const o=await read(k,['viol','沒有靠左（開在右側車道）']);if(o.skip){skip.push(k+':'+o.skip);continue;}n++;if(!ex)ex=show(o);const b=show(o).filter(t=>t&&DUP.test(t));if(!o.card||b.length)bad[k]=b.length?b.length+' 處：'+b[0]:'沒有重點卡';}
  ok('text '+lang+': '+n+' levels, the word is never doubled',n>=(LV.length||25)&&!Object.keys(bad).length,{bad,skip,ex});
  // 每一種違規文字（原始碼裡的全部）
  const V=['警報響、柵欄下降時進入平交道','止まれ沒有完全停止','平交道前沒有停車','停在軌道上','沒有靠左（開在右側車道）','超速（速限 40；法律上超過速限就違規）','右轉沒有禮讓對向直行車','左轉沒有讓左後方的自行車','一直開在右側超車道','遠光燈照到對向車','自助加油步驟做錯','公車出站時沒有讓','一車道超車','チェーン規制區沒有裝雪鏈就開進去','闖紅燈','出停車場沒有先停車','出停車場後沒有靠左'].map(t=>['viol',t]).concat([['rec','開到右側車道'],['rec','颱風積水路面水漂'],['rec','休息完成'],['sch','斑馬線有人在過（導護志工舉旗）卻沒有停']]);
  const b2=[],han=[];for(const e of V){const o=await read(e[0]==='sch'?'school17':'rules',e);if(o.skip){b2.push(e[1]+' '+o.skip);continue;}const s=show(o);for(const t of s)if(t&&DUP.test(t)){b2.push(t);break;}if(lang==='en')for(const t of s)if(t&&HAN.test(t.replace(/止まれ|チェーン規制|ゾーン30/g,'')))han.push(t);}
  ok('text '+lang+': '+V.length+' kinds of mistakes, the word is never doubled',!b2.length,b2);if(lang==='en')ok('text en: no Chinese left in the five places',!han.length,han);
  ok('text '+lang+': no page errors',!errs.length,errs.slice(0,4));await ctx.close();}
 T.summary('tfix18');await T.close();process.exit(T.R.some(r=>!r[1])?1:0);})().catch(async e=>{console.log('FAIL exception '+String(e).slice(0,900));T.summary('tfix18');await T.close();process.exit(1);});
