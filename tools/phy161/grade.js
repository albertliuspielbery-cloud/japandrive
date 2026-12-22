const {open}=require('../hq/lib');
(async()=>{const {br,pg}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 const r=await pg.evaluate(LV=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);const len=E('totalLen');const a=[];for(let s=0;s<len;s+=20)a.push(Math.round(s)+':'+(E('L').grade(s)*100).toFixed(1));return a.join(' ');},process.argv[2]||'hakone');
 console.log(r);await br.close();})();
