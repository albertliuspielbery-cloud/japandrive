// [1.6.1-BIG] 各車型、各 LOD 的三角形數（車殼／外加零件／玻璃／燈／貼花）。用法：flock … node tools/big161/tris.js [hq]
const {open}=require('../hq/lib');const HQ=process.argv[2]||'on';
(async()=>{const {br,pg,errs}=await open(400,300,1,{init:`localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',hq:'${HQ}',quality:'high'}));localStorage.setItem('snowdojo.tut','1');`});
 try{const r=await pg.evaluate(()=>{const E=window.__ev,B=window.__dojo.big16,out={};
  for(const[t,sn,P]of[['bus',1],['coach',0],['t4',1],['t10',1],['salt',1],['plow',1],['t2',0,[2.2,-2.2,1.8]]]){const S=B.bgSpecFor(t,!!sn,P);
   for(const q of[2,1]){const G=B.bgGeo(S,q),c=g=>Math.round(g.attributes.position.count/3);out[t+q]={shell:G.shell,body:c(G.body),glass:c(G.glass),lamp:c(G.lamp),head:c(G.head),deco:G.deco.map(d=>c(d[1])).join('+'),tot:G.tris};}
   out[t+'mid']=Math.round(B.bgMidGeo(S,B.BG_PAINT[t]).attributes.position.count/3);out[t+'far']=Math.round(B.bgFarGeo(S,B.BG_PAINT[t]).attributes.position.count/3);}
  out.hq=E('hqOn()');return out;});console.log(JSON.stringify(r,null,0).replace(/\},/g,'},\n'));require('fs').writeFileSync(require('path').join(__dirname,'..','work','big161','tris_'+HQ+'.json'),JSON.stringify(r));}finally{if(errs.length)console.log('errs',errs.slice(0,5));await br.close();}})();
