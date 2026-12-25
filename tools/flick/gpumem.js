// [1.8.1-FLICK] 數顯示卡上還留著多少畫布、貼圖：包住 WebGL2 的 create／delete／storage，頁面一開始就放進去（INIT 前面），再呼叫 window.__gpuMB()
//   只算 texImage2D 指定大小的（畫布、影子、深度）和 renderbuffer，每個像素當 4 bytes（4x 反鋸齒 ×4）；圖片上傳的貼圖不算 → 用來比「換來換去有沒有放掉」，不是手機真正的用量
module.exports=`{const P=WebGL2RenderingContext.prototype,C=new Map();for(const k of['Renderbuffer','Texture']){const c=P['create'+k],d=P['delete'+k];P['create'+k]=function(){const o=c.call(this);C.set(o,0);return o;};P['delete'+k]=function(o){if(o)C.delete(o);return d.call(this,o);};}
let R=null,T=null;const w=(n,f)=>{const o=P[n];P[n]=function(){f.apply(this,arguments);return o.apply(this,arguments);};},put=(o,v)=>{if(o&&C.has(o))C.set(o,v);};
w('bindRenderbuffer',(t,o)=>{R=o;});w('bindTexture',(t,o)=>{T=o;});w('renderbufferStorage',(t,f,x,y)=>put(R,x*y*4));w('renderbufferStorageMultisample',(t,m,f,x,y)=>put(R,x*y*4*m));w('texImage2D',function(t,l,i,x,y){if(!l&&arguments.length>=9)put(T,x*y*4);});
window.__gpuMB=()=>{let s=0;for(const v of C.values())s+=v;return +(s/1048576).toFixed(1);};}`;
