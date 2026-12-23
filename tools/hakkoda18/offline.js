// 離線檢查：不開瀏覽器，算這一關的方向、牆高、陰影、結冰路段（node tools/hakkoda18/offline.js）
const fs=require('fs');const src=fs.readFileSync(__dirname+'/p1_data.js','utf8');
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,LANE=1.5;
const hash2=(function(){const s=fs.readFileSync(__dirname+'/../../index.html','utf8');const m=s.match(/function hash2\([^\n]*\n/);return eval('('+m[0].trim()+')');})();
function vnoise(x,y,s){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hash2(i,j,s),b=hash2(i+1,j,s),c=hash2(i,j+1,s),d=hash2(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const CM={cl:clamp,ss(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}};
const fbmN=(function(){const s=fs.readFileSync(__dirname+'/../../index.html','utf8');const m=s.match(/function fbmN\([^\n]*\n/);return m?eval('('+m[0].trim()+')'):null;})();
function nkInR(rs,s){for(const r of rs)if(s>=r[0]&&s<=r[1])return true;return false;}
const THREE={Vector3:class{constructor(x,y,z){this.x=x;this.y=y;this.z=z;}}};
const a=src.indexOf('const HD18='),b=src.indexOf('/* ---------- 地區、樹、季節');
let code=src.slice(a,b).split('\n').filter(l=>!/^NK_KEYS|^const hd18T|^\{const _sa=surfAt/.test(l)).join('\n');
eval(code.replace(/^const |^let /gm,'var ')+';globalThis.T=hdTab();globalThis.H=HD18;globalThis.E=hdE;globalThis.P=HD_P;');
const T=globalThis.T,P=globalThis.P,N=T.N;console.log('長度',N-1,'P.END',P.END,'迴廊平均方向',(T.hm*57.3).toFixed(1)+'°','太陽方位',(T.az*57.3).toFixed(1)+'°');
let x=0,z=0;const pt=[];for(let s=0;s<N;s++){pt.push([x,z]);x+=Math.sin(T.H[s]);z+=Math.cos(T.H[s]);}
for(const s of[0,200,440,900,1010,1100,1250,1436,1500,1560,1716,1840,1930,1950,2050,2246,2310,2372,2462,2600,2800,2912,3004,3062])console.log('s',s,'方向',(T.H[Math.min(s,N-1)]*57.3).toFixed(0)+'°','左牆',T.W[0][Math.min(s,N-1)].toFixed(2),'右牆',T.W[1][Math.min(s,N-1)].toFixed(2),'左面',T.F[0][Math.min(s,N-1)].toFixed(2),'右面',T.F[1][Math.min(s,N-1)].toFixed(2),'車道陰影線',globalThis.E(s,1.5).toFixed(1),'對向',globalThis.E(s,-1.5).toFixed(1));
let runs=[],on=0;for(let s=0;s<N;s++){if(T.IC[s]&&!on){on=1;runs.push([s,s]);}if(T.IC[s])runs[runs.length-1][1]=s;else on=0;}console.log('自己車道結冰',runs.map(r=>r.join('–')+'('+(r[1]-r[0]+1)+')').join('  '),'合計',T.IC.reduce((a,b)=>a+b,0),'m');
let mx=0,ms=0;for(let s=0;s<N;s++){const w=Math.max(T.W[0][s],T.W[1][s]);if(w>mx){mx=w;ms=s;}}console.log('最高',mx.toFixed(2),'@',ms);
let md=1e9,mi;for(let i=0;i<N;i+=3)for(let j=i+80;j<N;j+=3){const d=Math.hypot(pt[i][0]-pt[j][0],pt[i][1]-pt[j][1]);if(d<md){md=d;mi=[i,j];}}console.log('路自己最近',md.toFixed(1),mi);
let len=0,t=0;const v=s=>s<430?38:s<880?36:s<1100?27:s<1436?25:s<2246?(s>1645&&s<1740?17:s>1890&&s<2000?18:T.IC[s]?21:28):s<2462?32:s<2992?37:18;for(let s=0;s<3004;s++)t+=3.6/v(s);console.log('教練約',(t/60).toFixed(1),'分');
