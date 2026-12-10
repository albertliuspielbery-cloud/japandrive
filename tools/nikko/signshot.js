// [1.5-NIKKO] 把原型的標誌圖（いろは標示牌、つづら折りあり、サル注意…）存成 PNG，給設計預覽圖用
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/nikko/signshot.js → tools/work/nikko/raw/sign_<名>.png
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'nikko','raw');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`window.__nikProto=1;localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(()=>{const E=window.__ev,o={};
  for(const i of[0,1,2,19,20,47])o['kana'+i]=E('nkKanaTex')(i).image.toDataURL();
  o.zzR=E('gameSignCanvas')('n_zzR',256).toDataURL();
  for(const k of['a23_monkey'])o[k]=E('signTex')(k).image.toDataURL();
  for(const k of['j_down','slip','limit40','oneway','chain','j_lanes'])try{o[k]=E('gameSignCanvas')(k,256).toDataURL();}catch(e){o[k+'_err']=String(e);}
  return o;});
  for(const k in r){if(k.endsWith('_err')){console.log(k,r[k]);continue;}fs.writeFileSync(path.join(OUT,'sign_'+k+'.png'),Buffer.from(r[k].split(',')[1],'base64'));}
  console.log(Object.keys(r).join(' '));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
