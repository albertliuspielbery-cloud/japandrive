// 審查：換關 5 次＋切畫質 10 次，renderer.info.memory／programs 是否持續增加
// 用法：flock /home/claude/wk/chromium.lock node tools/rev/mem.js [ultra|on|off]
const {open}=require('../hq/lib');const HQV=process.argv[2]||'ultra';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
try{const r=await pg.evaluate(async(HQV)=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));D.manual=true;
 const R=E('renderer'),m=()=>{const i=R.info;return [i.memory.geometries,i.memory.textures,(i.programs||[]).length].join('/');};const out=[];
 const lv=['city','sapporo','karuizawa','okinawa','rain','city','sapporo','karuizawa','okinawa','rain'];
 const go=async k=>{const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);for(let n=0;n<90;n++)D.runFrame(1/60,D.coachPolicy());await raf();await raf();await raf();};
 E('hqSetLevel')(HQV);
 for(const k of lv){await go(k);out.push(k+':'+m());}
 const lvls=['off','ultra','on','ultra','off','on','off','ultra','on',HQV];
 await go('city');out.push('base:'+m());
 for(const v of lvls){E('hqSetLevel')(v);await raf();await raf();await raf();out.push(v+':'+m());}
 await go('city');out.push('city-again:'+m());
 for(const v of lvls){E('hqSetLevel')(v);await go('city');out.push('L'+v+':'+m());}
 return out;},HQV);
 console.log(r.join('\n'));}catch(e){console.log('EXC',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
