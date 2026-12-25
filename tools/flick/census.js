// [1.8.1-FLICK] 每關前後對照：沿路 NP 個點畫一格（連影子、鏡子、反射），記最多的三角形、繪製次數；停在最重的那一點量畫一格的時間
//   時間用本機軟體繪圖量（著色器運算量×像素數），關掉 4x MSAA：總＝0.75 倍解析度整格、像素＝總減掉 0.1 倍解析度那格（剩下的就是跟像素數成正比的部分）。只能比兩版的比例，不是手機的毫秒
// 用法：flock … node tools/flick/census.js <off|on|ultra> <關卡,…|all> <輸出.json>　APP_HTML＝要量的打包；NP=每關幾點（預設 9）；已經有的關卡會跳過（中斷可續）
const env=require('../lib/env');const {open,VT}=require('./cap');const fs=require('fs');const [,,HQ,LV,OUT]=process.argv,NP=+(process.env.NP||9);
(async()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:HQ,car:'yaris',carColor:'red'},res=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):{},T0=Date.now(),MAX=+(process.env.SEC||780);
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz&&!/^judge|^kyt/.test(l.key)).map(l=>l.key));
  for(const k of LV==='all'?keys:LV.split(',')){if(res[k]&&!res[k].err)continue;if((Date.now()-T0)/1000>MAX){console.log('時間到，下次接著做');break;}let r;try{r=await pg.evaluate(async([k,NP,ix])=>{const E=window.__ev,D=window.__dojo,FL=window.__FL,V=window.__VT,R=E('renderer'),sc=E('scene'),gl=R.getContext(),px=new Uint8Array(4);try{E('FLK').aa=false;}catch(e){}
     const L0=D.LEVELS.find(l=>l.key===k),win=!(L0.g19||(L0.v19&&E('v19Sea')(L0)));await FL.setup({lv:k,s:20,kmh:40,snow:win?1:0,tod:L0.tod||'day'},{warm:6,idx:ix});const T=E('totalLen');let w={t:0},c=0,sum=0,n=0;
     const go=s=>{try{D.teleport(s,0);}catch(e){}const sm=E('sim');sm.speed=sm.u=8;E('cam').init=false;for(let i=0;i<8;i++)FL.step();try{E('flkShWork')(true);}catch(e){}FL.step();};
     R.setPixelRatio(.15);for(let i=0;i<NP;i++){const s=Math.min(T-30,12+(T-60)*i/Math.max(1,NP-1));go(s);for(let j=0;j<2;j++){R.info.autoReset=false;R.info.reset();FL.step();R.info.autoReset=true;const t=R.info.render.triangles,q=R.info.render.calls;c=Math.max(c,q);sum+=t;n++;if(t>w.t)w={t,s,q};}if(D.state()!=='run')break;}
     if(D.state()==='run')go(w.s);const cm=E('camera'),one=()=>{const a=V.pn();R.render(sc,cm);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return V.pn()-a;},mn=(p,m)=>{R.setPixelRatio(p);one();one();let b=1e9;for(let i=0;i<m;i++)b=Math.min(b,one());return b;};const lo=mn(.1,6),hi=mn(.75,10);V.stop();
     return{tri:w.t,s:Math.round(w.s),calls:c,avg:Math.round(sum/n),all:+hi.toFixed(1),pix:+(hi-lo).toFixed(1)};},[k,NP,keys.indexOf(k)]);}catch(e){r={err:e.message.slice(0,140)};}
   res[k]=r;fs.writeFileSync(OUT,JSON.stringify(res));console.log(k.padEnd(11),HQ,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
