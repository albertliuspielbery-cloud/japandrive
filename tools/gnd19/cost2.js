// [1.9-GND] 任意關、里程、時段的著色時間（跟 tools/flick/cost.js 同一個量法，0.75 倍、關掉 4x MSAA、取最小值；本機軟體繪圖，只看比例）
// 用法：flock … node tools/gnd19/cost2.js <hi|std|ultra> <關:里程:時段,…>　APP_HTML＝要量的打包；N＝每點畫幾次（預設 16）
const {open,VT}=require('../flick/cap');const q=process.argv[2]||'hi',ks=(process.argv[3]||'hwy:900:day').split(',');
(async()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[q],car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{let ix=40;for(const x of ks){const [ka,s,tod]=x.split(':'),[k,seed]=ka.split('@');const r=await pg.evaluate(async([k,seed,s,tod,ix,N])=>{const E=window.__ev,V=window.__VT,FL=window.__FL,lv=window.__dojo.LEVELS.find(l=>l.key===k);try{E('FLK').aa=false;}catch(e){}if(k==='endless'){const f=lv._rg0||(lv._rg0=lv.regen);lv.regen=function(){return f.call(lv,+(seed||1));};E('settings').season='other';lv.regen();}
   const i=await FL.setup({lv:k,s:+s,kmh:30,tod,snow:0},{idx:ix,warm:20,pr:.75});const R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4),sc=E('scene');let m=1e9;for(let n=0;n<N+3;n++){const a=V.pn();R.render(sc,E('camera'));gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(n>2)m=Math.min(m,V.pn()-a);}V.stop();return[m,i.calls,i.tris];},[k,seed,s,tod||'day',ix++,+(process.env.N||16)]);
  console.log(x,q,r[0].toFixed(1),'ms 繪製',r[1],'三角形',r[2]);}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
