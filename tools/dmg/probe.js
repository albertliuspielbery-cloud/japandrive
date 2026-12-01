// [1.3-DMG] 盤點：玩家車／車流的網格、材質、頂點屬性（開發用）
const {open}=require('../hq/lib');
const HQV=process.argv[2]||'off',LV=process.argv[3]||'free';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(([LV])=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  const desc=o=>{const out=[];o.traverse(m=>{if(!m.isMesh&&!m.isSprite)return;const g=m.geometry,mt=m.material;out.push({t:m.type,name:m.name,vc:g&&g.attributes.position?g.attributes.position.count:0,attrs:g?Object.keys(g.attributes).join(','):'',idx:!!(g&&g.index),sh:!!(g&&g.userData&&g.userData.shared),mat:mt&&mt.type,mvc:mt&&mt.vertexColors,paint:!!(mt&&mt.userData&&mt.userData.paintC),hq:!!(mt&&mt.userData&&mt.userData.hq),col:mt&&mt.color&&mt.color.getHexString(),py:+m.position.y.toFixed(2)});});return out;};
  const car=D.car();const o={lvl:E('hqLevel()'),player:desc(car),dims:car.userData.dims};
  const tr=D.TR.cars.filter(t=>t.obj).slice(0,2);o.tr=tr.map(t=>({type:t.obj.userData.type,ud:Object.keys(t.obj.userData),d:desc(t.obj)}));
  o.n5cars=E('N5.cars.length');o.trN=D.TR.cars.length;
  o.sameGeo=D.TR.cars.length>1&&D.TR.cars[0].obj.children[0].geometry===D.TR.cars[1].obj.children[0].geometry;
  return o;},[LV]);
  console.log(JSON.stringify(r,null,0).replace(/\},\{/g,'},\n{'));}finally{console.log('errs',errs.slice(0,5));await br.close();}})();
