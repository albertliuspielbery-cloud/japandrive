// [1.3-UI] 開發用：傾印結果頁 DOM 結構（ABS 關慢煞車撞鹿）
process.env.PAGE='appT.html';
const path=require('path');const {open}=require('../shots/lib');require('../lib/env');
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:"try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}"});
 try{await pg.waitForTimeout(500);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});
  const r=await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0,trig=null;
   while(D.state()==='run'&&t<70){const p=D.coachPolicy();if(trig==null&&p.brk>0.2)trig=t;if(trig==null||t<trig+1.6){p.brk=0;}else{p.brk=1;p.thr=0;}D.runFrame(1/60,p);t+=1/60;}
   return 1;});
  await pg.waitForTimeout(1500);
  console.log(await pg.evaluate(()=>{const R=document.getElementById('result');const out=[];const walk=(e,d)=>{if(d>3)return;for(const c of e.children){const cs=getComputedStyle(c);out.push(' '.repeat(d*2)+c.tagName.toLowerCase()+(c.id?'#'+c.id:'')+(c.className&&typeof c.className==='string'?'.'+c.className.trim().split(/\s+/).join('.'):'')+(c.hidden?' [hidden]':'')+(cs.display==='none'?' {none}':'')+' '+(c.textContent||'').trim().slice(0,40).replace(/\s+/g,' '));if(d<2)walk(c,d+1);}};walk(R,0);return out.join('\n');}));
  console.log(await pg.evaluate(()=>JSON.stringify({ms:window.__v23mistakes.map(m=>[m.t,m.kind,m.txt]),buf:[window.__dojo.GR?1:0],keys:Object.keys(window.__dojo).filter(k=>/rep|GR|ui23|stats|g23|best|openBrief|g19|gameGroup/i.test(k))})));
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
