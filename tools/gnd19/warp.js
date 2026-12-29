// [1.9-GND] 草紋被扭曲拉長多少（不用瀏覽器）：貼圖座標 q＝p＋扭曲(p)，算每一點往哪個方向被拉長幾倍。用法：node tools/gnd19/warp.js
//   拉長倍數＝1／(q 對 p 的變化率最小的那個方向)；3 倍以上看起來就像刷過的線
const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'gnd.js'),'utf8'),a=s.indexOf('function gndTexKit'),b=s.indexOf('function gndTex()');
const rng=seed=>{let t=seed|0;return()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};};
const S=128,T=new Function('rng',s.slice(a,b)+';return gndTexLow;')(rng)(S);const mip=(n)=>{const k=S/n,o=new Float32Array(n*n*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++)for(let e=0;e<4;e++)o[((y/k|0)*n+(x/k|0))*4+e]+=T[(y*S+x)*4+e]/k/k/255;return{o,n};},M0=mip(128),M3=mip(16);
const tex=(m,u,v,e)=>{const n=m.n;let x=(u-Math.floor(u))*n-.5,y=(v-Math.floor(v))*n-.5;const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;const w=k=>(k%n+n)%n,g=(p,q)=>m.o[(w(q)*n+w(p))*4+e];return(g(i,j)*(1-x)+g(i+1,j)*x)*(1-y)+(g(i,j+1)*(1-x)+g(i+1,j+1)*x)*y;};
const B=(x,z,e)=>tex(M0,(x*.8+z*.6)*.0357+.37,(z*.8-x*.6)*.0357+.37,e),A=(x,z,e)=>tex(M3,(x*.35+z*.94)*.0125+.13,(z*.35-x*.94)*.0058+.13,e);
const W={'舊：細的 1.7':(x,z)=>[(B(x,z,0)-.5)*1.7,(B(x,z,3)-.5)*1.7],'細的 0.6':(x,z)=>[(B(x,z,0)-.5)*.6,(B(x,z,3)-.5)*.6],'大片 4＋細的 0.4':(x,z)=>[(A(x,z,2)-.5)*4+(B(x,z,0)-.5)*.4,(A(x,z,0)-.5)*4+(B(x,z,3)-.5)*.4],'大片 5':(x,z)=>[(A(x,z,2)-.5)*5,(A(x,z,0)-.5)*5]};
for(const n in W){const f=W[n],R=[],h=.15,r=rng(5);for(let i=0;i<40000;i++){const x=r()*400,z=r()*400,p=f(x,z),q=f(x+h,z),t=f(x,z+h),m=[1+(q[0]-p[0])/h,(t[0]-p[0])/h,(q[1]-p[1])/h,1+(t[1]-p[1])/h],E=m.reduce((a,v)=>a+v*v,0),D=Math.abs(m[0]*m[3]-m[1]*m[2]),s2=Math.sqrt(Math.max(1e-6,(E-Math.sqrt(Math.max(0,E*E-4*D*D)))/2));R.push(1/s2);}R.sort((a,b)=>a-b);
 console.log(n.padEnd(12),'拉長倍數 中位',R[20000].toFixed(2),'90%',R[36000].toFixed(2),'99%',R[39600].toFixed(2),'≥3 倍的面積',(R.filter(v=>v>=3).length/400).toFixed(1)+'%');}
