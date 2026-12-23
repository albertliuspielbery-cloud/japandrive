// [1.8-NIS] 離線看線形：各重點位置的座標、朝向、高度、路線自己最近距離（不開瀏覽器）
const SEG=[{len:120},{len:90,r:-420},{len:130},{len:116,r:600},{len:44},{len:200,r:140},{len:80},{len:120,r:-170},{len:60},{len:130,r:150},{len:70},{len:110,r:-130},{len:50},{len:120,r:190},{len:40},{len:140,r:-700},{len:180},
 {len:50},{len:110,r:-160},{len:230},{len:100,r:420},{len:70},{len:120,r:-180},{len:60},{len:120,r:160},{len:60},{len:100,r:-210},{len:180},{len:90,r:350},{len:390},{len:120,r:-500},{len:40},{len:150},{len:80,r:300},{len:200}];
const GR=[[0,.02],[300,.03],[480,.045],[700,.05],[800,.06],[1420,.06],[1520,0],[1800,0],[1860,-.05],[2290,-.045],[2380,-.06],[2940,-.06],[3060,-.02],[3250,-.004],[4200,0]];
const ss=t=>t*t*(3-2*t),kn=(K,s)=>{if(s<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(s<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*ss((s-a[0])/(b[0]-a[0]));}return K[K.length-1][1];};
const P=[];let x=0,z=0,h=0,y=0,s=0;P.push({x,z,y,h,s});for(const g of SEG)for(let i=0;i<g.len;i++){const dh=g.r?1/g.r:0,m=h+dh/2;x+=Math.sin(m);z+=Math.cos(m);h+=dh;y+=kn(GR,s+.5);s++;P.push({x,z,y,h,s});}
console.log('總長',s);let a=0;console.log('分段終點',SEG.map(g=>(a+=g.len)+(g.r?'('+g.r+')':'')).join(' '));
for(const q of[0,340,456,508,692,1250,1480,1640,1800,2060,2290,2360,2600,2900,3050,3250,3480,3640,4000,s-1]){const p=P[Math.min(q,s)];console.log(q,'x',p.x.toFixed(0),'z',p.z.toFixed(0),'y',p.y.toFixed(1),'朝向',(p.h*57.3).toFixed(0)+'°');}
let mn=1e9,at;for(let i=0;i<P.length;i+=5)for(let j=i+300;j<P.length;j+=5){const d=Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z);if(d<mn){mn=d;at=[i,j];}}console.log('自己最近',mn.toFixed(0),at);
const X=P.map(p=>p.x),Z=P.map(p=>p.z);console.log('範圍',Math.min(...X).toFixed(0),Math.max(...X).toFixed(0),Math.min(...Z).toFixed(0),Math.max(...Z).toFixed(0));
