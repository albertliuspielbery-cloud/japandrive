// [1.8.1-FLICK] 閃爍計②的 Node 版：跟 flick.py 同一個算法（放大到參考圖的大小→亮度→σ＝1 模糊→誤差的逐格變化），只算 mean 和 big，不需要 python 套件（雲端機器沒有 numpy、cv2）
// 用法：const {score}=require('../flick/score');score(測試資料夾,參考資料夾) → {mean,big,n}　　對過 flick.py：big 差 ≤0.01 個百分點
const fs=require('fs'),path=require('path');
const load=p=>{const b=fs.readFileSync(p),w=b.readUInt32LE(0),h=b.readUInt32LE(4);return{w,h,d:b.subarray(8,8+w*h*3)};};
const K=(()=>{const a=[];let s=0;for(let i=-4;i<=4;i++){a.push(Math.exp(-i*i/2));s+=a[a.length-1];}return a.map(v=>v/s);})();
function disp(im,W,H){const{w,h,d}=im,L=new Float32Array(W*H),wt=[.2126,.7152,.0722];
 if(w===W&&h===H)for(let i=0,p=0;i<L.length;i++,p+=3)L[i]=d[p]*wt[0]+d[p+1]*wt[1]+d[p+2]*wt[2];
 else{const X=new Int32Array(W),FX=new Float32Array(W);for(let x=0;x<W;x++){let f=(x+.5)*w/W-.5,i=Math.floor(f);f-=i;if(i<0){i=0;f=0;}if(i>=w-1){i=w-2;f=1;}X[x]=i*3;FX[x]=f;}
  for(let y=0;y<H;y++){let f=(y+.5)*h/H-.5,i=Math.floor(f);f-=i;if(i<0){i=0;f=0;}if(i>=h-1){i=h-2;f=1;}const a=i*w*3,b=a+w*3;for(let x=0;x<W;x++){const p=X[x],u=FX[x];let v=0;for(let c=0;c<3;c++){const t=d[a+p+c]*(1-u)+d[a+p+3+c]*u,q=d[b+p+c]*(1-u)+d[b+p+3+c]*u;v+=Math.round(t*(1-f)+q*f)*wt[c];}L[y*W+x]=v;}}}
 const m=(i,n)=>i<0?-i:i>=n?2*n-2-i:i,T=new Float32Array(W*H),O=new Float32Array(W*H);
 for(let y=0;y<H;y++){const o=y*W;for(let x=0;x<W;x++){let v=0;if(x>3&&x<W-4)for(let k=0;k<9;k++)v+=L[o+x+k-4]*K[k];else for(let k=0;k<9;k++)v+=L[o+m(x+k-4,W)]*K[k];T[o+x]=v;}}
 for(let y=0;y<H;y++){const R=[];for(let k=0;k<9;k++)R.push(m(y+k-4,H)*W);const o=y*W;for(let x=0;x<W;x++){let v=0;for(let k=0;k<9;k++)v+=T[R[k]+x]*K[k];O[o+x]=v;}}return O;}
function score(A,B){const f=d=>fs.readdirSync(d).filter(n=>/^f\d+\.bin$/.test(n)).sort().map(n=>path.join(d,n)),a=f(A),b=f(B),n=Math.min(a.length,b.length);let pe=null,M=0,G=0;
 for(let i=0;i<n;i++){const r=load(b[i]),R=disp(r,r.w,r.h),e=disp(load(a[i]),r.w,r.h);for(let j=0;j<e.length;j++)e[j]-=R[j];if(pe){let s=0,g=0;for(let j=0;j<e.length;j++){const d=Math.abs(e[j]-pe[j]);s+=d;if(d>24)g++;}M+=s/e.length;G+=g*100/e.length;}pe=e;}
 return{mean:M/(n-1),big:G/(n-1),n};}
module.exports={score};
if(require.main===module)console.log(JSON.stringify(score(process.argv[2],process.argv[3])));
