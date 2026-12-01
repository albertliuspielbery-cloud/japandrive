/* ===== [1.3-CARS] 未來概念車（完整版車款）：流星 RYUSEI（電動超跑）／北辰 HOKUSHIN（雪原探查車） =====
   使用者選定：流星＝v4 甲「刃」（22 吋輪框「稜光」、引擎蓋凹）、北辰＝v2 乙「殼」。星光工作室原創造型，不仿任何真實品牌。
   造型原始碼與造型圖工具在 tools/cars13/（models.js 是設計稿；這一段是放進遊戲的版本，改這裡要同步 tools/cars13/game13.js）。
   ① 車身：buildCarGen 包一層（只處理 S.c13 的車）：發光件另外收一個網格（P.glow）、流星做平滑位移（翼子板稜線＋引擎蓋凹谷、後輪肌肉），
      法線用位移的雅可比矩陣修正；端面重新分格、攝影機後視鏡（carBake 包一層）；流星大輪圈薄胎（只換輪胎幾何、前後胎寬與輪距，只影響畫面）。
   ② 發光件（流星側面發光線、輪框發光環；北辰擋泥板發光弧、懸浮線）跟車燈開關連動：開燈亮、關燈只剩暗灰色燈條（visHeadlight 包一層，每幀平滑）。
   ③ 高畫質車內：自己的細長儀表板、長條螢幕、兩輻方向盤、氛圍燈（流星橘、北辰琥珀）；標準畫質用 F24 車內家族。
   ④ 物理：流星＝後輪馬達＋前輪馬達（2WD 只有後輪出力、4WD 前約 45%），300 kW、低重心，雪地很難開；新手難度另外把油門再收一點。
      北辰＝電動四驅、離地高、車重 2.15 t。難度系統 [1.2.1-DIFF] 不用另外改（包在 physStep／runFrame 上，所有車都套用）。
   ⑤ 聲音：純電動（[1.3-SND] 的馬達聲路徑）：沒有引擎聲、不會「啟動引擎」；低速幾乎只有胎噪；流星加速時多一層柔和的低音聲浪（正弦＋五度三角波，低通）。
   ⑥ 完整版才能開：App 裡還沒解鎖時，選車卡片加鎖頭、點了打開「解鎖完整版」；完整版對照表多一列「未來概念車」。網頁版、測試頁全部可開（同 [IAP]）。
   ⑦ 車色：兩台各 4 種專屬色＋珍珠白／銀／黑／紅（選車底部列、設定頁都只顯示這台能用的 8 色）。
   效能：高畫質玩家車 流星約 16,200、北辰約 14,500 個三角形（現有車 14,300～16,900）；多 1 個網格（發光件）。 */
const C13={lk:0,lt:0,wm:null,glowMat:null,paid:new Set(['ryusei','hokushin']),err:0};
function c13Log(e,w){if(C13.err++<4){C13.msg=(C13.msg||[]).concat(w+': '+String(e&&e.message||e).slice(0,120));try{__elog(e,'cars13 '+w);}catch(_){}}}
(function(){
const {ss,cl}=CM;
const LED=CAR_LAMP_LED;
const SPECS={};

/* ---------- 隱藏式門把：只畫一條貼平的暗縫＋前端小按壓區（S.flushH 的車款才用） ---------- */
{const _h=carHandle;carHandle=function(buf,z,belt,hs,spAt,col,S){
 if(!S||!S.flushH)return _h.apply(this,arguments);
 const yb=belt(z),y=yb-.085,x=spAt(y,yb)*hs(z),D=CM.lin(0x15171a);
 for(const s of[1,-1]){buf.geo(CM.T(new THREE.BoxGeometry(.004,.008,.17),s*(x+.0015),y+.012,z),D);
  buf.geo(CM.T(new THREE.BoxGeometry(.004,.008,.17),s*(x+.0015),y-.012,z),D);
  buf.geo(CM.T(new THREE.BoxGeometry(.004,.032,.006),s*(x+.0015),y,z+.085),D);buf.geo(CM.T(new THREE.BoxGeometry(.004,.032,.006),s*(x+.0015),y,z-.085),D);}};}

/* ---------- 造型輔助：車身側面上的平貼面板／弧形帶（照 buildCarGen 的側面輪廓算 x，兩側對稱） ---------- */
const rnd_=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};
function sxAt(S,z,y){const hs=S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]),yb=S.belt(z);
 const t=[[yb-.008,S.sh[0]],[yb-.035,S.sh[1]],...S.SIDE.filter(s=>s[0]<yb-.04)];let f=t[t.length-1][1];
 if(y>=t[0][0])f=t[0][1];else for(let i=0;i<t.length-1;i++)if(y>=t[i+1][0]){const k=(y-t[i+1][0])/(t[i][0]-t[i+1][0]);f=lerp(t[i+1][1],t[i][1],k);break;}return f*hs;}
// 凸多邊形 poly=[[z,y],…]，貼在側面外 off 公尺
// 端面（車頭 end=1／車尾 -1）在高度 y 的半寬 × k，給 patch 用：面板不會超出車身外框
const fw=(S,end,k)=>[y=>-k*sxAt(S,end>0?S.ZF:S.ZR,y),y=>k*sxAt(S,end>0?S.ZF:S.ZR,y)];
function sidePanel(buf,S,poly,col,off){for(const s of[1,-1]){const P=poly.map(([z,y])=>[s*(sxAt(S,z,y)+off),y,z]);for(let i=1;i<P.length-1;i++)buf.tri(P[0],P[i],P[i+1],col,[s,0,0]);}}
// 以 (zc,yc) 為圓心、半徑 r0→r1、角度 a0→a1（0＝車頭方向、π/2＝正上方）的弧形帶
function arcBand(buf,S,zc,yc,r0,r1,a0,a1,col,off,n=16){for(let i=0;i<n;i++){const A=lerp(a0,a1,i/n),B=lerp(a0,a1,(i+1)/n),q=(r,a)=>[zc+r*Math.cos(a),yc+r*Math.sin(a)];
 sidePanel(buf,S,[q(r0,A),q(r1,A),q(r1,B),q(r0,B)],col,off);}}
// 半包覆輪拱：蓋住輪子上半部的平面裙板（輪拱圓弧以上、yCut 以上）
function halfSkirt(buf,S,zc,r,yCut,col){const pts=[];for(let i=0;i<=20;i++){const a=Math.PI*i/20,y=S.rW+r*Math.sin(a);if(y>=yCut)pts.push([zc+r*Math.cos(a),y]);}
 pts.unshift([pts[0][0],yCut]);pts.push([pts[pts.length-1][0],yCut]);const xo=S.trk+S.tw/2+.015;   // 至少在輪胎外側 1.5 cm
 for(const s of[1,-1]){const P=pts.map(([z,y])=>[s*Math.max(sxAt(S,z,y)+.004,xo),y,z]);for(let i=1;i<P.length-1;i++)buf.tri(P[0],P[i],P[i+1],col,[s,0,0]);}}
// 獨立的弧形擋泥板（輪子外露的車用）：環形扇面擠出，厚 w（x 方向）
function fenderBlade(buf,x,zc,yc,r0,r1,a0,a1,w,col){const sh=new THREE.Shape();sh.absarc(0,0,r1,a0,a1,false);sh.absarc(0,0,r0,a1,a0,true);
 const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:22});g.rotateY(Math.PI/2);g.translate(x-w/2,yc,zc);buf.geo(g,col);}


const sp_=(d,k)=>d<=-k?0:d>=k?d:(d+k)*(d+k)/(4*k);   // 平滑的 max(0,d)，k 以外完全為 0（端面重新分格時不受影響）
// 輪拱上方的稜線高度：橢圓，最高點＝輪拱頂＋crR（buildCarGen 的拱邊帶寬 7.5 cm＋腰線下 4 cm 需要的空間）；
// crA＝[[前輪往前, 前輪往後],[後輪往前, 後輪往後]] 的半長：前輪往車頭那側短，車頭的楔形能早點開始往下
function crest(S,z){let y=-9;[[S.axF,S.crA[0]],[S.axR,S.crA[1]]].forEach(([zc,A])=>{const d=z-zc,a=d>0?A[0]:A[1],b=S.arR+S.crR;if(Math.abs(d)<a)y=Math.max(y,S.rW+b*Math.sqrt(1-(d/a)*(d/a)));});return y;}
function sculpt(P,S){const F=S.sculpt,h=.003,f=[0,0,0],a=[0,0,0],b=[0,0,0];
 for(const k of['body','glass','lamp','head','plate','snow','glow']){const g=P[k];if(!g||!g.attributes||!g.attributes.position)continue;
  const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);F(x,y,z,f);if(!f[0]&&!f[1]&&!f[2])continue;
   // 雅可比 J（每欄＝對 x、y、z 偏微分），新法線＝(I+J)^-T n
   const M=[[1,0,0],[0,1,0],[0,0,1]];for(let c=0;c<3;c++){const q=[x,y,z];q[c]+=h;F(q[0],q[1],q[2],a);q[c]-=2*h;F(q[0],q[1],q[2],b);for(let r=0;r<3;r++)M[r][c]+=(a[r]-b[r])/(2*h);}
   p.setXYZ(i,x+f[0],y+f[1],z+f[2]);
   if(n){const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);   // 餘因子矩陣（＝det·M^-T）乘 n
    const C=[[M[1][1]*M[2][2]-M[1][2]*M[2][1],M[1][2]*M[2][0]-M[1][0]*M[2][2],M[1][0]*M[2][1]-M[1][1]*M[2][0]],
     [M[0][2]*M[2][1]-M[0][1]*M[2][2],M[0][0]*M[2][2]-M[0][2]*M[2][0],M[0][1]*M[2][0]-M[0][0]*M[2][1]],
     [M[0][1]*M[1][2]-M[0][2]*M[1][1],M[0][2]*M[1][0]-M[0][0]*M[1][2],M[0][0]*M[1][1]-M[0][1]*M[1][0]]];
    const ox=C[0][0]*nx+C[0][1]*ny+C[0][2]*nz,oy=C[1][0]*nx+C[1][1]*ny+C[1][2]*nz,oz=C[2][0]*nx+C[2][1]*ny+C[2][2]*nz,l=Math.hypot(ox,oy,oz)||1;n.setXYZ(i,ox/l,oy/l,oz/l);}}
  p.needsUpdate=true;if(n)n.needsUpdate=true;g.computeBoundingSphere();}}
{const _b=buildCarGen;buildCarGen=function(S){if(!S||!S.c13)return _b(S);S.__gb=new CM.Buf();let P;try{P=_b(S);}finally{}
 P.glow=S.__gb.P.length?S.__gb.build():null;S.__gb=null;if(S.sculpt)sculpt(P,S);if(P.glow)P.glow.userData.shared=true;return P;};}
// 共用的位移場：引擎蓋凹谷（前輪稜線之間）＋後輪肌肉往外鼓
function mkSculpt(S){const bump=(d,w)=>Math.abs(d)<w?Math.pow(Math.cos(Math.PI*d/(2*w)),2):0;
 return (x,y,z,o)=>{o[0]=o[1]=o[2]=0;const H=S.H0,ax=Math.abs(x)/H;
  const V=S.belt(z)-S.wedge(z);
  if(V>1e-6&&z>0){const vx=1-ss(S.vx[0],S.vx[1],ax),ty=ss(S.belt(z)-.075,S.belt(z)-.015,y);o[1]=-V*S.vDepth*vx*ty;}
  const g=S.haunch*bump(z-S.axR,S.hW)*ss(.2,.36,y);if(g)o[0]=x*g;};}
// 前後輪各自的輪距與胎寬（只影響畫面；物理照原本）、薄胎輪子幾何
const LP={};
function lowProGeo(side,seg){const k=side+'_'+seg;if(LP[k])return LP[k];
 const RR=.262,TR=.338,prof=[[-.08,0,'s'],[-.098,.24,'s'],[-.106,.3,'s'],[-.104,.326,'S'],
  [-.104,.326,'t'],[-.098,.334,'t'],[-.05,.338,'t'],[.05,.338,'t'],[.098,.334,'t'],[.104,.326,'t'],
  [.104,.326,'S'],[.106,.31,'s'],[.105,.288,'s'],[.1,.27,'s'],
  [.1,.268,'r'],[.096,.264,'r'],[.088,.262,'r'],[.088,.25,'r'],[.082,.16,'r'],[.08,.07,'r'],[.086,.045,'r'],[.088,0,'r']];
 const P=[],U=[],I=[];
 prof.forEach(([x,r,kk])=>{for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,y=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,y,z);
  if(kk==='t')U.push(.5+.5*j/seg,1-.5*(x+.104)/.208);
  else if(kk==='r')U.push(.25+.245*y/RR,.5+.49*z/RR);
  else U.push(.5+.5*j/seg,.02+.46*CM.cl((r-RR)/(TR-RR),0,1));}});
 for(let i=0;i<prof.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+1,c=a+seg+1,d=c+1;I.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 if(side<0)g.rotateY(Math.PI);g.userData.shared=true;return LP[k]=g;}
// 側面面板（四邊形，z/y 雙線性），切成細格貼著側面斷面走（v4 的側面是凸弧，平的大三角形會陷進車身）
function sidePanelQ(buf,S,q,col,off,nu=12,nv=6){const at=(u,v)=>{const a=[lerp(q[0][0],q[1][0],u),lerp(q[0][1],q[1][1],u)],b=[lerp(q[3][0],q[2][0],u),lerp(q[3][1],q[2][1],u)];return[lerp(a[0],b[0],v),lerp(a[1],b[1],v)];};
 for(const s of[1,-1])for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const P=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(([a,b])=>{const[z,y]=at(a/nu,b/nv);return[s*(sxAt(S,z,y)+off),y,z];});buf.quad(P[0],P[1],P[2],P[3],col,[s,0,0]);}}
const hsAt=(S,z)=>S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]);
// 共用細節：燈線後面的深色燈槽（燈看起來有厚度）、進氣口中間的車身色導流片、深色側裙刀片
function lampChannel(c,end,y0,y1,keep){c.ribbon(c.body,end,y0,y1,keep,.003,c.C.BLK);}
function sideBlade(c,S,z0,z1){const{body,C}=c,n=Math.max(2,Math.ceil(Math.abs(z1-z0)/.06));   // 側裙最外緣在 .99·H＋1.2 cm（buildCarGen 的下緣外擴），刀片再外 1 cm
 const X=z=>.99*hsAt(S,z)+.022,Y=z=>S.sill(z);
 for(const s of[1,-1])for(let i=0;i<n;i++){const za=lerp(z0,z1,i/n),zb=lerp(z0,z1,(i+1)/n),xa=s*X(za),xb=s*X(zb),ya=Y(za),yb=Y(zb);
  body.quad([xa,ya,za],[xb,yb,zb],[xa,ya+.068,za],[xb,yb+.068,zb],C.BLK,[s,0,0]);
  body.quad([xa+s*.002,ya+.066,za],[xb+s*.002,yb+.066,zb],[xa+s*.002,ya+.073,za],[xb+s*.002,yb+.073,zb],C.SIL,[s,0,0]);
  body.quad([xa-s*.03,ya,za],[xb-s*.03,yb,zb],[xa,ya,za],[xb,yb,zb],C.BLK,[0,-1,0]);}}
function sideBlades(c,S){const g=S.arR+.03;sideBlade(c,S,S.ZF-.12,S.axF+g);sideBlade(c,S,S.axF-g,S.axR+g);sideBlade(c,S,S.axR-g,S.ZR+.1);}


const V4C={rW:.36,arR:.38,crR:.125,crA:[[.56,.8],[.72,.72]],tw:.29,twR:.32,lowPro:1,flushH:1,noMirHQ:1,vx:[.3,.76]};
SPECS.ryusei=Object.assign({},V4C,{wid:2.03,ht:1.12,ZF:2.28,ZR:-2.2,axF:1.45,axR:-1.38,trk:.84,trkR:.852,H0:.99,haunch:.025,hW:.8,vDepth:.55,
 cF:[.72,.32],cR:[.3,.12],sh:[.9,.95],top:[.4,.72,.86],xbF:.78,
 sill:z=>.2+.03*ss(-1.88,-2.2,z)+.05*ss(1.98,2.28,z),yF:.1,
 wedge:z=>z>.6?.8-.26*Math.pow((z-.6)/1.68,1.15):.8+.03*ss(-.6,-2.0,z),
 warp:(y,z)=>{let d=0;if(z>1.68){const t=ss(1.68,2.28,z);d-=t*(.25*Math.pow(cl((y-.3)/.25,0,1),1.2)+.04*cl((.22-y)/.1,0,1));}
  if(z<-1.88){const t=ss(-1.88,-2.2,z);d+=t*(.12*cl((.55-y)/.35,0,1));}return d;},
 SIDE:[[.72,.985],[.58,1.0],[.46,.985],[.36,.955],[.28,.93]],cladCol:'PAINT',cy:.45,darkF:.26,darkR:.4,
 doorZ:[.85,-.55],rail:null,zx:[2.0,2.15,-2.0,-2.1,-1.0,.3,1.95,1.75,-.95,-1.85],
 zRf:-.05,zRr:-.55,yRoof:CARX.roof(.85,.83,-.05,1.1,-.55,1.083,-2.03,.86,1.15,1.25,.006),
 gz:[-2.03,-1.98,-1.9,-1.7,-1.45,-1.2,-.9,-.6,-.55,-.3,-.05,.15,.35,.55,.7,.85],
 xr:z=>.6-.18*ss(-.6,-2.03,z)-.06*ss(.2,.85,z),
 bands:[[-2.04,-.6,'b'],[-.6,.8,'g']],wsW:.893,blW:0,aCol:'BLK',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:.62,mirY:-.02,plF:.3,plR:.52,tailY:.74,tailX:.85,hoodZ:1.2,hoodTilt:.3,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,onEnd,S}=c,GL=S.__gb;   // GL＝發光件（跟車燈開關連動）
  // 車頭：雙線燈放進深色燈槽（上 2.2 cm、下 1.2 cm），兩端往側面拉成刀鋒
  lampChannel(c,1,.438,.5,onEnd(.06,.3));ribbon(headB,1,.47,.492,onEnd(0,.3),.008,C.WHT);ribbon(headB,1,.446,.458,onEnd(.5,.2),.008,C.WHT);
  patch(body,1,...fw(S,1,.78),.14,.37,.004,C.DARK,4);patch(body,1,...fw(S,1,.74),.248,.262,.012,C.PAINT,1);   // 大進氣口＋中間一片車身色導流片
  patch(body,1,...fw(S,1,.94),.1,.122,.022,C.DARK,1);                                                       // 前下擾流（再往外伸一點）
  // 側面：門後進氣導流（上緣發光線接到腰線），深色側裙刀片
  sidePanelQ(body,S,[[-.36,.71],[-.92,.62],[-.92,.3],[-.5,.3]],C.BLK,.005);sidePanelQ(GL,S,[[-.34,.724],[-.94,.633],[-.94,.621],[-.34,.711]],C.WHT,.007,12,1);
  sideBlades(c,S);
  // 車尾：雙紅燈線放進深色燈槽、擴散器鰭片、固定尾翼（降低、翼片變薄、端板往後掠）
  ribbon(body,-1,.7,.78,onEnd(0,.12),.003,C.BLK);ribbon(lampB,-1,.744,.76,onEnd(0,.11),.008,LED);ribbon(lampB,-1,.716,.727,onEnd(.42,.09),.008,LED);
  patch(body,-1,...fw(S,-1,.9),.1,.38,.004,C.DARK,3);
  for(const x of[-.5,-.25,0,.25,.5])body.geo(CM.box([x,.2,-2.13],[x,.2,-1.83],.01,.16),C.BLK);
  patch(body,-1,K(-.2),K(.2),.43,.61,.004,C.BLK,1);
  for(const x of[.46,-.46])body.geo(CM.box([x,.84,-1.92],[x,.985,-2.05],.025,.08),C.BLK);
  body.geo(CM.box([0,1.0,-1.86],[0,.985,-2.17],1.84,.02),C.BLK);for(const s of[1,-1])body.geo(CM.box([s*.92,1.03,-1.88],[s*.92,.95,-2.2],.01,.1),C.BLK);
  {const hm=new THREE.BoxGeometry(1.3,.01,.01);hm.translate(0,.992,-2.175);lampB.geo(hm,LED);}}});
SPECS.ryusei.belt=z=>{const S=SPECS.ryusei,w=S.wedge(z);return w+sp_(crest(S,z)-w,.035);};
SPECS.ryusei.cladY=CARX.arch(1.45,-1.38,.36,.38,.25,.012);


/* ===================== 北辰 HOKUSHIN 乙「殼」：大玻璃泡座艙＋外露車輪的雪原探查車 ===================== */
SPECS.hokushin={wid:2.0,ht:1.78,ZF:2.05,ZR:-2.05,axF:1.45,axR:-1.45,rW:.42,arR:.47,trk:.86,tw:.28,H0:.8,flushH:1,
 cF:[.55,.3],cR:[.5,.28],sh:[.93,.96],top:[.42,.75,.88],xbF:.9,
 sill:z=>.56+.03*ss(-1.8,-2.05,z)+.03*ss(1.8,2.05,z),yF:.3,
 belt:z=>z>1.2?.98-.12*Math.pow((z-1.2)/.85,1.3):.98,
 warp:(y,z)=>{let d=0;if(z>1.6){const t=ss(1.6,2.05,z);d-=t*(.12*Math.pow(cl((y-.75)/.2,0,1),1.3)+.14*cl((.66-y)/.3,0,1));}
  if(z<-1.6){const t=ss(-1.6,-2.05,z);d+=t*(.14*cl((.66-y)/.3,0,1)+.04*cl((y-.85)/.15,0,1));}return d;},
 SIDE:[[.92,.99],[.8,1],[.68,.95]],cladY:()=>.64,cladCol:'DARK',cy:.85,darkF:.64,darkR:.64,
 doorZ:[1.2,-.25],rail:null,zx:[1.8,1.9,-1.8,-1.9],
 zRf:.2,zRr:-1.3,yRoof:CARX.roof(1.25,1.0,.2,1.758,-1.3,1.74,-1.95,1.02,1.35,2.0,.012),
 gz:[-1.95,-1.93,-1.88,-1.8,-1.68,-1.5,-1.3,-.8,-.3,.2,.45,.7,.95,1.1,1.25],
 xr:z=>.76-.06*ss(-1.2,-1.95,z)-.06*ss(.6,1.25,z),
 bands:[[-1.8,1.15,'g']],wsW:.893,blW:.885,aCol:'GLS',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:1.12,mirY:-.02,plF:.55,plR:.76,tailY:.9,tailX:.68,hoodZ:1.5,hoodTilt:.2,noMirHQ:1,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,S}=c,GL=S.__gb;   // GL＝發光件（跟車燈開關連動）
  ribbon(headB,1,.83,.846,onEnd(0,.3),.007,C.WHT);ribbon(headB,1,.802,.813,onEnd(0,.26),.007,C.WHT);
  patch(body,1,...fw(S,1,.8),.36,.62,.004,C.BLK,3);
  // 外露的大輪子：上方一片獨立的弧形擋泥板，前緣一條發光線；用短臂接到車身
  for(const s of[1,-1])for(const zc of[1.45,-1.45]){fenderBlade(body,s*.86,zc,.42,.5,.535,.35,Math.PI-.35,.34,C.PAINT);
   fenderBlade(GL,s*(.86+.172),zc,.42,.515,.532,.35,Math.PI-.35,.004,C.WHT);   // 外側邊緣一道發光弧
   body.geo(CM.box([s*.7,.78,zc],[s*.74,.9,zc],.18,.05),C.DARK);}
  sidePanel(GL,S,[[1.0,.666],[-1.0,.666],[-1.0,.654],[1.0,.654]],C.WHT,.016);
  ribbon(body,-1,.86,.94,onEnd(0,.12),.003,C.BLK);ribbon(lampB,-1,.906,.92,onEnd(0,.11),.007,LED);ribbon(lampB,-1,.878,.889,onEnd(0,.09),.007,LED);
  patch(body,-1,K(-.2),K(.2),.67,.85,.004,C.BLK,1);patch(body,-1,...fw(S,-1,.8),.36,.62,.004,C.BLK,3);}};


{const _d=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(style!=='blade')return _d(g,style,bump);
 _d(g,'aero',bump);const C=(col,b)=>bump?b:col;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 if(style==='disc'){const gr=g.createRadialGradient(-60,-70,20,0,0,228);gr.addColorStop(0,'#f4f6f8');gr.addColorStop(1,'#a9b0b8');g.fillStyle=bump?'#e0e0e0':gr;g.beginPath();g.arc(0,0,228,0,7);g.fill();
  g.strokeStyle=C('#1b1d21','#333');g.lineWidth=13;g.lineCap='round';for(let k=0;k<6;k++){const a=k/6*Math.PI*2;g.beginPath();g.arc(0,0,150,a,a+.62);g.stroke();}
  ring(206,'rgba(0,0,0,0)','rgba(0,0,0,0)');g.strokeStyle=C('#8e959c','#aaa');g.lineWidth=4;g.beginPath();g.arc(0,0,206,0,7);g.stroke();
  ring(58,'#2b2f34','#777');ring(44,'#d9dde1','#fff');}
 else if(style==='turbine'){ring(228,'#101114','#222');
  for(let k=0;k<14;k++){g.save();g.rotate(k/14*Math.PI*2);g.fillStyle=C('#d3d8dd','#fff');g.beginPath();g.moveTo(-6,-60);g.quadraticCurveTo(40,-130,30,-220);g.lineTo(52,-216);g.quadraticCurveTo(60,-128,10,-60);g.closePath();g.fill();g.restore();}
  g.strokeStyle=C('#c9ced3','#ddd');g.lineWidth=8;g.beginPath();g.arc(0,0,218,0,7);g.stroke();ring(66,'#1a1c20','#555');ring(50,'#e0e4e8','#fff');ring(18,'#ff6a2a','#999');}
 else{ring(228,'#15171a','#222');
  for(let k=0;k<6;k++){g.save();g.rotate(k/6*Math.PI*2);g.fillStyle=C('#c9ced3','#fff');g.beginPath();g.moveTo(-16,-58);g.lineTo(16,-58);g.lineTo(46,-212);g.lineTo(6,-222);g.closePath();g.fill();
   g.fillStyle=C('#4a5057','#888');g.beginPath();g.moveTo(16,-58);g.lineTo(30,-60);g.lineTo(62,-206);g.lineTo(46,-212);g.closePath();g.fill();g.restore();}
  g.strokeStyle=C('#2a2e33','#555');g.lineWidth=16;g.beginPath();g.arc(0,0,214,0,7);g.stroke();
  ring(62,'#30353a','#888');ring(48,'#c3c8cd','#eee');}
 g.restore();};}


/* ---------- 流星的輪框「稜光」（高畫質；發光部分用 emissiveMap，暖白色，不用霓虹青）
   ryoko「稜光」：從 v3「稜鏡」改。十片切面刀刃輻條（亮面＋暗面像稜鏡切角）不碰輪圈，外圈深色空隙裡一道發光環，輻條像浮在光環裡；後面看得到打孔煞車碟 ---------- */
const W4GLOW={ryoko:'#f3eee6'};
function fw4Draw(g,style,bump,glow){const C=(col,b)=>glow?'#000':bump?b:col;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 const stroke=(r,w,col,b,gc,a0=0,a1=7)=>{if(glow&&!gc){return;}g.strokeStyle=glow?gc:C(col,b);g.lineWidth=w;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke();};
 const rotor=()=>{ring(236,'#121417','#202020');ring(214,'#4a4e53','#707070');ring(150,'#2a2d31','#404040');   // 煞車碟（看得到的時候）
  if(!glow){g.fillStyle=C('#2c2f33','#505050');for(let k=0;k<48;k++){const a=k/48*Math.PI*2;for(const r of[166,186,204]){g.beginPath();g.arc(Math.cos(a+r*.002)*r,Math.sin(a+r*.002)*r,2.6,0,7);g.fill();}}}};
 ring(254,'#8f969d','#bbb');ring(246,'#e3e7eb','#fff');stroke(240,2,'#5c6268','#777');   // 外緣亮邊（輪圈唇）
 {rotor();
  // 十片切面刀刃輻條（亮面＋暗面），只到 r=196，不碰輪圈；外面一圈深色空隙裡一道發光環 → 輻條像浮在光環裡
  for(let k=0;k<10;k++){g.save();g.rotate(k/10*Math.PI*2);
   g.fillStyle=C('#e6eaee','#fff');g.beginPath();g.moveTo(-6,-56);g.lineTo(8,-58);g.quadraticCurveTo(26,-130,40,-196);g.lineTo(20,-197);g.quadraticCurveTo(8,-130,-6,-56);g.closePath();g.fill();
   g.fillStyle=C('#5a6168','#888');g.beginPath();g.moveTo(8,-58);g.lineTo(20,-57);g.quadraticCurveTo(42,-130,58,-192);g.lineTo(40,-196);g.quadraticCurveTo(26,-130,8,-58);g.closePath();g.fill();g.restore();}
  stroke(198,3,'#9aa1a8','#bbb');stroke(212,10,'#0e1013','#111');stroke(212,3,'#f1e9dc','#ccc',W4GLOW.ryoko);stroke(226,6,'#b7bdc3','#ddd');
  ring(60,'#262a2f','#777');stroke(46,3,'#aeb4ba','#bbb');ring(28,'#d5d9dd','#eee');stroke(36,3,'#15181c','#222',W4GLOW.ryoko);}
 g.restore();
 // 薄胎胎壁：深色、一道護圈線、細字（沒有品牌）
 if(!glow){g.fillStyle=C('#1e2023','#707070');g.fillRect(512,262,512,244);g.fillStyle=C('#2b2e32','#9a9a9a');g.fillRect(512,300,512,6);
  g.fillStyle=C('#3a3d41','#c8c8c8');g.font='700 22px "Barlow Condensed",Arial,sans-serif';g.textBaseline='middle';for(let x=540;x<1024;x+=256)g.fillText('305/30 R22   STUDLESS',x,400);}}
{const _d=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(!W4GLOW[style])return _d(g,style,bump);_d(g,'aero',bump);fw4Draw(g,style,bump,false);};}
{const _m=hqWheelMat;hqWheelMat=function(style){if(!W4GLOW[style]||HQC.wmat[style])return _m(style);const m=_m(style);
 m.emissive=new THREE.Color(0,0,0);C13.wm=m;/* 發光跟車燈開關（c13Lights 每幀設） */m.emissiveMap=hqTex(hqCanvas(1024,512,g=>{g.fillStyle='#000';g.fillRect(0,0,1024,512);fw4Draw(g,style,false,true);}));m.needsUpdate=true;return m;};}


/* ---------- 高畫質零件：這四台的頭燈／尾燈是細燈條，不套用原本 HQ 的「燈殼變灰＋投射鏡片」處理，保留原本的亮燈條 ---------- */
{const _b=hqBuildParts;hqBuildParts=function(type,P){if(!SPECS[type])return _b(type,P);
 const empty=()=>{const g=new THREE.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new THREE.Float32BufferAttribute([],3));return g;};
 const Q=Object.assign({},P,{head:empty(),lamp:empty(),plate:empty()});const R=_b(type,Q);R.plate=P.plate;
 const cat=(a,b)=>{const out=new THREE.BufferGeometry(),na=a.attributes.position.count,nb=b.attributes.position.count;
  for(const k in a.attributes){const A=a.attributes[k],B=b.attributes[k],is=A.itemSize;if(!B&&nb)continue;const arr=new Float32Array((na+nb)*is);arr.set(A.array.subarray(0,na*is));if(nb)arr.set(B.array.subarray(0,nb*is),na*is);out.setAttribute(k,new THREE.BufferAttribute(arr,is));}
  out.computeBoundingSphere();out.userData.shared=true;return out;};
 R.head=cat(P.head,R.head);R.lamp=cat(P.lamp,R.lamp);return R;};}

/* ---------- 車頭／車尾端面重新分格：原本端面是少數幾圈往中心縮的扇形大三角形，淺色車漆上會看到 V 形折痕（法線、AO 顏色都是在大三角形上線性內插）。
   這四台把端面三角形拿掉，改成照端面外框切的細格子（每 2.4 cm 一列、14 欄），法線用解析式（端面是 z＝端點＋warp(y)，和 x 無關），
   靠近外框漸漸往外側傾，和圓角接得順。之後 carBake 照常算 AO／髒污。 ---------- */
function capRemesh(P,S){const g=P.body,A=g.attributes,p=A.position,n=A.normal,N=p.count/3|0;const keepT=new Uint8Array(N).fill(1);const add={P:[],N:[],C:[],M:[]};
 const DARK=CM.lin(0x222427);
 for(const end of[1,-1]){const zE=end>0?S.ZF:S.ZR,on=i=>Math.abs(p.getZ(i)-(zE+S.warp(p.getY(i),zE)))<3e-4;
  const capT=[];for(let t=0;t<N;t++)if(on(t*3)&&on(t*3+1)&&on(t*3+2))capT.push(t);if(!capT.length)continue;
  const key=i=>Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4),inCap=new Set();for(const t of capT)for(let k=0;k<3;k++)inCap.add(key(t*3+k));
  // 外框：同時被端面三角形和其他三角形用到的頂點
  const bd=new Map();for(let t=0;t<N;t++){if(capT.length&&on(t*3)&&on(t*3+1)&&on(t*3+2))continue;for(let k=0;k<3;k++){const i=t*3+k,kk=key(i);if(inCap.has(kk)&&on(i))bd.set(kk,[p.getX(i),p.getY(i)]);}}
  const pts=[...bd.values()];if(pts.length<6)continue;let y0=1e9,y1=-1e9;for(const q of pts){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
  const cy=(y0+y1)/2;pts.sort((a,b)=>Math.atan2(a[1]-cy,a[0])-Math.atan2(b[1]-cy,b[0]));
  const xe=y0_=>{const y=Math.min(Math.max(y0_,y0+.0008),y1-.0008);let m=0;for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);m=Math.max(m,Math.abs(x));}}return m;};
  for(const t of capT)keepT[t]=0;
  const dk=end>0?S.darkF:S.darkR,ys=[];for(let y=y0;y<y1;y+=.024)ys.push(y);ys.push(y1,dk-.0015,dk+.0015);ys.sort((a,b)=>a-b);
  const Y=ys.filter((y,i)=>y>=y0&&y<=y1&&(i===0||y-ys[i-1]>2e-4)),NC=14;
  const vtx=(fx,y)=>{const w=xe(y),x=fx*w,z=zE+S.warp(y,zE),d=(S.warp(y+.003,zE)-S.warp(y-.003,zE))/.006,e=ss(.6,1,Math.abs(fx));
   const nn=new THREE.Vector3(Math.sign(fx)*e*.8,-d*end,end).normalize();return{p:[x,y,z],n:[nn.x,nn.y,nn.z]};};
  const put=(v,c)=>{add.P.push(...v.p);add.N.push(...v.n);add.C.push(c.r,c.g,c.b);add.M.push(c.pm?1:0);};
  for(let r=0;r<Y.length-1;r++){const ya=Y[r],yb=Y[r+1],c=(ya+yb)/2<dk?DARK:CM.paint(1);
   for(let k=0;k<NC;k++){const fa=-1+2*k/NC,fb=-1+2*(k+1)/NC;const a=vtx(fa,ya),b=vtx(fb,ya),cc=vtx(fa,yb),dd=vtx(fb,yb);
    const tri=end>0?[[a,b,cc],[b,dd,cc]]:[[a,cc,b],[b,cc,dd]];for(const T3 of tri)for(const v of T3)put(v,c);}}}
 const out=new THREE.BufferGeometry(),kept=[];for(let t=0;t<N;t++)if(keepT[t])kept.push(t);
 const cat=(name,size,extra)=>{const src=A[name];const arr=new Float32Array(kept.length*3*size+extra.length);let o=0;
  for(const t of kept)for(let k=0;k<3;k++)for(let j=0;j<size;j++)arr[o++]=src?src.array[(t*3+k)*size+j]:0;arr.set(extra,o);out.setAttribute(name,new THREE.BufferAttribute(arr,size));};
 cat('position',3,add.P);cat('normal',3,add.N);cat('color',3,add.C);cat('pm',1,add.M);
 for(const k in A)if(!out.attributes[k]){const src=A[k],sz=src.itemSize,arr=new Float32Array(kept.length*3*sz+add.M.length*sz);let o=0;for(const t of kept)for(let q=0;q<3;q++)for(let j=0;j<sz;j++)arr[o++]=src.array[(t*3+q)*sz+j];out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 out.computeBoundingSphere();g.dispose();P.body=out;}
// 概念車的攝影機後視鏡：拿掉 buildCarGen 原本的圓形鏡殼（車身色球），換成黑色細臂＋小攝影機頭
function camMirrors(P,S){const g=P.body,A=g.attributes,p=A.position,N=p.count/3|0,z=S.mir,yb=S.belt(z)+(S.mirY||0),xm=S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]);
 const keep=[];for(let t=0;t<N;t++){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++){cx+=p.getX(t*3+k)/3;cy+=p.getY(t*3+k)/3;cz+=p.getZ(t*3+k)/3;}
  const ax=Math.abs(cx),inBall=Math.hypot(ax-(xm+.06),(cy-(yb+.06))*1.3,(cz-z)*1.6)<.105,inBase=ax>xm-.13&&ax<xm+.01&&cy>yb+.005&&cy<yb+.075&&cz>z-.05&&cz<z+.09;if(!(inBall||inBase))keep.push(t);}
 const b=new CM.Buf(),BK=CM.lin(0x0b0c0e),LN=CM.lin(0x2a3a4a);
 for(const s of[1,-1]){b.geo(CM.box([s*(xm-.02),yb+.02,z+.02],[s*(xm+.09),yb+.07,z-.02],.012,.02),BK);b.geo(CM.T(new THREE.BoxGeometry(.05,.034,.075),s*(xm+.1),yb+.07,z-.02),BK);
  b.geo(CM.T(new THREE.BoxGeometry(.03,.016,.004),s*(xm+.1),yb+.07,z-.06),LN);}
 const ex=b.build(),out=new THREE.BufferGeometry(),n1=ex.attributes.position.count;
 for(const k in A){const src=A[k],sz=src.itemSize,arr=new Float32Array((keep.length*3+n1)*sz);let o=0;for(const t of keep)for(let q=0;q<3;q++)for(let j=0;j<sz;j++)arr[o++]=src.array[(t*3+q)*sz+j];
  const e=ex.attributes[k];if(e&&e.itemSize===sz)arr.set(e.array,o);out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 out.computeBoundingSphere();g.dispose();ex.dispose();P.body=out;}
{const _bk=carBake;carBake=function(P,type){if(SPECS[type]&&!P.__cap){P.__cap=1;capRemesh(P,SPECS[type]);if(SPECS[type].noMirHQ)camMirrors(P,SPECS[type]);}return _bk(P,type);};}


/* ---------- 高畫質車內（未來車款專用）：原本 HQ 車內是所有車共用一套，這四台換成自己的
   細長儀表板、跨到中間的長條螢幕（左邊導航、右邊儀表）、一條氛圍燈、兩輻方向盤；導航畫面沿用遊戲的車內導航貼圖 ---------- */
const CKT={ryusei:{top:'#17181b',top2:'#121315',face:'#232529',low:'#0f1012',door:'#1a1b1e',door2:'#2c2e33',pil:'#202226',acc:'#ff5a2a',rim:'#141518',sp:'#3a3d42',flat:.66},
 hokushin:{top:'#d6d2c8',top2:'#cbc6bb',face:'#e9e7e1',low:'#b4afa5',door:'#dedbd4',door2:'#c4bfb5',pil:'#d9d5cc',acc:'#f0b860',rim:'#34363a',sp:'#e2e0da',flat:.86}};
const FCK={};
function fckBuild(fam){const T0=CKT[fam],L=h=>CM.lin(h),T=CM.T,BX=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>T(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
 const C={grp:new THREE.Group(),wheel:new THREE.Group(),last:0,kmh:-1,fam},b=new CM.Buf(),c={};for(const k in T0)c[k]=L(T0[k]);const BLK=L('#08090b'),GLS=L('#0c1014');
 // 細 A 柱、車頂內襯、後照鏡（無框）
 for(const[x0,x1]of[[.37,.32],[-1.11,-1.06]])b.geo(CM.box([x0,-.27,-.99],[x1,.31,-.43],.085,.06),c.pil);
 b.geo(BX(1.66,.03,.16,-.37,.362,-.33),c.door);b.geo(CM.cyl([-.44,.33,-.62],[-.44,.27,-.57],.007,.009,6),BLK);b.geo(BX(.25,.06,.02,-.44,.25,-.55,.12,.1,0),BLK);
 // 薄薄一片儀表板（上面平、往前延伸到擋風玻璃）
 const X0=-1.36,X1=.62,prof=[[-.262,-.985],[-.27,-.86],[-.282,-.76],[-.3,-.7],[-.322,-.68]];
 for(let i=0;i<prof.length-1;i++){const[a0,z0]=prof[i],[a1,z1]=prof[i+1];b.quad([X0,a0,z0],[X1,a0,z0],[X0,a1,z1],[X1,a1,z1],i<2?c.top2:c.top,[0,1,0]);}
 b.geo(BX(1.98,.03,.05,-.37,-.262,-.985),BLK);
 b.quad([X0,-.322,-.68],[X1,-.322,-.68],[X0,-.372,-.672],[X1,-.372,-.672],c.face,[0,0,1]);
 b.quad([X0,-.385,-.666],[X1,-.385,-.666],[X0,-.62,-.6],[X1,-.62,-.6],c.low,[0,0,1]);
 for(const vx of[.5,-1.24])b.geo(BX(.2,.012,.02,vx,-.35,-.662),BLK);                                              // 細長出風口
 // 長條螢幕的底座（黑色玻璃），浮在儀表板上
 b.geo(BX(1.0,.13,.012,-.27,-.215,-.745,-.2,0,0),GLS);b.geo(BX(.5,.05,.06,-.27,-.29,-.72),c.top2);
 // 中央扶手台（懸空），簡單的換檔鈕列
 b.geo(BX(.22,.05,.5,-.37,-.56,-.3),c.low);b.geo(BX(.2,.012,.2,-.37,-.53,-.48),GLS);
 for(let i=0;i<4;i++)b.geo(BX(.03,.008,.025,-.43+i*.04,-.522,-.5),i===3?L('#f2f2f2'):L('#6b7076'));
 for(const[x,s]of[[.5,1],[-1.23,-1]]){b.geo(BX(.06,.04,1.2,x,-.25,-.35),c.door2);b.geo(BX(.03,.5,1.2,x+s*.02,-.52,-.35),c.door);b.geo(BX(.08,.04,.42,x-s*.02,-.48,-.15),c.door2);}
 const dm=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true}));C.grp.add(dm);
 // 氛圍燈：儀表板面上一條細線、門板一條
 const amb=new CM.Buf(),AC=new THREE.Color(T0.acc);amb.geo(BX(1.96,.006,.004,-.37,-.379,-.668),AC);for(const x of[.47,-1.2])amb.geo(BX(.004,.006,.9,x,-.3,-.3),AC);
 C.grp.add(new THREE.Mesh(amb.build(),new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
 // 長條螢幕：左段＝導航（沿用遊戲的車內導航貼圖），右段＝儀表（車速、檔位、電量）
 const P=(w,h,x,y,z,rx)=>T(new THREE.PlaneGeometry(w,h),x,y,z,rx,0,0);
 C.ct=hqCanvas(512,128,()=>{});C.ctx=C.ct.getContext('2d');C.ctex=hqTex(C.ct);
 const cf=new THREE.Mesh(P(.4,.1,.02,-.212,-.737,-.2),new THREE.MeshBasicMaterial({map:C.ctex,toneMapped:false}));C.grp.add(cf);
 const nt=HQC.ck&&HQC.ck.ntex;C.sc=new THREE.Mesh(P(.5,.11,-.48,-.212,-.737,-.2),new THREE.MeshBasicMaterial(nt?{map:nt,color:0xdddddd,toneMapped:false}:{color:0x0b1118}));
 if(nt){const uv=C.sc.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,.18+uv.getY(i)*.64);uv.needsUpdate=true;}C.grp.add(C.sc);   // 導航畫面取中間一段（寬螢幕）
 // 方向盤：上下略平的圓、左右兩輻、中間一片平滑的墊（沒有標誌），兩側各一顆小觸控鍵
 const w=new CM.Buf();const rg=new THREE.TorusGeometry(.185,.02,12,48);rg.scale(1,T0.flat||.86,1);   w.geo(rg,c.rim);   // 跑車：上下壓扁的方向盤
 for(const s of[-1,1]){w.geo(CM.box([s*.07,-.01,.008],[s*.17,-.005,0],.05,.016),c.sp);w.geo(BX(.03,.016,.006,s*.115,.01,.02),L('#3a3d42'));}
 {const pad=new THREE.CylinderGeometry(.07,.07,.03,28);pad.rotateX(Math.PI/2);pad.scale(1.3,.9,1);pad.translate(0,-.01,.012);w.geo(pad,c.sp);w.geo(BX(.06,.004,.004,0,.035,.03),AC);}
 const wm=new THREE.Mesh(w.build(),new THREE.MeshLambertMaterial({vertexColors:true}));C.wheel.add(wm);
 const col=new CM.Buf();col.geo(T(new THREE.CylinderGeometry(.045,.06,.2,14),0,-.03,-.13,Math.PI/2+.1,0,0),L('#1c1d20'));const cm=new THREE.Mesh(col.build(),new THREE.MeshLambertMaterial({vertexColors:true}));
 const wb=new THREE.Group();wb.position.set(0,-.39,-.5);wb.rotation.x=-.38;wb.add(C.wheel,cm);C.grp.add(wb);
 // 跟 HQ 車內一樣：清掉深度後最後畫，車身不會蓋到儀表板
 C.grp.traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.depthTest=true;o.material.depthWrite=true;o.renderOrder=100;o.frustumCulled=false;}});
 const clr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1,0,0,-1,0,0,-1],3)),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 clr.renderOrder=99;clr.frustumCulled=false;clr.onBeforeRender=r=>{r.state.buffers.depth.setMask(true);r.clearDepth();};C.grp.add(clr);
 C.grp.visible=false;VCK.grp.add(C.grp);return C;}
function fckCluster(C,kmh,gear){const g=C.ctx,w=C.ct.width,h=C.ct.height,acc=CKT[C.fam].acc;g.clearRect(0,0,w,h);g.fillStyle='#070a0e';g.fillRect(0,0,w,h);
 g.fillStyle='#f2f6fa';g.textAlign='center';g.textBaseline='middle';g.font='700 '+(h*.62|0)+'px "Barlow Condensed",Arial,sans-serif';g.fillText(String(kmh),w*.5,h*.46);
 g.font='500 '+(h*.13|0)+'px Arial,sans-serif';g.fillStyle='#8aa0b4';g.fillText('km/h',w*.5,h*.86);
 ['P','R','N','D','B'].forEach((q,i)=>{const on=q===gear;g.fillStyle=on?'#ffffff':'#46525e';g.font=(on?'800 ':'600 ')+(h*.16|0)+'px Arial,sans-serif';g.fillText(q,w*.08+i*w*.045,h*.5);});
 g.fillStyle='#26313d';g.fillRect(w*.72,h*.42,w*.2,h*.14);g.fillStyle=acc;g.fillRect(w*.72,h*.42,w*.2*.78,h*.14);g.fillStyle='#8aa0b4';g.font='500 '+(h*.13|0)+'px Arial,sans-serif';g.fillText('78%',w*.82,h*.75);
 g.fillStyle=acc;g.fillRect(w*.3,h*.06,w*.4,3);}
const isF=()=>car&&SPECS[car.userData.type];
{const _s=hqCockpitSync;hqCockpitSync=function(){_s();const on=hqOn(),t=car&&car.userData.type,fam=SPECS[t]?t.split('_')[0]:null;
 for(const f in FCK)FCK[f].grp.visible=false;if(!on||!fam)return;if(!FCK[fam])FCK[fam]=fckBuild(fam);
 if(HQC.ck)HQC.ck.grp.visible=false;FCK[fam].grp.visible=true;};}
{const _u=hqCockpitUpdate;hqCockpitUpdate=function(dt){_u(dt);if(!isF()||!hqOn()){for(const f in FCK)FCK[f].grp.visible=false;return;}
 const fam=car.userData.type.split('_')[0];if(!FCK[fam]||!FCK[fam].grp.visible||(HQC.ck&&HQC.ck.grp.visible))hqCockpitSync();   // 換車後第一次：切到這台的車內
 if(!VCK.grp.visible)return;const C=FCK[fam];if(!C)return;
 C.wheel.rotation.z=VCK.wheel.rotation.z;const k=Math.round(Math.abs(sim.speed||0)*KMH),gear=(Math.abs(sim.speed||0)<.05&&state!=='run')?'P':(sim.gear||'D'),now=performance.now();
 if(now-C.last>180&&(k!==C.kmh||gear!==C.gear)){C.last=now;C.kmh=k;C.gear=gear;fckCluster(C,k,gear);C.ctex.needsUpdate=true;}};}

const COL=[
 {k:'r_lava',n:'熔岩橙',hex:0xd0541c,css:'#d0541c',flop:.55,pearl:0x300800,coat:.95},
 {k:'r_volt',n:'電光藍',hex:0x1d55c8,css:'#1d55c8',flop:.45,pearl:0x020a30,coat:.95},
 {k:'r_liquid',n:'流星銀',hex:0xbfc5cc,css:'#bfc5cc',flop:.35,pearl:0x0a0e18,coat:.95},
 {k:'r_white',n:'星塵白',hex:0xf1f1f3,css:'#f1f1f3',flop:.95,pearl:0x281e3a,coat:.9},
 {k:'r_space',n:'深空黑',hex:0x0d111a,css:'#0d111a',flop:.9,pearl:0x0a1840,coat:1},
 {k:'h_polar',n:'極地青',hex:0x2c8d88,css:'#2c8d88',flop:.5,pearl:0x00201c,coat:.9},
 {k:'h_snow',n:'雪原白',hex:0xeef1f3,css:'#eef1f3',flop:.95,pearl:0x10203a,coat:.9},
 {k:'h_violet',n:'星夜紫',hex:0x45367a,css:'#45367a',flop:.45,pearl:0x100830,coat:.95},
 {k:'h_amber',n:'琥珀金',hex:0xc4922e,css:'#c4922e',flop:.5,pearl:0x281400,coat:.9}];

/* ---------- 登記車款 ---------- */
SPECS.ryusei.c13=1;SPECS.hokushin.c13=1;SPECS.ryusei.sculpt=mkSculpt(SPECS.ryusei);
for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 概念車用小型攝影機後視鏡（buildCarGen 本來的小圓鏡殼）；高畫質的大後視鏡藏進車身裡
{const _m=hqSpecMirror;hqSpecMirror=function(type){if(SPECS[type]&&SPECS[type].noMirHQ)return{xm:.25,yb:.35,z:0};return _m(type);};}
Object.assign(CAR_INT,{ryusei:[-.45,-99,-99,.93,.38,-.6],hokushin:[.0,-1.0,-99,1.45,.38,-1.4]});
Object.assign(F24_CARFAM,{ryusei:'wagon4',hokushin:'suv'});
Object.assign(F24_CARX,{ryusei:{meter:'sport',screen:'small',theme:'red',wheel:{sp:2,r:.17,t:.024,sport:1}},
 hokushin:{meter:'digital',screen:'float',theme:'teal',wheel:{sp:2,r:.18,t:.02,white:1},c:{top:'#e4e1da',top2:'#d9d6ce',face:'#f2f0ea',low:'#c9c5bc',trim:'#b89a6a',door:'#e6e3dc',door2:'#b9b5ac',head:'#ebe8e1',arm:'#d2cec5',sil:'#eef0f2'}}});
Object.assign(HQ_STYLE,{ryusei:'ryoko',hokushin:'blade'});

/* ---------- 發光件的材質（共用一個；顏色＝亮度，每幀跟車燈開關） ---------- */
function c13GlowMat(){if(!C13.glowMat){C13.glowMat=new THREE.MeshBasicMaterial({vertexColors:true,color:0x404244});C13.glowMat.userData.shared=true;}return C13.glowMat;}
/* ---------- makeCar 包一層：發光件網格、流星的薄胎輪子（前後胎寬、後輪距） ---------- */
{const _mk=makeCar;makeCar=function(color,parked,type){const g=_mk(color,parked,type);const S=SPECS[type];if(!S)return g;
 try{const P=CAR_PARTS[type];if(P&&P.glow){const m=new THREE.Mesh(P.glow,c13GlowMat());m.userData.c13glow=1;g.add(m);}
  if(S.lowPro&&g.userData.wheels)for(const piv of g.userData.wheels){const m=piv.children[0];if(!m||!m.isMesh)continue;
   const side=piv.position.x>0?1:-1,seg=Math.round(m.geometry.attributes.position.count/21)-1,rear=piv.position.z<0;
   m.geometry=lowProGeo(side,seg>=24?32:18);if(rear)piv.position.x=side*S.trkR;m.scale.x=(rear?S.twR:S.tw)/.208;}}catch(e){c13Log(e,'make');}
 return g;};}

/* ---------- 車燈開關 → 發光件亮度（關燈＝暗灰色燈條，開燈＝亮） ---------- */
function c13Lights(P){const now=performance.now(),dt=C13.lt?Math.min(.1,(now-C13.lt)/1000):.016;C13.lt=now;
 let on=!!(P&&P.head>0);try{if(L&&L.g19hl&&typeof G19!=='undefined')on=(G19.hl||0)>0;}catch(e){}
 if(window.__C13_LIGHTS!=null)on=!!window.__C13_LIGHTS;   // 測試／造型圖用
 C13.lk+=((on?1:0)-C13.lk)*Math.min(1,dt*6);const k=C13.lk;
 if(C13.glowMat)C13.glowMat.color.setScalar(.25+1.05*k);if(C13.wm)C13.wm.emissive.setScalar(k);}
{const _v=visHeadlight;visHeadlight=function(P){const r=_v.apply(this,arguments);try{c13Lights(P);}catch(e){c13Log(e,'lights');}return r;};}

/* ---------- 車色：兩台各 4 種專屬色＋4 種基本色 ---------- */
const C13_COL={ryusei:['r_lava','r_volt','r_liquid','r_white'],hokushin:['h_polar','h_snow','h_violet','h_amber']};
const C13_STD=['pearl','silver','black','gray','red','blue','mustard','khaki'];   // 原本 8 色
for(const c of COL)if(Object.values(C13_COL).some(a=>a.includes(c.k))&&!CAR_COLORS.some(x=>x.k===c.k))CAR_COLORS.push(c);
function c13Pal(k){return C13_COL[k]?[...C13_COL[k],'pearl','silver','black','red']:C13_STD;}
function c13ColorFix(){const p=c13Pal(settings.car);if(p.includes(settings.carColor))return;settings.carColor=C13_COL[settings.car]?C13_COL[settings.car][0]:'red';persist();try{setPlayerPaint();}catch(e){}}
// 設定頁的車色列（開機時用原本 8 色建好）：補上專屬色的按鈕，依目前的車顯示／隱藏
function c13CswSync(){const box=document.querySelector('.csw');if(!box)return;const p=c13Pal(settings.car);
 for(const k of Object.values(C13_COL).flat())if(!box.querySelector('[data-v="'+k+'"]')){const c=CAR_COLORS.find(x=>x.k===k);if(!c)continue;const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.v=k;b.title=c.n;
  b.innerHTML='<span class="dot"></span><span></span>';b.children[0].style.background=c.css;b.children[1].textContent=c.n;box.appendChild(b);}
 box.querySelectorAll('button').forEach(b=>{b.hidden=!p.includes(b.dataset.v);b.setAttribute('aria-checked',String(b.dataset.v===settings.carColor));});}
function c13SwSync(){const bar=$('uxPickBar');if(!bar)return;const p=c13Pal(settings.car);bar.querySelectorAll('.ux-sw').forEach(b=>{b.hidden=!p.includes(b.dataset.v);});}

/* ---------- 選車資料（物理：原點在重心下方，a、b＝到前後軸的距離） ---------- */
const G13={
 ryusei:{n:'流星 RYUSEI（未來電動超跑）',seats:2,lay:'mr',d:'後驅／電動四驅',m:1820,Iz:2700,a:1.45,b:1.38,h:.41,Fmax:9000,P:300000,grp:[2],
  note:'未來電動超跑：300 kW、重心很低，雪地一踩油門就打滑——一定要很輕的油門，建議選電動四驅。'},
 hokushin:{n:'北辰 HOKUSHIN（雪原探查概念車）',seats:4,lay:'awd',d:'電動四驅',m:2150,Iz:3300,a:1.45,b:1.45,h:.66,Fmax:6500,P:160000,grp:[2,'h'],
  note:'雪原探查概念車：電動四驅、離地高，深雪也過得去；車重 2.15 噸，煞車距離一樣長，彎道放慢。'}};
for(const k in G13){const g=G13[k];GCARS[k]=g;CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;TMASS[k]=g.m;if(!GCAR_ORDER.includes(k))GCAR_ORDER.push(k);}
// 後輪馬達（mr）：2WD 只有後輪；4WD 前輪馬達約 45%（起步 50%）
{const _ds=gameDriveSplit;gameDriveSplit=function(fourWD,kmh){if(VEH.layout==='mr')return fourWD?[kmh<30?.5:.44,.5]:[0,0];return _ds(fourWD,kmh);};}
{const _dl=gameDriveLabel;gameDriveLabel=function(){_dl();try{const G=GCARS[settings.car];const seg=document.querySelector('[data-set="drive"]');if(!G||!seg)return;
  const b4=seg.querySelector('[data-v="4wd"]'),b2=seg.querySelector('[data-v="ff"]'),p=seg.parentNode.querySelector('p');
  if(G.lay==='mr'){b4.textContent='電動四驅（4WD）';b2.textContent='後驅（2WD）';b2.hidden=false;if(p)p.textContent='後輪馬達的電動超跑：兩驅時只有後輪出力，雪地一踩油門車尾就滑——建議選電動四驅，油門要非常輕。';}
  else if(settings.car==='hokushin'){b4.textContent='電動四驅';if(p)p.textContent='這台是電動四驅（前後兩顆馬達自動分配）：起步、爬坡穩，但車重，煞車距離一樣長。';}}catch(e){c13Log(e,'drive label');}};}
{const _sr=startRun;startRun=function(){
  try{if(c13Locked(settings.car))c13Unpick();}catch(e){}   // 退款等原因又上鎖：換回一般車再開始
  const r=_sr.apply(this,arguments);
  try{const lv=LEVELS[levelIdx];if(state==='run'&&!tut&&lv&&!lv.quiz&&VEH.layout==='mr'&&settings.drive!=='4wd')coach('後驅電動超跑：油門非常輕，鬆油門、轉彎時車尾容易滑','warn',3.2,2);}catch(e){}
  return r;};}
// 新手難度：流星的油門再收一點（雪地才開得動）
{const _de=diffEasyInput;diffEasyInput=function(dt,inp){const o=_de(dt,inp);if(VEH.type==='ryusei')o.thr*=.6;return o;};}

/* ---------- 聲音：純電動 ---------- */
Object.assign(G24_CARSND,{ryusei:'hybrid',hokushin:'hybrid'});
Object.assign(G24_CARX,{ryusei:{pa:[1,1,1,1],po:[0,0,0,0],pw:.3,pd:1.1,vK:20,tK:3000,max:5200,idle:980,jit:.01,ins:.4,nF:1300,nQ:1,nA:.001,nD:.5,evP:.9,pitch:1,saw:.3,sin:.5,sub:.2,bright:.8,q:.8,exh:.8},
 hokushin:{pa:[1,1,1,1],po:[0,0,0,0],pw:.3,pd:1.1,vK:20,tK:3000,max:5200,idle:980,jit:.01,ins:.55,nF:1100,nQ:1,nA:.001,nD:.5,evP:.75,pitch:1,saw:.3,sin:.5,sub:.2,bright:.8,q:.8,exh:.8}});
Object.assign(G24_VOX,{ryusei:{f1:700,f2:1750,q1:2.6,q2:2.6,h1:2.4,h2:.6,loud:1.2},hokushin:{f1:600,f2:1500,q1:2.4,q2:2.4,h1:2.4,h2:.6,loud:1.1}});
const C13_BEV={ryusei:{ev:.007,f0:150,fv:38,fut:1},hokushin:{ev:.005,f0:120,fv:30,fut:0}};
// 流星的聲浪：低音正弦＋五度三角波（微微走音）→ 低通 → 引擎匯流排後段（s13ed），只在加速時出現
function c13FutBuild(ctx,P){if(P.c13f)return P.c13f;const o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();
 o1.type='sine';o2.type='triangle';o2.detune.value=4;lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.4;g.gain.value=0;
 const g2=ctx.createGain();g2.gain.value=.45;o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(lp);lp.connect(P.s13ed||P.eg);o1.start();o2.start();
 return P.c13f={o1,o2,g,lp};}
{const _fd=fxDrive;fxDrive=function(dt){const B=C13_BEV[VEH.type];if(B){G24A.engOn=true;G24A.offT=0;G24A.stT=0;}   // 沒有引擎：不會「啟動引擎」那一下
 _fd(dt);const ctx=audio.ctx,P=FXA.parts;if(!ctx||!P||!P.s13ok)return;
 try{const t=ctx.currentTime,set=(prm,val,tc)=>{prm.cancelScheduledValues(t);prm.setTargetAtTime(val,t,tc);};
  if(!B){if(P.c13f)set(P.c13f.g.gain,0,.1);return;}
  const cv=g24Snd(),c=sim,run=state==='run',pz=state==='pause'?0:1,v=Math.abs(c.u||0),thr=run?(c.thr||0):0,ck=VIEW.cockpit?cv.ins:0;
  set(P.eg.gain,0,.05);   // 純電動：引擎聲完全關掉
  const acc=run&&pz?Math.pow(thr,1.2)*clamp((v+1)/8,.15,1):0;   // 低速幾乎沒有馬達聲，只剩胎噪
  set(P.g24ev.frequency,B.f0+v*B.fv,.06);set(P.g24evg.gain,acc*B.ev*(1-.5*ck)+(run&&pz?.0005*clamp(v/12,0,1):0),.15);set(P.s13evf.frequency,(520+v*26)*(1-.3*ck),.2);
  if(B.fut){const F=c13FutBuild(ctx,P),f=70+v*5.5,a=run&&pz?Math.pow(thr,1.5)*clamp(v/6,0,1)*.05*(1-.4*ck):0;
   set(F.o1.frequency,f,.08);set(F.o2.frequency,f*1.4983,.08);set(F.lp.frequency,(500+v*14+thr*300)*(1-.3*ck),.15);set(F.g.gain,a,.18);}
  else if(P.c13f)set(P.c13f.g.gain,0,.1);}catch(e){c13Log(e,'snd');}};}

/* ---------- 完整版才能開（App；網頁版、測試頁全部解鎖，同 [IAP]） ---------- */
function c13Locked(k){return C13.paid.has(k)&&typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;}
{const _s=gameSelectCar;gameSelectCar=function(k){if(c13Locked(k)){try{gameSfx('tap');}catch(e){}try{iapOpen();}catch(e){c13Log(e,'iap open');}return;}
  const r=_s.apply(this,arguments);try{c13ColorFix();gameCarsSync();}catch(e){c13Log(e,'select');}return r;};}
function c13Marks(){const lk=typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;
 for(const b of document.querySelectorAll('.gm-car')){const k=b.dataset.v;if(!C13.paid.has(k))continue;b.classList.add('c13-car');
  b.classList.toggle('iap-locked',lk);let i=b.querySelector('.iap-lk');if(lk&&!i){i=gameEl('span','iap-lk','',b);i.setAttribute('aria-label','需要解鎖完整版');i.title='需要解鎖完整版';}else if(!lk&&i)i.remove();
  let f=b.querySelector('.c13-full');if(!f){f=gameEl('span','c13-full','',b);f.textContent='完整版';}f.hidden=!lk;}
 const el=$('gmCarPick');if(el){let n=el.querySelector('.c13-note');if(!n){const le=el.querySelector('.gm-pick-lede');if(le){n=gameEl('p','lede c13-note',null,null);n.textContent='流星、北辰是未來概念車，屬於完整版。';le.after(n);}}if(n)n.hidden=!lk;}}
{const _r=iapRefresh;iapRefresh=function(){const r=_r.apply(this,arguments);try{c13Marks();if(c13Locked(settings.car))c13Unpick();}catch(e){c13Log(e,'iap marks');}return r;};}
// 沒買卻選著概念車（開機讀到存檔、退款）：換回小型休旅（開機時關卡還沒建好，不走 gameSelectCar 的重設）
function c13Unpick(){settings.car='yaris';if(!C13_STD.includes(settings.carColor))settings.carColor='red';persist();applyCar('yaris');try{ensurePlayerCar();setPlayerPaint();}catch(e){}try{gameCarsSync();}catch(e){}}
{const _rw=iapRows;iapRows=function(){const R=_rw.apply(this,arguments);try{const i=R.findIndex(r=>r[0]==='大補帖');R.splice(i<0?R.length:i,0,['未來概念車',0,C13.paid.size,'台',[]]);}catch(e){}return R;};}
// 已經建好的車款格（設定頁開機時建的）補上新車卡片
function c13Cards(){for(const grid of document.querySelectorAll('.gm-cgrid'))for(const k of C13.paid){if(grid.querySelector('.gm-car[data-v="'+k+'"]'))continue;const G=GCARS[k],b=gameEl('button','gm-car',null,grid);b.type='button';b.dataset.v=k;b.setAttribute('role','radio');
  b.innerHTML=gameCarImgTag('gm-cimg')+'<b></b><span class="gm-cmeta"></span><span class="gm-cnote"></span>';b.querySelector('b').textContent=G.n;b.querySelector('.gm-cmeta').textContent=G.seats+' 人座 · '+G.d;b.querySelector('.gm-cnote').textContent=G.note;
  const im=b.querySelector('img');if(im)im.src=gameCarImg(k);b.addEventListener('click',()=>gameSelectCar(k));}}
{const _us=uxPickSync;uxPickSync=function(){const r=_us.apply(this,arguments);try{c13SwSync();}catch(e){}return r;};}
{const _cs=gameCarsSync;gameCarsSync=function(){try{c13Cards();}catch(e){c13Log(e,'cards');}const r=_cs.apply(this,arguments);try{c13Marks();c13CswSync();c13SwSync();}catch(e){c13Log(e,'sync');}return r;};}
{const st=document.createElement('style');st.id='c13css';st.textContent='.gm-car.c13-car{position:relative}.gm-car .c13-full{position:absolute;top:6px;left:6px;padding:1px 8px;border-radius:999px;background:rgba(255,209,0,.92);color:#0b131b;font:800 11.5px/1.6 var(--body,sans-serif)}'+
 '.gm-car.iap-locked .gm-cimg{opacity:.75}.c13-note{margin-top:-4px!important;font-size:13.5px!important;color:var(--u-y,#ffd100)!important}';document.head.appendChild(st);}

/* ---------- 開機時：存檔裡的新車／新車色（原本的檢查在這段之前，那時還不認得） ---------- */
try{const s0=JSON.parse(localStorage.getItem('snowdojo.settings')||'null');if(s0){let ch=false;
  if(C13.paid.has(s0.car)&&settings.car!==s0.car){settings.car=s0.car;ch=true;}
  if(CAR_COLORS.some(c=>c.k===s0.carColor)&&settings.carColor!==s0.carColor&&c13Pal(settings.car).includes(s0.carColor)){settings.carColor=s0.carColor;ch=true;}
  if(ch){applyCar(settings.car);try{ensurePlayerCar();}catch(e){}try{setPlayerPaint();}catch(e){}}}}catch(e){c13Log(e,'restore');}
try{gameCarsSync();}catch(e){}
try{Object.assign(window.__dojo||{},{C13,c13Locked,c13Pal});}catch(e){}
})();
Object.assign(GCAR_IMG,{ryusei:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeAAAAEsCAMAAAAsIJBoAAABIFBMVEUXGBonKCoUFRdra2wZGhtbXlv3+fqqq61jY2SXqqJiXF3K192Zn6WyybaZn6WyTExMNzh/ISEHW1sRE1v1ZV1cMjRsjXeTRUVubqFtm516nIbT2uD/CQA8T0WRPT60u8O1zM+9zM6ossD/qqo5PEEzRDxuNjZBQD55foG9xM3c4eZ5fIB/f/99goa7w80zOkI5PUE+QUNqPkCuruUAAP8+QEIA/wAA//9IP0N/fz9+gYWrPTy4XFyMT061vsQAAACkqrIVFhirsrslKCyco6tmaGoAAAALCw2QlZqFiY6xucMwNDlFSlAAAABydXhRVVmUm6N7g4t0e4S7w8/5+/waHSHP2eY8QknDytLa5fRTWmNbYmk2PEMdISTM09rk6e+kIPBFAAAAYHRSTlOeEmIJ1fQHDWDlm/2f/2UU6gMDBg+d/2END/pjAe9UmyTz7gWY/3T/V5ajlgJeU3nOtpwGAXoBAf8EvfWK5FcA/v7+/v7+Lf7+/v7+/k/+/v7+/v7+/v7+/v7+/v7+/v5HkImVAAAqd0lEQVR42u2dB0MjV5L4FQgDEzxre322N9je271Nt3vxn4M6ok50EqIbSS2+/7e4qnrvdb8OEjADeMRU3S0MoGFk/VT1Kr/RjOVFy4hfAgbMwoBZGDALA2ZhwCwMmIUBM2AWBszCgFkYMAsDZmHALAyYAbMwYBYGzMKAWRgwCwNmYcAsDJgBszBgFgbMwoBZGDALA2ZhwAyYhQGzMGAWBszCgFkYMAsDZsAsDJiFAbMwYBYGzMKAWRgwCwNmwCwMmIUBszBgFgbMwoBZGDADZmHALAyYhQGzMGAWBszCgBkwCwNmYcAsDJiFAbMwYBYGzMKAGTALA2ZhwCwMmIUBszBgFgbMgFkYMAsDZmHALAyYhQGzMGAWBsyAWRgwCwNmYcAsDJiFAbMwYAbMwoBZGDALA2ZhwCwMmIUBM2AWBszCgFkYMAsDZmHALAz4EeW/TyZjBvyC5TvTNI9Gk/GYAb9MGZtSRpMJfT1mwC9KJuZciEmqfKm4j2fTXzDgl+CnmGZV2bVUcCTrSjz+xRe/YMCHbaERbyhEUj6CQ3ky/u0XX//jJ86ZAd8NeGQK62yaS7sn73/5y3/67RdffLKcGfB9EI8noyNTk6Wy2JX60yfL+fME/NWXIF89kPJkMhK+dA27xlxVezj/mgE/uXw5BbdoOr2LOjxo/OVdqoyR0vgCaNeclw3mNuevNc7TXzPgJ+E6Pekg+uorwEQy1qSvzl/dA7fZt9tVw/k9cP7tP3zx9c/K+cUC1sAi0H/5l9+PQI6OwkE5Aq8YpMHeh/3lYPwEMibrfdTjbAvX+/379/9+/g8/G+cXCnisjk2wpP+62RQkG5Ie3PZ3VRCk4W5bBTAKX82m0+kYEiAok/ptNNbMdu2H0S+NQI6Pz4Hz1y3Oz3A+v0jAeNhOzt08dtfuOoEXt9AID+AtCu0B7R/bqN0Cdo81wTyaIuz6J4i54aziZ/HWKqL/Gb4XnBt9HqN5YMAPoUt4j/PUcVIU38+QNIBWOtwWIhs1IjhLXR5gTagB6gmFx/ML9e+eIOlpi/NR7YMBY/xn4Hcg5ygCu/3Lf0fOIpHyhJWM0Qu0zRejJHMkXg/F93zADJzXK4W5uFuGzHmj+EUSVsulWbx58+7djycgzRusx3kutRlVWfxm+VuAM7xfVCXjcsyA74EXbHOq8BJhn+g2krvrFWEuinthHuKrtNveRMnadeMsPXvz5s+/+lUb9Inm5Y0kZ90syPCqccRluYoB78F7HDuB4eiENcB5jh+VNt+b8h5VlqkOUM1o5eaZD6B/IM4S7rjhPCZVlUUpLdm5bAVbIwa8F29mBIEjZABwlrdU+SG6vNdgC9AYGYUAOo4z/+wMOP/440ljtsciqjrSzTY52y2+5oQBD+c0hGcVBIFlGIZOuK/BrT+DKsO53D2Vh4/pOyArhUbQm2IN6mz87oc///309EtZVt4TVdVyyYB3BEagvcEiQMKWJKwdwoOApbixqzS5714Xm+bbyr8K7yHIGdU59gwr+OmHH96dno6EBaaoqsnBXEzagMcMeBDv5b/lQUl8SYm7NnovYJL1GiF3Yyj9nFXS/drexxkogy6nwaLMhQKf0jM+PZ1Ov+pWMRjwTrwXv88X1wsQSbitwoOAcx3wWslqpeW77AfLTm3erLIQPaxNcPbm3el/zGrK3YLkiL3ovm91MYqDa+KrCEsjLVV4CHCuA143strACfoBaO9SZvKV53N/EeBzRMpClU86kDlM6qvvaA14r8tSJ9xV4S5gjW+s4U021bIdwzwW4M0S016rwKKnR8/zjaKsaTInOgZ8q/T65hqlXOhG+t6AG/3F3NSuzpydPNVHlf3YATn3XNd3lI9gIWh8rlYNmQEPysUoLwXe69eLRe8U7gDOFeB8AHCN9y4VVkGv3mm5S5Ebj3vtIFEgKwQhS8oIeSwqJAy4q77r4EbyvX5dLna4WbWXtQewjncAMGSqQoqcsByRhOYSH7xsS9Vm3lPiyPUMxVcTgnz27qkIjw7ZuTr2rhXeGvC+Q1gB1vnmiDcK2/nCSiNbREmyWsFjNLGXA1JVVZdxizN8EQ0RFpTffPs0ZvrTBnyy0/sYg3V2r29vrhsNfr0H8F4TDdrbzSdBYCPINg6YxjfZmMvlPRhXm1UC5eiVl8VYsIzj3Ah2EDaCs+9mJ58X4DFk8mx7tNO5AutMUqtwH3AdJ2lcu4BXLeMsFHhDOqtC41UXMKjwDsI1Y+K7cgROyLABQofSao7VQ2yQWGffPoUzPfqkJ0YwdtzhXPk3V22+EvA+Lxro5h1ZbXp4l3YETFck60EN3q3COuMwh3i8TdJxoDqdGgN4kfCbp1Dh0ac882VCyeVoOPRdSLwPAyx1NxayAy94UqtahgHvU2HJ2DaLoEanPkueHcDq29nFZ3YGTyaXfb7oXP3Guar5dk30AGA9DFbZjdiN4wG8VYjFBQ3wahhwUtwF2Fyujbukrce+OfrHz86LnrST79Pxt/CU3WsN73CYZAwB1rJXoL3roocXinyUir4bcJTsVWFw2pI0sLpAZaG6D5i+Su3/8/Xjx0qfepjUZN+np/9MyI+DqyG+u30srweY8No9vIVquRsCnET3VmH4XaEPz6Flf2u8OuLWMexE/++7X392cfDEpIz8KbkfJz+++n3tXO0H3FJgvxsbDeLVEN4NuH0K1wc4/nm+LGIrMPqOFDwhD/4vTRvGmpPlQDD3f18I4P+BLaan9P9aa9pwrHQ5VRXUd2/O1mCdb2/2Ad4ZJD0Ab5TcA3DjSGtwSXnBOAcDgRA+H9XpmbYstRB4nskvZ+NDB3zy41C+Bopmp33QJ999S1Z5+t27d28gvnAT56qjvruO4J4PrSU2ojvwCn4ifbVHg6OqZmrKT3NzGVEuwxDZKQWa+Em8nhBU4xZeaDzJwslhAz6RNVDsWnlVC/WjNb3jnceOp6C4qQe0siS77uO9jwL7D8arGMt8B0TFSf8tELZVuAqjdZ5SLdpSfCVhBEhPyNMkrZXYMRzq3s7iVwfsZElgp///hzdn9N+kjh74z4ae4nd/Ax1WiisxT/8EcCGIdOAVC7JsMaC+DeBdCox5yg/BKwATY/mHpPPTqFJs7TCJfUeorFFnlxVgQ/AVeH0h1I0vDDUezKn4yQED/g4//Pj3v7wutwBjW9btU7JLzkFL+v35+Sulw6d/f/MmNURlPLDgpfA9+JsA9KqDeUCBf9dysRrzPIz3Dr5dUT+IorBma1g1Sr1+IBVYONCpVFLRAZbjsAWBrbXaJw0+TBMNwevs3Z//soXiwI3kuwg6nog6h2IYznr1p/PMA70NiBo8PHCgBVX0QpSEuWegf9qhwJp/9SC8O/iSOkcwY4QVJ41tNz3VHMHi/HXovw1mpKQhSNxY6DGpspyuiQ8U8JTwlsjj9qZDuJPQkYcRCKUT4SUAzItF6TjBoumGAMzb690nsKbATZUQagoPwRsNscWDOES2ph0l+R62inCbbxwn1O8Bvzx6D6FYnEtb7df/yYdoognv78rr7XXDRAFu53o6mOXAWIaUSR0WulG3hDK39LenwE2Ccv0wvNGQ3iLbpQl1+9xrbLK1X0SAi3wzV9h0tOo4LxyGQDjzNQHrfYCAwbV6d7YoFyUdvlLnasD9bJ7qZ9FyA8IrSQ2jxVjpMlEerAQ3E2frzcPwanxrtLUrVevtXXDV+QvOlOflbqiGkpbwvxB0GMx03OCl0/n84ACfzqZn+MqDmRWIia8GWOYAdiXhlaKI+QQ6l9uMRcvLUJlhL14YI90HuCZcm+RVy5W6D1vFF2I84ot9QFpDH6gxEM4b/UXAh6bB0/+YvTPqTlEgLBADX2WiLauVpB0stChH2xEOSReysNeBBPw7GQPXvdB50cG7DItVP+rp040ILbBtTPID0Fp1FIgK7K9sMADaoCh18kQJjKllmcBLgKeHBRie7BvRPtgiLBR4UccQehZ+sNZSq7LI92GOQIcsWyQ0/aXsBgL288QeaNZI9gGmCMgWmQswyR/AVjt38PQ1PD9ZzqUCtwmvY+wwQftMfI+/mh1SLno6+/aNFTSv/ULY6W2twEN1lqFiS8tcq9YIp4ZcH9v4EEP4V8TXz1adyAiapHbkLQRbqCZtUM/AhrejW+MD2Mq3GhR63QoNhy2mg+WAsBkKI42IfcEXjuDxAQH+59l3Z0ErrSMIl2U7SGpmPfdosWLbyo4YNeTWS6zyQr67We7S3qHEFLKtKOHYMsnGnb6y+nmr8iurCp5fenEo+c7NsNiESpGpk5ZaSzLB9/gJjuCnAwzHyVnnIBXeUIdvQ3UQcfsX6MYYT11MeLbz+kK/QYO9rOjipf7XvgYTW+pwjVw/tQLtvXd3HCTeaJ1gQKsqZIaVR+g224h3E1KMFMrkNZ3C2Fsi8lvJ9IBadk6+nZ71TtGWw9vxryTkfe5Wy3VWjIOukkvGrt2Ni9Bz1gBrcMMCTkM4bvVj4+4jF4M8L87gkZ7RVd46/5gH6dpebpApNBTYZKHtKMJuMziHwUajyPzl+eyAuiqns786Q8m7lontA+7SHcruqm9qkGsLrv1rru44RyIPJUq8dYiLVtkOV1mqLL1xX7jwLKDZGX7JOoH3pDeovOKcCMBAh8B3DiYijuQZDITxaUUSMMlx8uqAAIOB9vuvU4/voOwgLCA6stRmqPkehbmb27YCt4l6JdcGMHyAhHJVbda+qN9CvT3P0/t6yoaBv8TN4IyN8fko+6PVDgTf3LMS0yT9tee2LwHPK6wmwykcJcc14CSZHhDg09kbgWkH4WHHc2/nIYUcTblNFMydoahY/WOhVF7Z47xK6lacCDVXlvjo30/wEF6a0X3d5DSB2FbUlmTYLGwtOMXoNMllPhDfWp49D4vlfBklAHgj+C5d+Gv41oO/d1wr8Pn4kM7gKaaduoharpI1SKXN3Grj9QdFpD5kogMcr1rlczPMHMuL6/abRNGFCJeqU8LcQ3BlU+gyD+8dAwHZONTu6mjNrdGiNNFoYLkYAUP+ys1M25d/I0mTDQboQL0GnDyNhX4iwKezd57XCXbkn4JO4NRKMw7Brs+8ZlBfZm+zpp9dZrhwGNOgf5n+jmfhwGbgZKu6ywpcKlin4DSVLKDrJ+paleIebMUpgqdEPO+ONM0bMSm/7FshJTjs+dq3FeDQg30dK3QCEfAxIj4GBX6a8cKnAvxGB9yzuDXdspY25Q5sKPmr1shYE1GN0TRbHH1YgPKoDUQ1Rxn+ekU+FURCqaV5UxbQBdfWXiUYJGXOveCq7T2e3SOsSYb1Xwew4nE7n0deIQGbmRfOTbDRsAgRwCZEGBV4fDiA//MXuwAT4iZ3SZktkjr/MSyGr9PNsbzk6L8skGVGWj1KpWRhuut3CCSEoeLqSbrKFQ8coJv4Bk6HBYvdZ0WHruyqinYDnps5Fngt144KUm3bS2yPACdGMg/jBMoPYLhdBIwH+PH4oAbAp6hDzk7HSc9cXtc1Jgl5UJcDA7s9gKzUzd3mnNp/sAgsGbcdPOKqH+5xZu34PcZeugjYnQ+RlZ8wP5WnkZ0sxf7CPA49dLLsNIa+eAMCLAF47ZIGP5ECPw1gDJKkiu1G3AXcgdw11liWMaxOqqQPQqeMhBslbubA+n0Xd7I1nC5dOgzMef8MFp9NG/NTmQ/pKvn9lRf5BXyOPXvjGVm4cu1lpdzvp8liPSHgP/m+1he6g7E00dfXbcYDiKmzsrbp6sDeG2RZVMoxmtZV674dGDvhtumihPOei6XUOETAvosuli1dqzXGwZERRYbhVvMkgcAMvKw1mukncqGfCvCXs79iV2jqOHcxpjO4S7iLmEaolbqLlp8a8P4Yuj3g9QFs+3ZZz2N4ybzrQcO8K5UFjyLMP2arCr+SbnXswaHtxcAX3fakWNoVLRHAeHp6YEtYjmUuoo14gDaocQdw6zAWkGU7CDTt3VJf5rbTldmq0N1vXHO4Ot/5Bbvhyj6iuBcg1RtcEHAc22a4VD90/Xgzd73EwKPYnEdJRYBJzmcHZaJnU3CGUk+rDtWvX09BkHH3IC41wIuaLuJFwgrwMJ59iPdrrqx2yJkSx3H2whUCxhih6vGvSHXYCRUR5jb4yirIRnudxIaHJhsAx/jlMaVN3b8i4OkhAfbaxSHs4N9RTBDpRtEQvyX91QGXdbde0wot+uaH9fdhKjxwzsqiZXoPuiDhXIdLgI9EKgsAJ3Fioo+lflIUVRL5fkVvinmUbSp4G5AC+387QbqHsoTldPbKd3aWioYwOI4w1k1ILAAPOGFdvk0Vx2n4GM69ZuoHfeQ03Qm3nyvd9AGbYnUS6OZxHIk6v/zJCuKjMCK+CNgvKoqDE+ixJhP96r8dCODp7Dztz7XfwZhq98FCS2zpeS7lb4t+n6AbJLUWgO/z7qggZVj3dJLbcPt4Mz9q2+eGLwJ2oVK4sc0IvKhoIxcdVqbga86THL7hQskxht+cn89OXtmjwwA8nr3ydiwvuB/kRWOegWa5WLRoL7p823Sb0b3WL9fUNvWszjO7k64/WOeAFDi50fO5FiMJvHZ0jBEufF7a4p+zkCcUsZYqE7JaEeBY5Ffj89+Y88lBAJ6CgTasHfHk3YxliNxLdXTqEk3fMR3vA4jSTl9I8zQ8q988tY/uMFxMnfpr84iyGvRRHb8E2AUFPoYEt2l7otC5Jg2OiqV4P5gu6jSUlNHieDFmxM2DADxF/a3rgvfV5LvdoqEqhND5nYi6Q9b1rPVwe83D4Ga0jck9OlIK3L4xB1NUMYwzAmBs+AqTDL4BMVOYQk4azbQZRwQYfh0OtZD6Xx4A4NPZnxyx3A3PTIhn7gv5bre3B5icswaRXiLWLXU/caG11zwUrk4XATfdzu0NpAA4RsBwBmOLjm8t3CiC9Tsbv1x4LnbwQDO8HQLfsE5wTg4gTJrO/uao0TDpAG/LeyvynWHNIF/V3harpopYjWb67Y0nqm/eqyfP70u1DVeyJRleIwzTh6jAboLdlITXi0xoyU3sNF8bZWnkmwg02Q5hqKUOr55iDdpjA57O3slOKekUyUkGoceW9VDGOwDXx69Rz83jtk/VLJms6rEuapJyZHePo94LjuEM4PV972649Z482Yihtv8fSf+KvqBKPj4ENLiyc6s0VhWUkaB7c+kv1pvMKkvP9eCxBbRlCvfs6EnU95EBn0CdP5DNcHVQK1PH6PwOhZ93Qd4FWONLkx8uNtGRCsk9OZKxOosbvNCr7D1Qd/U1W7HON0bA6FrRGYrX0hJfKOcj4Hi9gfZJaAPKQzx13cxdQlNQEIFKl/CUMZ9pQTobZHQ5m336gCEPc45VG+PNu3MX+oytRZOj2C4axsaH67GuwGK9BQ1Wx2L2VmaCwz9G0R9DNJLNgdw6beOaqNLce9LVmknkcSA1uElFH4nqfoIzC/Cmg3O38BKsLs1NeAYQI61KYwM/d2Ps+zt/N5080aWUjw/4ZHZyDi3+jpyUw1ys71mlWOgMH4BxIHPIrdjlIYQ1vqngi20TSWFru4ykGr8PC+hr9TPN5aoBa97Y3UduW3NbCixN9FE3mzVHC437GrB5shCDwVAn9D18fn7pQIITjmf4i7PZ4VwQfTL71ZnpBR5OYsCrKvZtoL/jlLSa44YY0+G8uJvxvnCpJL6pJfYiiBhDLoptCOOASAGTn1mmlLjZiRHTvoTc9+/2qHJNdaUDp+MFJ8u0e3ix4YoA2zjDEIqugHme+h5qcmiUnk0+tD1qNkh98oBPTn51dZ2A9xhDA3nmyUwH9lXAl+niWu6n0xhr6IYY70R8c1VisgIGRogvNT/D0PxSu2lBXqsuRqzbIIVDJka+dnNtgqG8gTqgv65rmr1ktE0+NPzdROSuKlLgpRF7Pv0pscp85aAPPZmND0WD4fz9Cyw4CtYQIcReexgr9SDlY5Q3WMvFD8DY6qqxtWeItE14e3V1C3DTgPZewDayiia72r3JdM/Ne0G4DVIY9VgFU0Mmue8vx3JErEsXAXfgwj+5inGFDrw1xNCZbQsLvUiMXFiauATvABV4PD4UEz09OXmT3l7hDisvqaDdvB36UoMUnMeK8fU2QD+7rcbWnYjxQeUVAk69wMK9CNg9boddvjgUQvfZvB8gLA6OPt/efVmdI3cAbgswPI8ioX8NJE7LXAAGDd4IC22Flmiknttr14ueSYEfCfDJ7C+3aRRZxLj0QY2zbsmGzkBrS4yxal9Sp8YiqBeiD6lxrwXHwor/Fsb5trS3RmaQqoG+VRj4CuWMNR7EmSoP+LUyDtLFgey4K4KvOyRmrbjr9jsJtgTg+Qx32sFMIRzDhh8uZBfmPMoxTTl6Dr6PBvj89iqFd2xsIeIrC7zLVWoNME6D61vFeEH5rqDVD9dG3DuIt7eYOPH8beBBQ5uo3tidqYKWFkfRGs/h+jqdrLG2WV9342FxdwsNgcLmuly55OBb4sFB2CscB15uoOQ0D8t1WK6kBvt4Oj+PAj8OYCgw5Il/C7prLxPvWppqe+OmQ6baKGvGW8W4VYjfo8Q32PGx8I1bxXcp+cLEnswS1q3JplJh2pOAuonGUztOM0kXF4TvhLuPLlxrCb89y5pkiYIr9Bqny6LKXkGg5JbhphTFxSr3ouc6gR8LMAzzg01K4IAs4L8rCUiNtzi2kRlWn7HvbOVxLEx1WS6CzvKhHZCpadbwbxd+LuxzITMcdqRGuqPmSA7DP0LSw60dYMG3dog7szCuq3vK96CLj8+aKFtVhXRTkmBzbAh67lnLiADP7TzFyqH9PAr8KIBBgY2U8klJAk7tEjfal8JUx+FyBc3JHVONjK3yVoVOoMbldq8a14yp4O94oMDgX2Guj/jSgStL7rBkQyY+cGtDSHshdTdYpaDiWAtw3Tr3+AC4eVaXJcGe1HD1swKanxM8hV3b8ObrEseDoYBEfJ9rze/oUeYYPINeP/BgcGiuwqUyiXejTHXopt1qErlcwY1kjGpcYohsBXdYanoElIPAQOPob2QLf6oA0s3rCrU6SdgWiz81eI3uDWJUivxhcFvdsyJnGVEkDJ050XxthTDl5rsFFSe+Gh8Q4DfwgpPNg1Jw6sKwFV4rAwNWwuO68e1N2m/vwIySpdolMZEJmetSL/jKClCLMuW6cbA6xKUqER24kC1aun6i2cZltJJ7IQta/9uCN8DzYXIX3KPOuDCGwmuw35Qd92LBdzo7GMBgoJ2UXitIYGELrJEltG0XTad/I47j0hqo6ANjb7EV+ytvqGlWZLq0JQ+9zSz4e8A1SnArqOQLumvHLcBgpleR2LGTJDXgjxWYMYnvhDsaXV5MRs2Ukkkr7uAWw1gslE1E892z8f14wNMT2MYhDjjfUbMFaV5UwlTb0lRfXS+QV29CBPpnSu32MqxKlPoaS9kU19hpD807rtCRfAs8fc2WBptuDoQL4Wcl2hS92pbwgXD9/XDnIygMXZBMZP0BnlllyxvjN+T/2c/M9+MBwzC/4QkFbg0yQJOZSP9DCZTyH1e3W8O2u141lf0C7ZZYsZ6/swaPCItpRdwt5sMaItpMhPrr5jYCXjUvdOR7bpUIK203CzQ+SnPvCffyUiC+HB2Rc09Lk8Kw0/fx6vn4fjRg6WEhYK/jFTkZ6lhlJkBweyW9aoyc2jVh+CJzrWYuads0tncal+kLqhZA7p7GMk3oavNxZm/lNUlDG5aggTvjbqgMkfQIJ48N9wjgXiJbhVcyHolHhUWoIw7/9dXsGWX00Qb6f4OHRS502nd8U8gmRlJLhaW+NaDbv53kgrkVL8rkYGjd+tyZG8LmKgEYjrJkXi2p2Q2ygGHux8t50gA2oWpTYMmOTIgZ9QAfPxBuWsNNdsBt5EKTGUGmKK4BHEavprNDAowhMLmjWVzAFebdDAVoZyrmSGBnSRxIrxoYx009AktEJQzNBq3O5+7yxxowlKZC0fg0D7GWvsYBkkj1NsFYpoctFMto49L9guHqQwDfE+7osi0XXYGbNBGy6NYKN9Hm9+PZM9rnjwd8OjtzRKLAj/CWiszpZygEXwuHrmQe8yqI7SpRxzGiXGzXq8DqL9rRPG4ZaXmQjpIJjqqgwWrfW5uFl1dzOWedgjLbrpFE8Qb8PHEIr/WNcvLz8YPhatKHO4BXMgZVnoyEPDfejwWMuxpEZiCTDaRRX40FZ8/Govy8knlMMNXw2qdWfY/UIjV2znaCJYAEJZWdMHpeQV6SDuCl8Jk9H/pPfVsaaAOcrhA2SOabOFkubbTRUOppCCdybVGyA/C94E4uL+/JVyCeabfjHhBg4Hvsi4RBFql762H3ozPQoOFvMHASecxFY6pdRy3OWhg7CS9ElR87dSCU9CPbFXcoyLlbmLQHx0oAhvHq0IzgTYaPooaaEFujREvtsSDr7qQb596Hwd3Nd/Yzy0cCPhcK7Gbrxk2ssKljIJnsrcmuYvFWBcfSq6YLNgZ3LMC3SpHWLgXfDDolbLHLM1LJ39jJw0ysKAo9WI+QgDWPgffKDcEXq1aunKNHuLuDpo63/CC4nyzejwT87eyVStLroR6k14fUGC8xpwV+FQbHrjTVVlRVKw/6LYe25mMVQgTRV1t0tHAJVrauKAUd1tnnAjZWxUYhDLQLx6/h0e66xIU3G6QJXcUVIQ/yJc3dC3e+B+4njPejnaz/ddx0F9Zy/P0xqM6gGotUtVBjlce8BhxhbFia56ysNlSOr6QEhlhlFucJudDLpMnsxxCJGwkZaB9+E+woop8VMT0dMWQNy04wAj6GlvhOavluuBAL7aH7KeN9hETHq4gYYxW2EnyXx1fbs2/+UC3Dtd9XY6tRY7NKvFvlVUNuGd8RYhOWWKK1releXS0U3xgKwbjYJCwaAIXjI2AzTNMot3BHkXCo86giwMcScC/NUaeW98Hdp7qfOt7HKDZc2riPAiK9jS0uBQLAV1ev335zbIMa516/lc5KY0xVk6m244XUUKjwQlADJQQgAQ0wDrhWW7F25XZriQojjqhgt3EochxN8jl2EnDywLlKfMuLVB7YztdCg13i2wGMcNOPhLvbdZ69GMDT6RHeCUbFV7xwAlfHAK+329u3Z8eoxq43dBpTqtpcxms4jn2lqTcluVHYjAydEqDOC0xubReyEQS7L9ysmFPLRqTziFx4b4DvtfEsvym8VznZaJdO3xbgBi6mtuMPhHu/wOjgNXg2wjNxE4pLCMDBMhHw2duzM1Tj3+BpjNmsfv4jAwMKeQ/YDgZn5/XVXgl8T/B1wZhv8Ha4sNUcE0IZrordyotrxYZsVpaFAnDcAKYWqkeAewDK+1iAJ0C2KsSMAZpYuwCN3L795pu3P93e/gQOF3YlDapxCqs4oSmgBCpuEGCf1i7Aqa/4glIW+Iaydb5LWBAI47fQxLhsvjmvMqXBschmiRxGej+4k4NX3scCPD6isnaE47DiDsfXdAijEgOxt4VIcfXUmFJTcbLJ4UFlaVEq0mp5VhRHlWIVsJ+L5imY6YmWlRnZ7b6JgpZC4oqTZmGkneEAEFaE4yTpxLmDcGt3efICbPMjNt2NqHEBHFvQFPz8h9eE5vX27RmkoF4XKjxuq7FssgocyEN4Mii+7enwdWCk9YXCeHqCDw1ONGwU05zhDaZXNnABtF1pfdGQsCwUYNEj+yhwD4nuIwGeiNk+Kq+jpQ5rLXx9qwHuqLEqJQXbMlvhFQg+VHwXODIuNhbSiEvqk1+kLvdb4+opLDRAWaPOfAUWeNBLqsglWlc07pKj9Au0ZcFAUiYuYx6GO1JwXxjdRwI81o0laFby9u326mz7WtrYpNXNUBcjFF8sI+B1ORl1dfnkPeMQUrkw9Ekx2e/qIkWw0IlnGfL6ZT/HG1PsDcwQwAOi+iroeZKJ+8ygFAkliizv9i23D9274e6m+8nifaTG91F7KgiWP729evv2+7dXpMlJp2EFa4pGw3drOWIBWtn2pLeWoRYrKL5rCRhLRFCAdle4QQ4Xyq18nAKCM9iDszxPQhpWmq9xgqDCKycNvKdyD9zLj4H7CdN9LMCTo/bgFxR/Pevt67Or77FVJzHtjkSu59R8A3Uat9yrDl4BGM5SGAWhlAaEWKLlKoP7FgA3XW1SRWsPJ2HgDg7ofV/GNCIC3bVR7vvhh8VCh033sQCP2ypsgupasXdmXYEn/fbqeFlfe61kGdV8f6r56upb1kv5Nb4rF9pOoY8eFDTaUPTrwkyq5QkTgesw4MKqFXwLGXvuhoZwqfd9lWfhh8I9ZLqPBrijwcdnr6+230MbnnV2BoBDHCVpE85kMxa4UcJaB9dt17m+CEvbWgQ7NzTAy02cWgvES5cv23kC7V+lASNSoNTA2Em8WAFOsgbwY8E9BLqPNj46wv0nWmRa/QaMM1jZ+Bs4iI+xRx2gVE3FeCVP3e2N3AKv84WEpVPfAeyLiUAxyQd9I9BKF8K1wJCVzKGJy/JWtBewSkIMnszEKK1VBVmXNChjmrK2w6MjGCGVGa5Hg3sgdB8N8Bia+ak+pCH+5i0kOSDB+PZYJTFrSx2mQn+3t5ZYJ6nxvRWnr9fMZueKbwLTvdEKbmnFXkkfJpkcVyxgmRdB7NP4POy/sLDdA9yuRDYhTC4no38bTUbzh8C9fBFwH3XLDiLuzNijpb61PJH9sMWoCb3mviGWvF+VPb7XCzl9WOPN1QkMFjpzIekcCcClEYcq6I0XsdyPsLZKrD1CWL7OKQo+ksQeSXMPi+7jLkIbDyEG1+mbROSpae8qWOrKRb6QlLzaipW/Dd9bcK7SXXzBQkMpGQDDYBLM7ftFndGw4Z6aUuxHWLrQHOLTsk9qAwxHl5eXj8T28Og+9q7KPuIjsNTfUIJL5qnBUld4JxpUAm9hmUqL7+02MLp8lYeFXXPwdVStcHtcFcZ0Z7rKaMBmQAnYrIBw6RXQmPVAwC8Q7hNsmx1DSNxh/AdRK5Z5avRqMSfZKPDiRuFd0O2Dnt8FLPhCwwes0DcjmAiFszxu7qSCG4nKVVyu5TfsGFp90k2WChfrMdgeLN0n2fjeP4xVgkta6oKWwBrl1RkBhlF/rDJsZWjk+UOAcT+DlyJgfIdAkiNp7qSabyyr8Mv6G9AkUubrNL+fAr9kuE91KccuxNJSF3LPr+EIwNvbLawdhlO5hzfLa/2FT5YDJhp3i2ECEvZe1IRjWNxklM1VoDZsOfG94i4Fvrh46XCf7t6k8S7EcJWBGeby3jBauW/JDBZs3EkbB1osNorl3iqoP1yXkMSAq8NgVsFG21u5G7UnwXbKtW0tiuaaObvIaBekvZl8MNoXwPZJr3i/2IEY0yE23SQjrq80yivNxUKd1vVYFugNap/FiMteUnsQfEhiU60VW1ghrGEutEM5pkowGOiLD0H7cug+HWAcqxsd7WCM261cnzbuw1hpt3fDa24eU/cgGVvMf/grqClgsgQulwIbnSmieekti8CqAcPAoUxPhx+A9gWxfVINRsSzyQ7ES9qtIE5ix1JFJNRgA28pwV289DO5rx8Kg9BTh6PdLi6FwOWA8MHNxJZP2yjjebKwapNtrlK/UeCLB8jsBcrTrWuiF2yXv0W5a1eYaUPVkW6gPzZSa4hwt0VI94VVdSE3XONWiDAUm0xyMtLANkggErZCdXXvOpUKbH/ucJ8WsES84zBejmjBFd6tkPlOoLZ4LKK52V/BXANOcD8g7IbEiYUq9MmTzksDmjIVYOikV3zDyeeN9lkAK8R9xiOxawhuCwvpfoXYp/pwMm9vFW2vYw7laiRykZcb3FcZWqWPkZIhdt6B/xyLSVYw0J852ycHPKuXVQwdxiNxFbpaJ4UbDoBz/77WzvZHdJsT6qOEs9jPi9C3wHBnWysUHQCx3FV0F9/ZZyJPvDJxD+KjGm79HbyUZjfdo7qtIAo3qtnagw1y4GytsLQQuX6ay0H08JzZPgfgWbNyZtLp60Fec3OXtNbHYZ1+IvaL0c+WcAfgRqwTWPuw+J32rEBsncpFkJDhOP/syT4T4Jm+cGbUU+EdeLEsgY3oE+pl1RBNjuivQDJabSYKE5pYgIshgLMaQ9+cz5jtMwHeh3gYMHjIAHeXfYXWDHpMpQhX2De5Wombz5R9nn32YJ8RsH4Wzy66LbY95SW4s33+0YjuSLK7GwLbfGcszwl4ppgNdFHrVhvP2tmdwQ1aalwBOUg4jEaM9fkBtyLjrr+l4JKK3ys3AWpsi2tVOnSLYsTK+/MBVsqMh/HRqAV3fF+4mrG3w7adDqPjCeP92QELxOOJVGSpubMH5hXxT5cjW6SrKU0SJcevGOgnAVgjLTVOoruQ+n1xby9pMjqiC0AhVB5NGOenBvhRZDxmjC8asICMwjhfLGAWBsyAWRgwCwNmYcAsDJiFAbMwYBYGzIBZGDALA2ZhwCwMmIUBszBgBszCgFkYMAsDZmHALAyYhQEzYBYGzMKAWRgwCwNmYcAsDJiFATNgFgbMwoBZGDALA2ZhwCwMmAGzMGAWBszCgFkYMAsDZmHADJiFAbMwYBYGzMKAWRgwCwNmYcAMmOVlyH8B2hnmGUDFcs4AAAAASUVORK5CYII=',hokushin:'data:image/png;base64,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'});   // 選車小圖（tools/carimg/render.js 畫、同一台相機；tools/cars13/thumbs.py 縮圖）
Object.assign(I18N_EN,{'流星 RYUSEI（未來電動超跑）':'Ryusei (future electric supercar)','北辰 HOKUSHIN（雪原探查概念車）':'Hokushin (snowfield explorer concept)',
 '未來電動超跑：300 kW、重心很低，雪地一踩油門就打滑——一定要很輕的油門，建議選電動四驅。':'Future electric supercar: 300 kW and a very low centre of gravity. On snow it spins its wheels the moment you press the accelerator, so use a very light foot and choose electric AWD.',
 '雪原探查概念車：電動四驅、離地高，深雪也過得去；車重 2.15 噸，煞車距離一樣長，彎道放慢。':'Snowfield explorer concept: electric AWD and high ground clearance, so it gets through deep snow. It weighs 2.15 t, so braking distances are just as long; slow down for curves.',
 '流星 RYUSEI（未來電動超跑）：未來電動超跑：300 kW、重心很低，雪地一踩油門就打滑——一定要很輕的油門，建議選電動四驅。':'Ryusei (future electric supercar): 300 kW and a very low centre of gravity. On snow it spins its wheels the moment you press the accelerator, so use a very light foot and choose electric AWD.',
 '北辰 HOKUSHIN（雪原探查概念車）：雪原探查概念車：電動四驅、離地高，深雪也過得去；車重 2.15 噸，煞車距離一樣長，彎道放慢。':'Hokushin (snowfield explorer concept): electric AWD and high ground clearance, so it gets through deep snow. It weighs 2.15 t, so braking distances are just as long; slow down for curves.',
 '後驅／電動四驅':'RWD / electric AWD','電動四驅':'Electric AWD','電動四驅（4WD）':'Electric AWD (4WD)',
 '後輪馬達的電動超跑：兩驅時只有後輪出力，雪地一踩油門車尾就滑——建議選電動四驅，油門要非常輕。':'A rear-motor electric supercar: in 2WD only the rear wheels drive, and on snow the tail slides out the moment you press the accelerator. Choose electric AWD and use a very light foot.',
 '這台是電動四驅（前後兩顆馬達自動分配）：起步、爬坡穩，但車重，煞車距離一樣長。':'Electric AWD (front and rear motors share the drive automatically): steady when pulling away and climbing, but it is heavy, so braking distances are just as long.',
 '後驅電動超跑：油門非常輕，鬆油門、轉彎時車尾容易滑':'Rear-drive electric supercar: very light on the accelerator; the tail slides easily when you lift off or turn',
 '流星、北辰是未來概念車，屬於完整版。':'Ryusei and Hokushin are future concept cars, included in the Full Version.',
 '未來概念車':'Future concept cars','全部 {0} 台':'All {0} cars',
 '熔岩橙':'Lava orange','電光藍':'Volt blue','流星銀':'Meteor silver','星塵白':'Stardust white','極地青':'Polar teal','雪原白':'Snowfield white','星夜紫':'Starry violet','琥珀金':'Amber gold'});
