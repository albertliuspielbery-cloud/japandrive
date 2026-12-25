// [1.8.1-FLICK] 量測用的虛擬時鐘（頁面最前面載入，不進正式版）：開著的時候 performance.now／rAF／setTimeout 都照虛擬時間走，每格由 __VT.pump 推進 → 每次跑出來的世界一模一樣
//   關掉時接回真的時鐘，但時間只會往前（不會倒退；倒退會讓遊戲的懸吊算出 NaN）
window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);
(()=>{const RAF=window.requestAnimationFrame.bind(window),PN=performance.now.bind(performance),ST=window.setTimeout.bind(window),CT=window.clearTimeout.bind(window);
const V=window.__VT={on:false,t:0,off:0,q:[],tm:new Map(),id:1e7,pn:PN,raf:RAF,st:ST};
performance.now=()=>V.on?V.t:PN()+V.off;window.requestAnimationFrame=cb=>{if(V.on){V.q.push(cb);return 1;}return RAF(t=>cb(V.on?V.t:t+V.off));};
window.setTimeout=function(fn,ms,...a){if(!V.on||typeof fn!=='function')return ST(fn,ms,...a);const id=++V.id;V.tm.set(id,{at:V.t+(+ms||0),fn,a});return id;};
window.clearTimeout=id=>{if(V.tm.has(id)){V.tm.delete(id);return;}CT(id);};
V.start=t=>{if(!V.on){V.t=Math.max(t||0,PN()+V.off);V.on=true;}};
V.stop=()=>{if(!V.on)return;V.off=V.t-PN()+20;V.on=false;const q=V.q;V.q=[];for(const cb of q)RAF(t=>cb(t+V.off));for(const[id,o]of V.tm)ST(o.fn,Math.max(0,o.at-V.t),...o.a);V.tm.clear();};
V.pump=ms=>{V.t+=ms;for(let g=0;g<50;g++){let best=null;for(const[id,o]of V.tm)if(o.at<=V.t&&(!best||o.at<best[1].at))best=[id,o];if(!best)break;V.tm.delete(best[0]);try{best[1].fn(...best[1].a);}catch(e){console.error('tm',e&&e.message);}}
const q=V.q;V.q=[];for(const cb of q){try{cb(V.t);}catch(e){console.error('pump',e&&e.message);}}};})();
