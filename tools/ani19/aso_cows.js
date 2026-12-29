function asCows(lv){const R=rng(19221),L=[],HOL=new Set([2,5,9]);   // HOL：第幾群是乳牛（其他是赤牛；赤牛群裡偶爾混一兩頭乳牛）
 AS_HERD.forEach(([s,d,n,w],hi)=>{const used=[];for(let i=0,t=0;i<n&&t<60;t++){const s1=s+(R()-.5)*w*1.7,d1=d+(R()-.5)*w*1.1;if(Math.abs(d1)<7||Math.sign(d1)!==Math.sign(d))continue;const p=posAt(s1,d1);if(used.some(u=>(u.x-p.x)**2+(u.z-p.z)**2<9))continue;used.push(p);i++;
   const k=R(),h=p.h+(R()<.6?(R()<.5?1.35:-1.35):0)+(R()-.5)*1.5,calf=(R(),R())<.16,sd=R()*1000,hol=HOL.has(hi)?sd%1<.85:sd%1<.12;
   L.push({x:p.x,y:v19TerrAt(lv,s1,d1),z:p.z,h,pose:k<.52?'graze':k<.76?'stand':k<.94?'lie':'walk',breed:hol?'holstein':'akaushi',seed:sd,sc:calf?.62:1,len:5});}});
 aniHerd(L,{far:240,gy:(x,z)=>{const l=locate(x,z,Math.round(sim.s));return v19TerrAt(lv,l.s,l.d);}});}
