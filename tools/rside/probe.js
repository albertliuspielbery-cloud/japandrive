// [1.4.1-RSIDE] 各關建好後：地形網格（MAT.terrain）每片朝上／朝下的三角形數、法線朝下的頂點數、在路的哪一側，RS／FX 統計
//   flock … node tools/rside/probe.js <off|on|ultra> [關卡,…]（APP_HTML 指改前打包可比較）
const {open}=require('../hq/lib');const env=require('../lib/env');
const HQV=process.argv[2]||'off';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(360,640,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));const ONLY=(process.argv[3]||keys.join(',')).split(',');
  for(const k of ONLY){const r=await pg.evaluate(([k,HQV])=>{const D=window.__dojo,E=window.__ev;if(E('settings').hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;
    const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());
    const MAT=E('MAT'),world=E('world'),pts=E('pts'),N=pts.length,out=[];
    for(const g of world.children){const m0=g.isGroup?g.children[0]:g;if(!m0||m0.material!==MAT.terrain)continue;const geo=m0.geometry,P=geo.attributes.position.array,nr=geo.attributes.normal.array;
     let up=0,dn=0,ndn=0,sd=0,ns=0;const meshes=g.isGroup?g.children:[g];
     for(const m of meshes){const I=m.geometry.index.array;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,y=(P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]);if(y<-1e-6)dn++;else if(y>1e-6)up++;}}
     for(let i=1;i<nr.length;i+=3)if(nr[i]<-0.05)ndn++;
     for(let r=0;r<N;r+=50){const p=pts[r],cols=P.length/3/N;if(cols!==Math.round(cols))break;const q=(r*cols+Math.min(cols-1,3))*3;sd+=(P[q]-p.x)*Math.cos(p.h)-(P[q+2]-p.z)*Math.sin(p.h);ns++;}
     out.push({side:ns?(sd>0?'L':'R'):'?',up,dn,ndn,nv:P.length/3,vis:g.visible,rs:E('RS').flip.has(geo.attributes.position)});}
    let fx=null;try{fx=E('FX').stat;}catch(e){}let rs=null;try{rs=E('RS').stat;}catch(e){}
    return {k,terr:out,rs,opp:fx&&fx.opp,tun:fx&&fx.tun};},[k,HQV]);
   console.log(JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
