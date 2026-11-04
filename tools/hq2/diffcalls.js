// 除錯：列出一幀實際畫了哪些物件（依幾何／材質類型分組），比較兩個版本的 draw call 差在哪
const {open}=require('../hq/lib');const HQV=process.argv[2]||'off';
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'${HQV}'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
try{const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';
 D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='city');D.startLevel(i);for(let n=0;n<180;n++)D.runFrame(1/60,D.coachPolicy());
 await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
 const C={};const sc=E('scene');const fn=function(){const k=(this.name||'')+'|'+this.type+'|'+(this.geometry&&this.geometry.type)+'|'+(this.material&&this.material.type)+'|p:'+(this.parent&&(this.parent.name||this.parent.type));C[k]=(C[k]||0)+1;};
 sc.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){o.__ob=o.onBeforeRender;o.onBeforeRender=fn;}});
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));C.__calls=E('renderer').info.render.calls;
 sc.traverse(o=>{if(o.__ob){o.onBeforeRender=o.__ob;}});C.__state=E('state');C.__menuHidden=document.getElementById('menu').hidden;return C;});
 console.log(JSON.stringify(r));}finally{console.log('errs',errs);await br.close();}})();
