// [1.3-UIMOCK] 傾印關卡資料（key、名稱、分組、場景）給關卡地圖設計稿用
// 用法：flock /home/claude/wk/chromium.lock node tools/mock13/probe.js → tools/work/mock13/levels.json
process.env.PAGE='appT.html';
const path=require('path'),fs=require('fs');const {open}=require('../shots/lib');const env=require('../lib/env');
const OUT=path.join(env.TOOLS,'work','mock13');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {br,pg,errs}=await open(390,844,1,{});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo;return {keys:Object.keys(D).slice(0,400),levels:D.LEVELS.map((l,i)=>({i,key:l.key,name:l.name,tag:l.tag,short:l.short,scene:l.scene,place:l.place,area:l.area,region:l.region,season:l.season,free:l.free,hidden:l.hidden}))};});
  fs.writeFileSync(path.join(OUT,'levels.json'),JSON.stringify(r,null,1));console.log(r.levels.length,'levels');
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
