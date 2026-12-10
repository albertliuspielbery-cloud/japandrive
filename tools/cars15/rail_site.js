// [1.5-CARS] 鐵道橋（ガード下）選位置：列出關卡的直路段、路口／停止線／平交道／標誌／停車場／行人等位置（預覽用）
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/cars15/rail_site.js
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'camper',drive:'4wd',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,out={};D.manual=true;
  for(const key of (window.__LV||['rules','sapporo','kyoto','karuizawa','free'])){const i=D.LEVELS.findIndex(l=>l.key===key);if(i<0)continue;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const L=E('L'),pts=E('pts'),o={total:pts.length-1,group:E('gameGroupOf')(L),finish:L.finishS,start:L.startS};
   // 直路段：每 5 m 的方向變化 < 0.002 rad/m
   const str=[];let a=null;for(let s=0;s<pts.length-6;s+=5){const k=Math.abs(((pts[s+5].h-pts[s].h+Math.PI)%(2*Math.PI))-Math.PI)/5;if(k<.002){if(a==null)a=s;}else if(a!=null){if(s-a>=60)str.push([a,s]);a=null;}}if(a!=null&&pts.length-1-a>=60)str.push([a,pts.length-1]);o.str=str;
   const f=[];const add=(k,s)=>{if(s!=null&&isFinite(s))f.push(k+':'+Math.round(s));};
   for(const q of L.signs||[])add('sign/'+q.sym,q.s);for(const q of L.rules||[])add('rule/'+q.k,q.s);for(const q of (E('CR')||[]))add('cross',q[0]??q);
   try{for(const q of E('GRU.spots')||[])add('gru/'+q.k,q.s);}catch(e){}
   for(const k of['lot','PARK'])if(L[k])add(k,L[k][0]),add(k+'1',L[k][1]);if(L.parkS)add('parkS',L.parkS);for(const q of L.etc||[])add('etc',q.s);for(const q of L.boards||[])add('board',q.s);
   for(const b of E('BR')||[])add('bridge',b[0]),add('bridge1',b[1]);if(L.tunnel)add('tun',L.tunnel.s0);
   try{const st=L._st||{};for(const n of st.npc||[])add('npc/'+(n.kind||'?')+'@'+(n.d!=null?n.d.toFixed(1):''),n.s);}catch(e){}
   try{for(const q of L.signals||[])add('signal',q.s??q);}catch(e){}
   f.sort((x,y)=>+x.split(':')[1]-+y.split(':')[1]);o.f=f;o.urban=L.urban;o.town=!!L.town;
   try{o.tr=[...new Set(D.TR.cars.map(t=>(t.kind||t.type||'?')+':'+(t.obj&&t.obj.userData&&t.obj.userData.dims?t.obj.userData.dims.height.toFixed(2):'?')))].slice(0,30);}catch(e){o.tr=String(e);}
   out[key]=o;}
  return out;});console.log(JSON.stringify(r));console.log('errs',JSON.stringify(errs.slice(0,3)));}finally{await br.close();}})();
