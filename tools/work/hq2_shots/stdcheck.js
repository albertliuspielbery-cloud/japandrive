// 標準畫質回歸：建好關卡後統計場景（mesh 數、幾何三角形總數、材質種類），固定鏡頭畫一幀的 draw calls / 三角形。node stdcheck.js <page> <levels>
const env=require('/home/claude/wk/R2/tools/lib/env');const {chromium}=require('/home/claude/wk/R2/tools/node_modules/playwright-core');const fs=require('fs');
const PAGE=process.argv[2],LV=(process.argv[3]||'city').split(',');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await br.newPage({viewport:{width:430,height:932}});const errs=[];pg.on('pageerror',e=>errs.push('pe:'+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.goto('file://'+PAGE,{timeout:600000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__vis,null,{timeout:600000});
 const out={};
 for(const k of LV){const r=await pg.evaluate(async k=>{const D=window.__dojo;D.settings.hq='off';D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);D.LEVELS[i].tod='day';D.openBrief(i);D.setL(i);D.startLevel(i);
   let meshes=0,tris=0,inst=0;const mats=new Set();window.__vis.scene.traverse(o=>{if(!o.isMesh)return;meshes++;if(o.isInstancedMesh)inst+=o.count;mats.add(o.material.type);const g=o.geometry;const n=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0);tris+=Math.round(n/3);});
   D.teleport(Math.round(D.totalLen()*.3));for(let q=0;q<4;q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const V=window.__vis;V.renderer.render(V.scene,V.camera);const I=V.renderer.info.render;
   return{meshes,tris,inst,mats:[...mats].sort().join(','),calls:I.calls,rtris:I.triangles};},k);out[k]=r;console.log(k,JSON.stringify(r));}
 console.log('errs',errs.length,JSON.stringify(errs.slice(0,6)));fs.writeFileSync(__dirname+'/std_'+require('path').basename(require('path').dirname(PAGE))+'.json',JSON.stringify(out,null,1));await br.close();})().catch(e=>{console.error(e);process.exit(1);});
