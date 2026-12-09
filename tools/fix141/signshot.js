// [1.4.1-FIX] 追越し禁止號誌圖（gameSignCanvas('nopass')）存成 PNG：TAG=before|after（APP_HTML 指改前的打包）→ tools/work/fix141/<TAG>/sign_nopass.png
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.env.TAG||'after',OUT=path.join(env.WORK,'fix141',TAG);fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {br,pg,errs}=await open(400,700,1);
 try{const u=await pg.evaluate(()=>window.__ev('gameSignCanvas')('nopass',512).toDataURL('image/png'));
  fs.writeFileSync(path.join(OUT,'sign_nopass.png'),Buffer.from(u.split(',')[1],'base64'));console.log(TAG,'sign ok');}
 finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
