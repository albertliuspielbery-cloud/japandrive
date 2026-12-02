// [1.3-TURN] 開發用：路口直走方向的地形高度、TN 統計
const {open}=require('../hq/lib');
const KEY=process.argv[2]||'okinawa',HQ=process.argv[3]||'on';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(393,852,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async KEY=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===KEY);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  const TN=E('TN'),L=E('L'),out={stats:TN.stats,J:[]};const ray=new THREE.Raycaster(),w=E('world');
  for(const J of TN.J){const row=[];for(let xi=J.R+5;xi<J.R+230;xi+=15){const p=J.P(xi,1.5);ray.camera=E('camera');ray.set(new THREE.Vector3(p.x,J.y+50,p.z),new THREE.Vector3(0,-1,0));const hits=ray.intersectObjects(w.children.filter(o=>!o.isSprite&&!o.isPoints),true).filter(h=>!h.object.isSprite&&!h.object.isPoints).filter(h=>h.object.visible).slice(0,3).map(h=>[(h.object.userData.tn?'TN':h.object.name||h.object.type)+(h.object.material&&h.object.material.color?'#'+h.object.material.color.getHexString():''),+(h.point.y-J.y).toFixed(2)]);row.push([Math.round(xi-J.R),hits]);}out.J.push({s:J.s,y:J.y,row});}
  out.dbg=TN.dbg.slice(0,80);return out;},KEY);
  console.log(JSON.stringify(r.stats));for(const J of r.J){console.log('J',J.s,J.y);for(const q of J.row)console.log(' ',JSON.stringify(q));}console.log(JSON.stringify(r.dbg));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
