/* ===== [2.0-RULE] 交通規則練習：街景換新版，依季節變（冬天＝雪地市區，其他季節＝一般市區）；雪地關卡的橫向小路補路面 =====
   使用者 12-31：「這種路 就好像沒有優化到」（交通規則冬天：素色方塊房子、空地、綠樹、灰色小路）。
   季節：settings.season 沒選過或 'winter'＝冬天，其他＝非冬季。
   ・非冬季：RULES_LV.g19＝true → 走「市區路口與行人」同一套街道；原本 1000 m 以後的雪路改濕路。
   ・冬天：只有「蓋場景的時候」g19＝true（同一套街道、同樣密），蓋的途中把朝上的面、綠色的東西換成雪、屋頂加雪、路邊改成鏟雪堆；
     蓋完 g19＝false，開車時的抓地力、教練、天空照原本冬天的算。
   ・路線、規則位置、判定、扣分、對向車和自行車的時間都沒有動。
   橫向小路（冬天所有有路口的關卡）：換成有輪跡的壓雪路面，地形在小路那一條往下挖平、兩邊留雪堆，遠端慢慢爬上去、兩邊種樹；非冬季的素灰小路換成有紋理的柏油。
   開關：R20.F（town 街景季節、side 小路、fill 小路兩旁的房子）；R20.off＝整段關掉（測試用）。 */
const R20={sum:false,win:false,b:0,off:false,F:{town:1,side:1,fill:1},built:null,world:null,J:[],Jp:null,n:{},err:0,tex:{},mat:{},grp:null,ms:0};
function r20Log(e,w){if(R20.err++<4){try{__elog(e,'2.0 rule '+w);}catch(x){}console.error('[2.0-RULE]',w,e);}}
const r20Sum=()=>!!(settings.season&&settings.season!=='winter');
const r20Is=lv=>lv===RULES_LV,r20Win=lv=>r20Is(lv)&&!r20Sum();
const r20NR=f=>visNoRand(f);
/* ---------- 1. 季節開關 ---------- */
Object.defineProperty(RULES_LV,'g19',{configurable:true,enumerable:true,get:()=>!R20.off&&!R20.g0&&R20.F.town&&(R20.b>0||R20.sum)?true:undefined});
Object.defineProperty(RULES_LV,'weather',{configurable:true,enumerable:true,get:()=>R20.sum&&!R20.off?'clear':undefined});   // 非冬季不會下雪（選單的「小雪／大雪」只對冬天有用）
R20.sum=r20Sum();
{const w=RULES_LV.surf;RULES_LV.surf=s=>{const k=w(s);return k==='snow'&&R20.sum&&!R20.off?'wet':k;};}
// 換季節：已經蓋好的那一份不能用 → 拆掉，下一步會重蓋
function r20Sync(){const s=r20Sum();if(s===R20.sum)return;R20.sum=s;if(world&&L===RULES_LV)disposeWorld();}
{const _o=openBrief;openBrief=function(){r20Sync();return _o.apply(this,arguments);};const _s=startRun;startRun=function(){r20Sync();return _s.apply(this,arguments);};}   // 在選單換季節時不拆：[2.0-LOAD] 回選單會沿用同一個場景當背景，拆掉背景就空了；進簡介、開始時才換
// 非冬季 g19＝true 是為了借市區那套街景；1.9.1 本來有的選項要留著：教練示範車、踩住煞車倒車
{const as=f=>function(){const lv=L===RULES_LV||LEVELS[levelIdx]===RULES_LV,k=R20.g0;if(lv)R20.g0=1;try{return f.apply(this,arguments);}finally{R20.g0=k;}};
 const _g=gameGhostAllowed;gameGhostAllowed=function(lv){if(!r20Is(lv))return _g.apply(this,arguments);const k=R20.g0;R20.g0=1;try{return _g.apply(this,arguments);}finally{R20.g0=k;}};
 gearLogic=as(gearLogic);}
// 冬天蓋場景時，市區那一套裡「夏天才有」的步驟跳過
for(const k of['g19Summer','v21sSummerG19','v22sTufts']){const f={g19Summer,v21sSummerG19,v22sTufts}[k],w=function(){if(R20.b)return;return f.apply(this,arguments);};if(k==='g19Summer')g19Summer=w;else if(k==='v21sSummerG19')v21sSummerG19=w;else v22sTufts=w;}
{const _g=gndCfg;gndCfg=function(lv){return r20Is(lv)&&R20.b?null:_g.apply(this,arguments);};if(!GND.use.rules)GND.use.rules=GND.use.city;}
{const _n=n4Season;n4Season=function(){return L===RULES_LV&&!R20.sum?'W':_n.apply(this,arguments);};}
Object.defineProperty(BLD_REG,'rules',{configurable:true,enumerable:true,get:()=>R20.sum?'jp':'hok'});
// 夏天才有的小東西（花圃、草、盆栽、機車、腳踏車）冬天不擺
{const nop=f=>function(){if(R20.b)return;return f.apply(this,arguments);};hqFlowerBed=nop(hqFlowerBed);hqGrass=nop(hqGrass);hqPots=nop(hqPots);f24Scooter=nop(f24Scooter);v25Moto=nop(v25Moto);s2Pot=nop(s2Pot);s2Bike=nop(s2Bike);
 const _v=v25PutBikes;v25PutBikes=function(s){return R20.b||R20.fb&&Math.round(s)%3?false:_v.apply(this,arguments);};v23Ambient=nop(v23Ambient);}
// 路面噴漆字（40、徐行…）：冬天後段積雪的地方不畫
{const _t=f24RoadText;f24RoadText=function(lv){const n0=world?world.children.length:0,r=_t.apply(this,arguments);if(R20.b&&world&&world.children.length>n0){const g=world.children[world.children.length-1].geometry,p=g.attributes.position;let n=0;for(;n<p.count;n+=6)if(locate(p.getX(n),p.getZ(n),0).s>960)break;g.setDrawRange(0,n);}return r;};}

// 夏季胎的警告、最高只給 B：只有冬天那一版有積雪
{const _g=g20Winter;g20Winter=function(lv){return r20Is(lv)&&!R20.off&&r20Sum()?false:_g.apply(this,arguments);};}
// 簡介、情境：跟著季節講（路面、天氣和看到的一樣）
const R20_TXT=(()=>{const a='從便利商店停車場右轉出去，接著是有「止まれ」的路口、會響警報的平交道、要等對向直行車的右轉、左後方有自行車的左轉，後面還有一次「止まれ」和平交道。',e=' Turn right out of a convenience store lot, then come to an intersection with 止まれ (STOP), a railroad crossing with alarms, a right turn where you wait for oncoming traffic, a left turn with a bicycle coming up behind you on the left, and one more 止まれ (STOP) and railroad crossing after that.',
  s='從便利商店停車場出發：靠左、止まれ、平交道、右轉讓對向直行、左轉讓自行車、速限。',se='Start from a convenience store parking lot: keep left, 止まれ (STOP), railroad crossings, yielding to oncoming traffic on right turns, watching for bicycles on left turns, and speed limits.',
  q0='「台灣駕駛最容易做錯的日本規則」。',q1='「第一次在日本開車最容易做錯的規則」。',qe='It\'s about the Japanese rules visitors most often get wrong.',mk=(z,k,ez,ek)=>{const zh=z+a+k,en=ez+e+' '+ek+qe;i18n17('RULE20',zh+q0,en);return rtRegion(zh+q0,r=>r.home?null:[zh+q1,en]);};
 const T={winter:{short:s+'雪停了，大路已經清乾淨。',scene:mk('日本的雪地市區：雪停了，大路已經鏟乾淨、路面乾燥，兩旁是雪堆；後段又開始下小雪，路面先變濕、再積雪。','這關考的不是雪地技術，是','A Japanese city street in winter: the snow has stopped, and the main road has been plowed and is dry, with snowbanks on both sides. Later on, light snow starts falling again and the road turns wet, then snowy.','This level isn\'t about snow skills. ')},
  other:{short:s+'路面乾燥，後段剛下過雨。',scene:mk('日本的一般市區：天氣好、路面乾燥；後段剛下過雨，路面還是濕的。','這關考的是','Ordinary Japanese city streets: good weather and dry roads. Farther on it has just rained, and the road is still wet.','')}};
 i18n17('RULE20',T.winter.short,se+' The snow has stopped and the main road is clear.');i18n17('RULE20',T.other.short,se+' Dry roads, wet later on after a shower.');return T;})();
for(const k of['short','scene']){const old=RULES_LV[k];Object.defineProperty(RULES_LV,k,{configurable:true,enumerable:true,get:()=>{if(R20.off)return old;const t=R20_TXT[r20Sum()?'other':'winter'][k];return typeof r17==='function'?r17(t):t;},set(){}});}   // set 不做事：[1.7-REGION] 換地區時會寫回來，這裡每次都從原文換
/* ---------- 2. 冬天：街道蓋上雪 ---------- */
const R20_S=[.86,.90,.96];
const r20H=(x,y,z)=>{const v=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return v-Math.floor(v);};
// 一個三角形：a＝陣列、i＝起點、st＝每個頂點幾個數、c＝顏色在第幾個、u＝貼圖座標（換成白格）
function r20Tri(P,ip,sp,N,iN,sn,C,ic,sc,U,iu,su,W,hg){const ny=N[iN+1],y=(P[ip+1]+P[ip+sp+1]+P[ip+2*sp+1])/3;const r=C[ic],g=C[ic+1],b=C[ic+2],mx=Math.max(r,g,b);if(mx<.0285||mx===.055)return;   // 電線、玻璃膠條
 if(U&&hg){const u=(U[iu]+U[iu+su]+U[iu+2*su])/3,v=(U[iu+1]+U[iu+su+1]+U[iu+2*su+1])/3;if(u>hg[0]&&u<hg[2]&&v>hg[1]&&v<hg[3]){const sn2=ny>.4,ym=(Math.max(P[ip+1],P[ip+sp+1],P[ip+2*sp+1])+Math.min(P[ip+1],P[ip+sp+1],P[ip+2*sp+1]))/2;for(let q=0;q<3;q++){const j=ic+q*sc,up=P[ip+q*sp+1]>ym,k=sn2?R20_S:su>2?(up?[6.4,3.7,10]:[1.02,.78,1.5]):up?[1.5,1.6,1.7]:[.26,.34,.29];C[j]=k[0];C[j+1]=k[1];C[j+2]=k[2];if(sn2){U[iu+q*su]=W[0];U[iu+q*su+1]=W[1];}}return;}}   // 生垣：葉子的紋路留著（v25 的貼圖是綠的，用頂點色把紅、藍補回來變灰白；s2 的是灰階），下緣深、上半積雪，頂面蓋雪
 const grn=g>r*1.03&&g>b*1.1;let c=null;
 if(!grn&&ny>.7&&y<.6)for(const q of R20.pav){const k=r/q[0];if(k>.9&&k<1.4&&Math.abs(g-q[1]*k)<.012&&Math.abs(b-q[2]*k)<.012){const t=q[3]*(.72+.5*r20H(Math.round(P[ip]/2.5),0,Math.round(P[ip+2]/2.5)));for(let e=0;e<3;e++){const j=ic+e*sc;C[j]=lerp(r*.8,.80,t);C[j+1]=lerp(g*.82,.84,t);C[j+2]=lerp(b*.9,.90,t);}return;}}   // 掃過的人行道：還留一層薄雪
 if(grn){if(y<.4&&ny>.7)c=R20_S;else if(ny>.1)c=ny>.6?R20_S:[.80,.85,.91];else{const l=(r+g+b)/3,k=.62;for(let q=0;q<3;q++){const j=ic+q*sc;const m=(C[j]+C[j+1]+C[j+2])/3;C[j]=m*k+.10;C[j+1]=m*k+.115;C[j+2]=m*k+.125;}return;}}
 else if(ny>.7&&y<.32){if(!(r<.46&&r>b*1.55||R20.gnd.some(q=>Math.abs(q[0]-r)<.02&&Math.abs(q[1]-g)<.02&&Math.abs(q[2]-b)<.02)))return;c=R20_S;}
 else if(ny>.4&&y>.42)c=R20_S;
 else if(ny<=.7&&ny>-.3&&Math.max(P[ip+1],P[ip+sp+1],P[ip+2*sp+1])<.2&&R20.gnd.some(q=>{const k=r/q[0];return k>.45&&k<1.15&&Math.abs(g-q[1]*k)<.02&&Math.abs(b-q[2]*k)<.02;}))c=[.80,.84,.90];
 else return;
 const k=.97;for(let q=0;q<3;q++){const j=ic+q*sc;C[j]=c[0]*k;C[j+1]=c[1]*k;C[j+2]=c[2]*k;if(U&&!(grn&&y>=.4)){U[iu+q*su]=W[0];U[iu+q*su+1]=W[1];}}}
function r20Buf(A,st,W,hg){for(let i=0;i+st*3<=A.length;i+=st*3)r20Tri(A,i,st,A,i+3,st,A,i+6,st,st>9?A:null,i+9,st,W,hg);}
function r20Grn(A,st,hg){const W=r20Cell(V25_UV.white);for(let i=0;i+st*3<=A.length;i+=st*3){let k=A[i+7]>A[i+6]*1.03&&A[i+7]>A[i+8]*1.1;if(!k&&hg&&st>9){const u=(A[i+9]+A[i+9+st]+A[i+9+2*st])/3,v=(A[i+10]+A[i+10+st]+A[i+10+2*st])/3;k=u>hg[0]&&u<hg[2]&&v>hg[1]&&v<hg[3];}if(k)r20Tri(A,i,st,A,i+3,st,A,i+6,st,st>9?A:null,i+9,st,W,hg);}}
// 貼地的薄板（店門口、停車格、院子）常常兩三塊疊在同一個高度 → 依顏色差 0.3～2 公分，雪在最上面（3 公分），不會閃
function r20Lift(A,st){for(let i=0;i+st*3<=A.length;i+=st*3){if(A[i+4]<.9)continue;const a=A[i+1],b=A[i+st+1],c=A[i+2*st+1];if(a<-.005||a>.026||b<-.005||b>.026||c<-.005||c>.026)continue;const l=A[i+6]*.5+A[i+7]*.8+A[i+8]*.3,sn=R20.b&&A[i+6]>.8&&A[i+8]>.9,y=sn?.03:.003+.018*((l*53.7)%1);A[i+1]=a+y;A[i+st+1]=b+y;A[i+2*st+1]=c+y;}}
const r20Cell=u=>[(u[0]+u[2])/2,(u[1]+u[3])/2];
R20.pav=[['#a39b90',.52],['#9a9388',.52],['#aca59a',.52],['#c9a23a',.30],['#c2bfb8',.60]].map(q=>[...v25c(q[0]),q[1]]);
R20.gnd=['#7a776f','#a8a296','#9c968a','#b0aa9c','#8a8884','#8a8c8a'].map(h=>v25c(h));
{const _v=v25Meshes;v25Meshes=function(){if(R20.b&&V25.ch)try{const W=r20Cell(V25_UV.white);for(const c of V25.ch.values()){for(const a of c.T)r20Buf(a,11,W,HQ_UV.hedge);for(const a of c.L)r20Buf(a,9,W);}}catch(e){r20Log(e,'v25');}if((R20.b||R20.sb)&&V25.ch)for(const c of V25.ch.values()){for(const a of c.T)r20Lift(a,11);for(const a of c.L)r20Lift(a,9);}return _v.apply(this,arguments);};
 const _m=v21sMesh;v21sMesh=function(parts,mat,kind){if(R20.b&&kind==='L')try{for(const a of parts)r20Buf(a,9);}catch(e){r20Log(e,'v21');}return _m.apply(this,arguments);};
 const _s=s2End0;s2End0=function(){if(R20.b&&S2.on&&S2.ch)try{const W=r20Cell(s2UV('white')),hg=s2UV('hedge');for(const c of S2.ch.values()){const B=c.B;for(let v=0;v+3<=B.P.length/3;v+=3)r20Tri(B.P,v*3,3,B.N,v*3,3,B.C,v*3,3,B.U,v*2,2,W,hg);}}catch(e){r20Log(e,'s2');}return _s.apply(this,arguments);};}
// 屋頂的雪：照屋頂的形狀再蓋一層，厚約 28 公分，前後凸出屋簷一點
function r20Cap(q,a,b,f,k,zm,yf,yr,r0,r1){const t=.27,o=.07,A=a-o,B=b+o,F=f+o,K=k-o;// q(四點,外法線參考)
 const top=[[A,yf+t,F],[B,yf+t,F],[r1,yr+t,zm],[r0,yr+t,zm]],bk=[[B,yf+t,K],[A,yf+t,K],[r0,yr+t,zm],[r1,yr+t,zm]],O=[(a+b)/2,yf-6,zm],s=[.80,.85,.92],s2=[.70,.77,.86];
 q(top,R20_S,R20_S,O);q(bk,R20_S,R20_S,O);q([[A,yf-.02,F],[B,yf-.02,F],[B,yf+t,F],[A,yf+t,F]],s2,s,O);q([[A,yf-.02,K],[B,yf-.02,K],[B,yf+t,K],[A,yf+t,K]],s2,s,O);
 for(const[x,r]of[[A,r0],[B,r1]])for(const z of[F,K])if(Math.abs(r-x)<.9)q([[x,yf-.02,z],[r,yr-.02,zm],[r,yr+t,zm],[x,yf+t,z]],s2,s,O);else if(z===F)q([[x,yf+t,F],[x,yf+t,K],[r,yr+t,zm],[r,yr+t,zm]],R20_S,R20_S,O);}
{const on=C=>R20.b&&!(C&&C.s2dry),qv=(C,B)=>(p,c0,c1,o)=>v25Q(C,B,p[0],p[1],p[2],p[3],V25_UV.white,c0,c1,o),qs=(B,T)=>(p,c0,c1)=>{let n=s2Nrm(T(p[0]),T(p[1]),T(p[2]));if(!isFinite(n[1])||Math.hypot(...n)<.1)n=s2Nrm(T(p[0]),T(p[1]),T(p[3]));if(n[1]<-.02)n=[-n[0],-n[1],-n[2]];s2Quad(B,T(p[0]),T(p[1]),T(p[2]),T(p[3]),c1,s2UV('white'),n);};
 const _g=v25Gable;v25Gable=function(C,B,x0,x1,z0,z1,y,h,ov){const r=_g.apply(this,arguments);if(on(C)){const yf=y-ov*h/((z1-z0)/2);r20Cap(qv(C,B),x0-ov*.7,x1+ov*.7,z1+ov,z0-ov,(z0+z1)/2,yf,y+h,x0-ov*.7,x1+ov*.7);}return r;};
 const _h=v25Hip;v25Hip=function(C,B,x0,x1,z0,z1,y,h,ov){const r=_h.apply(this,arguments);if(on(C)){const a=x0-ov,b=x1+ov,rr=Math.min((x1-x0)/2,(z1-z0)/2)+ov;r20Cap(qv(C,B),a,b,z1+ov,z0-ov,(z0+z1)/2,y-ov*.35,y+h,a+rr,b-rr);}return r;};
 const _d=v25Shed;v25Shed=function(C,B,x0,x1,z0,z1,y,h,ov){const r=_d.apply(this,arguments);if(on(C)){const a=x0-ov-.06,b=x1+ov+.06,f=z1+ov+.06,k=z0-ov-.06,t=.27,q=qv(C,B),O=[(a+b)/2,y-6,0],s=[.80,.85,.92],s2=[.70,.77,.86];
   q([[a,y+t,k],[b,y+t,k],[b,y+h+t,f],[a,y+h+t,f]],R20_S,R20_S,O);q([[a,y+h,f],[b,y+h,f],[b,y+h+t,f],[a,y+h+t,f]],s2,s,O);q([[a,y,k],[b,y,k],[b,y+t,k],[a,y+t,k]],s2,s,O);for(const x of[a,b])q([[x,y,k],[x,y+h,f],[x,y+h+t,f],[x,y+t,k]],s2,s,O);}return r;};
 const _b=v25Bldg;v25Bldg=function(C,R,o){const r=_b.apply(this,arguments);if(on(C)&&o&&o.roof==='flat')v25Box(C,C.TB,-o.w/2-.1,r.ht+.46,-o.dp/2-.1,o.w/2+.1,r.ht+.72,o.dp/2+.1,[.76,.82,.89],R20_S);return r;};
 const _sg=s2Gable;s2Gable=function(B,T,x0,x1,z0,z1,y,h,ov){const r=_sg.apply(this,arguments);if(R20.b){const hd=(z1-z0)/2;r20Cap(qs(B,T),x0-ov,x1+ov,z1+ov,z0-ov,(z0+z1)/2,y-ov*h/hd,y+h+.06,x0-ov,x1+ov);}return r;};
 const _sh=s2Hip;s2Hip=function(B,T,x0,x1,z0,z1,y,h,ov){const r=_sh.apply(this,arguments);if(R20.b){const hd=(z1-z0)/2,rr=Math.min(hd,(x1-x0)/2);r20Cap(qs(B,T),x0-ov,x1+ov,z1+ov,z0-ov,(z0+z1)/2,y-ov*h/hd,y+h+.06,Math.min(x0+rr,(x0+x1)/2),Math.max(x1-rr,(x0+x1)/2));}return r;};}
// 樹：會落葉的換成枯枝（枝上有雪）、杉換成積雪的針葉樹
function r20Bare(B,R,lod){f18wTwig();const W=s2c('#eef2f7'),bark=s2c('#5f554d'),tw=s2c('#8d857d'),tp=[.12,3.1,.06],N=lod?5:7,H=7.6;s2Trunk(B,[[0,0,0],[tp[0]*.4,tp[1]*.55,0],tp],.25,.17,lod?4:6,bark);
 const card=(p,dx,dy,dz,s)=>{const l=Math.hypot(dx,dy,dz)||1,u=[dx/l,dy/l,dz/l],a=R()*6.283;let v=[u[1]*Math.sin(a)-u[2]*Math.cos(a),u[2]*Math.sin(a*1.7)-u[0]*Math.sin(a),u[0]*Math.cos(a)-u[1]*Math.sin(a*1.7)];const m=Math.hypot(v[0],v[1],v[2])||1;v=v.map(q=>q/m*s*.5);
  const t=[p[0]+u[0]*s,p[1]+u[1]*s,p[2]+u[2]*s],q=(o,e)=>[o[0]+v[0]*e,o[1]+v[1]*e,o[2]+v[2]*e];s2Quad(B,q(p,-1),q(p,1),q(t,1),q(t,-1),R()<.45?[.74,.77,.82]:s2k(tw,.9+R()*.5),s2UV('f18tw'),[u[0]*.5,.85,u[2]*.5]);};
 const arm=(ps,w)=>{s2Trunk(B,ps,w,w*.45,lod?3:4,bark);s2Trunk(B,ps.map(p=>[p[0],p[1]+w*.62,p[2]]),w*.78,w*.4,3,W);};
 for(let i=0;i<N;i++){const a=i/N*6.283+R()*.6,top=i===N-1,r=top?.35:2.2*(.75+R()*.35),y=top?H*.9:H*(.6+R()*.22),e=[tp[0]+Math.cos(a)*r,y,tp[2]+Math.sin(a)*r],m=[tp[0]+Math.cos(a)*r*.5,tp[1]+(y-tp[1])*.55+.15,tp[2]+Math.sin(a)*r*.5];arm(lod?[tp,e]:[tp,m,e],.12);
  for(let j=0;j<(lod?2:4);j++){const b=a+(R()-.5)*2,p=j%2?e:[(m[0]+e[0])/2,(m[1]+e[1])/2,(m[2]+e[2])/2];card(p,Math.cos(b)*(top?.5:.95),.55+R()*.7,Math.sin(b)*(top?.5:.95),(lod?2.7:1.9)*(.8+R()*.4));}
  if(!lod)for(let j=0;j<2;j++){const b=a+(j?-1:1)*(.6+R()*.4),q=[m[0]+Math.cos(b)*1.1,m[1]+.75+R()*.4,m[2]+Math.sin(b)*1.1];arm([m,q],.06);card(q,Math.cos(b),.8,Math.sin(b),1.5+R()*.5);}}}
// 積雪的針葉樹：一層一層往下垂的枝，上面是雪、下緣露出深綠（tri＝寫一個三角形的函式）
function r20Fir(tri,x,y,z,H,rb,seg,R){const G=[.045,.085,.065],G2=[.030,.055,.045],br=[.10,.075,.06],n=H>7?6:5,at=(r,yy,a)=>[x+Math.cos(a)*r,y+yy,z+Math.sin(a)*r];for(let i=0;i<4;i++){const a=i/4*6.283,b=(i+1)/4*6.283;for(const q of[[at(.16,-.3,a),at(.16,-.3,b),at(.14,H*.2,b)],[at(.16,-.3,a),at(.14,H*.2,b),at(.14,H*.2,a)]])tri(q[0],q[1],q[2],br,0);}
 for(let k=0;k<n;k++){const t=k/n,y0=H*(.13+t*.80),y1=y0+H*(k===n-1?.17:.235),r=rb*(1-t*.86),a0=R()*6.283;for(let i=0;i<seg;i++){const a=a0+i/seg*6.283,b=a0+(i+1)/seg*6.283,d=(i%2?.0:.34)*r*.5,A=at(r,y0-d,a),B=at(r,y0-(i%2?.34:.0)*r*.5,b),u=.30,Am=at(r*(1-u),y0-d+(y1-y0)*u,a),Bm=at(r*(1-u),y0-(i%2?.34:0)*r*.5+(y1-y0)*u,b),T=[x,y+y1,z],s=.92+.08*R();
   tri(A,B,Bm,G,1);tri(A,Bm,Am,G,1);tri(Am,Bm,T,[R20_S[0]*s,R20_S[1]*s,R20_S[2]*s],1);tri(B,A,[x,y+y0+.1,z],G2,-1);}}}
S2_SP.r20b=(B,R,l)=>r20Bare(B,R,l);
S2_SP.r20c=(B,R,l)=>{const w=r20Cell(s2UV('white'));r20Fir((a,b,c,col,o)=>{let n=s2Nrm(a,b,c);const m=[(a[0]+b[0]+c[0])/3,0,(a[2]+b[2]+c[2])/3];if(o>=0?n[0]*m[0]+n[2]*m[2]+n[1]*.2<0:n[1]>0){n=[-n[0],-n[1],-n[2]];const t=b;b=c;c=t;}for(const p of[a,b,c])s2V(B,p,n,col,w);},0,0,0,9.4,2.0,l?6:9,R);};
{const _t=s2TreeGeo;s2TreeGeo=function(sp){return _t.call(this,R20.b&&sp!=='r20b'&&sp!=='r20c'?(sp==='cedar'||sp==='hinoki'||sp==='larch'?'r20c':'r20b'):sp);};}
// 標準畫質（頂點色網格）的樹：庭院的闊葉樹換成枯枝
{const _t=f24Tree;f24Tree=function(C,R,x,z,h,w,pal){if(!R20.b||typeof s2Use==='function'&&s2Use(C)||C.s2dry)return _t.apply(this,arguments);const bk=f24c('#5f554d'),W=[.80,.85,.91],T=C.T,rod=(a,b,r,c)=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*r,nz=dx/l*r,O=[(a[0]+b[0])/2,(a[1]+b[1])/2-r*2,(a[2]+b[2])/2];v21sQuad(C.L,T([a[0]-nx,a[1],a[2]-nz]),T([a[0]+nx,a[1],a[2]+nz]),T([b[0]+nx*.4,b[1],b[2]+nz*.4]),T([b[0]-nx*.4,b[1],b[2]-nz*.4]),W,T(O));
   for(const s of[-1,1])v21sQuad(C.L,T([a[0]+s*nx,a[1],a[2]+s*nz]),T([b[0]+s*nx*.4,b[1],b[2]+s*nz*.4]),T([b[0],b[1]-r,b[2]]),T([a[0],a[1]-r*1.6,a[2]]),c,T([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]));};
  v21sCyl(C,C.L,x,z,-.3,h*.52,.1,.07,5,bk);const n=6;for(let i=0;i<n;i++){const a=i/n*6.283+R()*.7,r=w*(.42+R()*.2),p=[x,h*(.36+R()*.16),z],e=[x+Math.cos(a)*r,h*(.72+R()*.26),z+Math.sin(a)*r];rod(p,e,.055,bk);for(let j=0;j<2;j++){const t=.45+j*.3,b=a+(j?-1:1)*(.7+R()*.4),m=[p[0]+(e[0]-p[0])*t,p[1]+(e[1]-p[1])*t,p[2]+(e[2]-p[2])*t];rod(m,[m[0]+Math.cos(b)*w*.24,m[1]+h*.13,m[2]+Math.sin(b)*w*.24],.032,bk);}}};}
{const _c=V21P.cedar;V21P.cedar=function(C,R,x,z,k){if(!R20.b||s2Use(C)||C.s2dry)return _c.apply(this,arguments);const o=C.T([x,0,z]);r20Fir((a,b,c,col,s)=>v21sTri(C.L,a,b,c,col,s>=0?[o[0],Math.min(a[1],b[1],c[1])-.5,o[2]]:[o[0],a[1]+9,o[2]]),o[0],o[1],o[2],(8+R()*4)*(k||1),1.7*(k||1),6,R);};}
// 被小路擋掉的房子（gameClearRoads 把矩陣歸零）：f24TownDress 會照歸零的矩陣在世界原點（＝起點）蓋出一間壓扁的房子 → 先把歸零的拿掉
{const _d=f24TownDress;f24TownDress=function(lv){if(r20Is(lv)&&!R20.off&&world)try{for(const o of world.children){if(!o.isInstancedMesh||!o.userData.g8||o.geometry.type!=='BoxGeometry')continue;const A=o.instanceMatrix.array,Cc=o.instanceColor&&o.instanceColor.array;let k=0;for(let i=0;i<o.count;i++){if(A[i*16]===0&&A[i*16+5]===0&&A[i*16+10]===0&&A[i*16+12]===0)continue;if(k!==i){A.copyWithin(k*16,i*16,i*16+16);if(Cc)Cc.copyWithin(k*3,i*3,i*3+3);}k++;}o.count=k;}}catch(e){r20Log(e,'zero');}
  return _d.apply(this,arguments);};}
// 灌木、修剪過的松樹：葉片卡片變白會像揉皺的紙 → 換成一團一團蓋雪的樣子（上面雪、下緣深綠）
function r20Lump(B,T,x,y,z,rx,ry,rz){const W=r20Cell(s2UV('white')),D=[.035,.055,.042],n=9,ring=[[-1,.48,0],[-.45,.94,0],[.02,1,0],[.34,.92,1],[.80,.58,1],[1.06,.03,1]],at=(k,i)=>{const a=i/n*6.283,q=ring[k],j=1+.13*Math.sin(i*2.3+x*3+k)+.06*Math.sin(i*4.1+z*5);return T([x+Math.cos(a)*rx*q[1]*j,y+ry*q[0],z+Math.sin(a)*rz*q[1]*j]);},o=T([x,y,z]);
 for(let k=0;k<5;k++)for(let i=0;i<n;i++){const P=[at(k,i),at(k,i+1),at(k+1,i+1),at(k+1,i)],c=ring[k][2]?(k===3?[.78,.84,.91]:R20_S):k===2?[.64,.70,.76]:D;for(const t of[[0,1,2],[0,2,3]]){const V=t.map(q=>P[q]);for(const p of V){const l=Math.hypot(p[0]-o[0],(p[1]-o[1])*1.3,p[2]-o[2])||1;s2V(B,p,[(p[0]-o[0])/l,(p[1]-o[1])*1.3/l,(p[2]-o[2])/l],c,W);}}}}
{const _b=s2BushAt;s2BushAt=function(C,x,z,k){if(!R20.b)return _b.apply(this,arguments);r20Lump(s2Chunk(C.s2s),C.T,x,.55*k,z,1.15*k,.62*k,1.05*k);};
 const _l=s2Blob;s2Blob=function(C,x,y,z,rx,ry,rz){if(!R20.b)return _l.apply(this,arguments);r20Lump(s2Chunk(C.s2s),C.T,x,y,z,rx*.9,Math.max(ry*1.15,.2),rz*.9);};}
/* ---------- 3. 市區關冬天的路邊：車道旁的鏟雪堆（跟牆同一個位置，3.85 m）、中間清出來的人行道、房子前的雪堆（留出入口） ---------- */
R20.tg=0;
const r20Sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const R20_BD=[3.85,3.93,4.06,4.24,4.42,4.58,4.74,5.46,5.62,5.86,6.25,6.85,7.6],R20_BH=[.05,.36,.60,.72,.65,.45,.20,.18,.30,.44,.36,.18,0];
function r20ZoneD(s){let m=1e9;for(const z of GX.r)m=Math.min(m,s<z[0]?z[0]-s:s>z[1]?s-z[1]:-1);for(const c of CR)m=Math.min(m,s<c-1?c-1-s:s>c+11?s-c-11:-1);return m;}
function r20Gap(s,side){const P=11.5,k=Math.floor(s/P);let m=9;for(const i of[k-1,k,k+1]){const c=(i+.2+.6*r20H(i,side,3))*P;m=Math.min(m,Math.abs(s-c));}return r20Sm(.55,1.25,m);}
function r20WalkEnd(s,c,side){for(const J of r20Js())if(J.k==='stop'){const z=s<J.X-1?J.X-1-s:s>J.X+12?s-J.X-12:-1;if(z>=0&&z<11){const a=(c===6)===(side>0)?3.2:5.6;return 1-r20Sm(a,a+3.4,z+.9*(r20H(s,c,side)-.5));}}return 0;}
function r20TownGrid(side){const N=pts.length,rows=Math.ceil((N-1)/2)+1,C=R20_BD.length,U=[0];for(let c=1;c<C;c++)U.push(U[c-1]+Math.hypot(R20_BD[c]-R20_BD[c-1],R20_BH[c]-R20_BH[c-1]));
 const g=R20.sg(rows,C,(r,c)=>{const p=pts[Math.min(N-1,r*2)],s=p.s,z=r20ZoneD(s),d=R20_BD[c]*side,q=(a,b)=>Math.sin(s*a+b+side*2.1);let h=R20_BH[c],col=[.955,.965,.98];
   if(z<=0)h=c===0?.02:0;
   else{const tp=.42+.58*r20Sm(0,5,z);if(c>0&&c<6)h=h*tp*(1+.17*q(.23,0)+.12*q(.61,1)+.07*q(1.7,2))+(c>1?.05*(r20H(s,c,side)-.5):0);else if(c>7)h=.02+(h-.02)*(.25+.75*tp)*r20Gap(s,side)*(1+.22*q(.31,3)+.12*q(.83,c));
    const cv=c===6||c===7?r20WalkEnd(s,c,side):0;if(cv)h+=cv*.24;
    if(c===0)col=[.66,.66,.65];else if(c===1)col=[.78,.79,.80];else if(c===2)col=[.90,.915,.935];else if(c===6||c===7)col=[lerp(.80,.955,cv),lerp(.82,.965,cv),lerp(.85,.98,cv)];}
   const n=.965+.035*r20H(s,c,side+5);return{x:p.x+d*Math.cos(p.h),y:p.y+h,z:p.z-d*Math.sin(p.h),c:col.map(v=>v*n),u:U[c]/1.8,v:s/1.8};},MAT.terrain);
 g.userData.r20=side;R20.bank[side>0?0:1]={g,rows,C,side};return g;}
// 騎樓、店門口：雪掃掉（房子蓋好才知道在哪裡）
function r20BankTrim(){for(const b of R20.bank){if(!b||!b.g.parent)continue;const G=b.g.children[0].geometry.attributes,A=G.position,rng1=[];for(const q of V25.dbg)if((q[0]==='arc'||q[0]==='store')&&Math.sign(q[2])===b.side)rng1.push([q[1]-4.2,q[1]+4.2]);if(!rng1.length)continue;
  for(let r=0;r<b.rows;r++){const s=r*2;if(!rng1.some(q=>s>q[0]&&s<q[1]))continue;const y=pts[Math.min(pts.length-1,s)].y;for(let c=8;c<b.C;c++){const i=r*b.C+c;if(A.getY(i)>y+.06){A.setY(i,y+.06);G.normal.setXYZ(i,0,1,0);}}}A.needsUpdate=true;G.normal.needsUpdate=true;}}
{const _t=gameTownBuild;gameTownBuild=function(){if(!R20.b)return _t.apply(this,arguments);R20.tg=2;R20.bank=[];try{return _t.apply(this,arguments);}finally{R20.tg=0;}};}
/* ---------- 4. 橫向小路 ---------- */
// J：一條小路。s＝小路中心在主線的里程，u＝離主線（左正右負），v＝沿主線；L＝左右各多長；nose＝離主線多遠開始有雪堆；carve＝地形要挖平
function r20JList(lv){const out=[];if(R20.off||!R20.F.side||!lv||lv.quiz||lv.pad||!pts||pts.length<40)return out;const win=r20Is(lv)?!R20.sum:!v21sOn(lv);if(!win&&!r20Is(lv))return out;
 const add=(X,ax,k)=>{const i=clamp(Math.round(X),0,pts.length-1),h=pts[i].h,B=posAt(ax,0),f=gFwd(h),l=gLeft(h),town=!!lv.town,J={X,s:ax,k,h,x:B.x,y:B.y,z:B.z,f,l,win,town,half:5,nose:k==='stop'?4.3:11,L:[0,0],carve:win&&!town};
  J.P=(u,v)=>({x:J.x+l[0]*u+f[0]*v,z:J.z+l[1]*u+f[1]*v});const want=town?(k==='stop'&&X<200?[66,118]:[58,58]):[56,56];
  for(const q of[0,1]){const sg=q?-1:1;let L0=0;for(let u=16;u<=want[q];u+=2){const p=J.P(sg*u,0);let ok=true;for(let j=0;j<pts.length;j+=3)if(Math.abs(pts[j].s-ax)>24&&(pts[j].x-p.x)**2+(pts[j].z-p.z)**2<19*19){ok=false;break;}if(!ok)break;L0=u;}J.L[q]=L0;}
  if(J.L[0]>=20||J.L[1]>=20)out.push(J);};
 for(const sp of GRU.spots||[])if(sp.k==='stop'&&!sp._g19&&!inBridge(sp.s))add(sp.s,sp.s+6,'stop');for(const c of CR)if(!inBridge(c))add(c,c+5,'cr');return out;}
function r20Js(){if(R20.Jp!==pts){R20.Jp=pts;try{R20.J=r20JList(L);}catch(e){R20.J=[];r20Log(e,'j');}}return R20.J;}
const r20Ax=(J,u)=>J.y+(J.carve?Math.max(0,Math.abs(u)-32)*.05:0);   // 地形的欄在 32、55 m：中間是直線，路面也要是直線才不會被蓋住
function r20Bk(a){return a<5?-.13:a<5.2?-.13+(a-5)*.9:a<5.8?.05+r20Sm(5.2,5.8,a)*.66:a<6.6?.71:a<8.2?.71-r20Sm(6.6,8.2,a)*.27:.44;}
function r20Carve(x,z,y){for(const J of r20Js()){if(!J.carve)continue;const dx=x-J.x,dz=z-J.z,v=dx*J.f[0]+dz*J.f[1],a=Math.abs(v);if(a>27)continue;const u=dx*J.l[0]+dz*J.l[1],au=Math.abs(u),L0=J.L[u>0?0:1];if(au<3.84||au>L0+12||L0<20)continue;
  const ax=r20Ax(J,u),ke=1-r20Sm(L0,L0+11,au);let t;if(a<5)t=ax-.13;else{const nf=r20Sm(J.nose,J.nose+4,au),b=ax+r20Bk(a)*(1+.13*Math.sin(u*.41+v)+.08*Math.sin(u*1.13)),w=r20Sm(9,15,au),far=lerp(b,y,r20Sm(13,26,a));t=a<6.2?lerp(y,b,nf):lerp(y,far,w);}
  y=lerp(y,t,ke);}return y;}
// 晚一點才包（queueMicrotask）：後面的 [2.0-SPEED] 會直接把 splitGrid 換成它的快版，先包會整層被換掉（路面被地形蓋住）
queueMicrotask(()=>{const _s=splitGrid;R20.sg=function(){return _s.apply(this,arguments);};splitGrid=function(rows,cols,vert,mat){
  if(R20.tg>0&&mat===MAT.terrain&&cols===7){for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)vert(r,c);return r20TownGrid(R20.tg--===2?1:-1);}   // 原本那條路邊也照算一遍：它跟後面擺房子共用同一串亂數，不算的話房子位置會跟 1.9.1 不同（有一間壓到鐵道橋的路堤）
  if(mat===MAT.terrain&&rows===(pts&&pts.length)&&r20Js().some(J=>J.carve)){const f=vert,a=[...arguments];a[2]=(r,c)=>{const o=f(r,c);for(const J of R20.J)if(J.carve&&Math.abs(r-J.s)<34){const y=r20Carve(o.x,o.z,o.y);if(y!==o.y){o.y=y;}break;}return o;};return _s.apply(this,a);}
  return _s.apply(this,arguments);};});
{const _v=v19TerrAt;v19TerrAt=function(lv,s,d){const y=_v.apply(this,arguments);if(!R20.J.length||R20.Jp!==pts||Math.abs(d)<3.84)return y;for(const J of R20.J)if(J.carve&&Math.abs(s-J.s)<34){const p=posAt(s,d);return r20Carve(p.x,p.z,y);}return y;};}
/* 貼圖：一格一格算（可以上下接起來）。lane＝有輪跡的路，寬 10 m × 長 24 m；gen＝整片的地，6 m 見方 */
function r20Noise(px,py,seed){const T=new Float32Array(px*py);for(let j=0;j<py;j++)for(let i=0;i<px;i++)T[j*px+i]=r20H(i+seed,j,seed*1.7);return(x,y)=>{let i=Math.floor(x),j=Math.floor(y);const fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);i=((i%px)+px)%px;j=((j%py)+py)%py;const i1=i+1===px?0:i+1,j0=j*px,j1=(j+1===py?0:j+1)*px,a=T[j0+i],b=T[j1+i];return a+(T[j0+i1]-a)*u+(b+(T[j1+i1]-b)*u-a-(T[j0+i1]-a)*u)*v;};}
function r20Tex(k){if(R20.tex[k])return R20.tex[k];const lane=k==='snow'||k==='asp',W=256,H=lane?512:256,mw=lane?10:6,mh=lane?24:6,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},c=cv(W,H),g=c.getContext('2d'),R=rng(77),q=W/mw,qh=H/mh;
 if(k==='asp'||k==='gasp'){// 柏油：主線同一張顆粒貼圖乘上底色，再畫磨亮的輪跡、補丁、裂縫、標線
  g.fillStyle='#7b7e83';g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';const im=f24RoadTexS().image;for(let y=0;y<H;y+=128)for(let x=0;x<W;x+=64)g.drawImage(im,x,y,64,128);g.globalCompositeOperation='source-over';
  for(let i=0;i<(lane?5:2);i++){const w=18+R()*50,h=24+R()*70;g.fillStyle='rgba('+(R()<.6?'88,91,96':'132,134,137')+',.42)';g.fillRect(R()*(W-w),R()*(H-h),w,h);}
  if(lane){for(const p of[-3.02,-1.52,1.48,2.98]){const x=(p+5)*q,G=g.createLinearGradient(x-12,0,x+12,0);G.addColorStop(0,'rgba(170,173,177,0)');G.addColorStop(.5,'rgba(170,173,177,.20)');G.addColorStop(1,'rgba(170,173,177,0)');g.fillStyle=G;g.fillRect(x-12,0,24,H);}
   for(const s of[-1,1]){const x=(5+s*4.6)*q;g.fillStyle='rgba(60,62,66,.22)';g.fillRect(x-10,0,20,H);}g.fillStyle='rgba(222,223,221,.92)';for(let m=0;m<mh;m+=6)g.fillRect(5*q-2,m*qh,4,3*qh);g.fillStyle='rgba(210,211,209,.85)';for(const s of[-1,1])g.fillRect((5+s*4.25)*q-2,0,4,H);
   g.fillStyle='rgba(112,115,120,.55)';for(let i=0;i<260;i++){const x=(5+[0,-4.25,4.25][i%3])*q+(R()-.5)*5;g.fillRect(x,R()*H,1+R()*2,1+R()*5);}}
  g.strokeStyle='rgba(46,48,52,.5)';for(let i=0;i<(lane?9:4);i++){let x=R()*W,y=R()*H;g.lineWidth=.8+R()*.8;g.beginPath();g.moveTo(x,y);for(let e=0;e<9;e++){x+=(R()-.5)*20;y+=8+R()*10;g.lineTo(x,y);}g.stroke();}}
 else{// 雪：半解析度算好底圖再放大，最後撒雪粒
  const w=W/2,h=H/2,c1=cv(w,h),g1=c1.getContext('2d'),I=g1.createImageData(w,h),D=I.data,n0=r20Noise(mw,mh,3),n1=r20Noise(mw*3,mh*3,11),n2=r20Noise(mw*9,mh*9,23),nl=r20Noise(1,mh/2,51),RT=[-3.02,-1.52,1.48,2.98];
  for(let j=0;j<h;j++){const y=j/h*mh,wv=.08*Math.sin(y/mh*6.283+.7)+.045*Math.sin(y/mh*6.283*3),ww=lane?RT.map((_,p)=>.23+.06*nl(p*.37,y/2)):null;for(let i=0;i<w;i++){const x=i/w*mw,a=n0(x,y),b=n1(x*3,y*3),e=n2(x*9,y*9),o=(j*w+i)*4;let r,gg,bb;
   if(lane){const cx=x-5+wv;let ru=0;for(let p=0;p<4;p++){const d=(cx-RT[p])/ww[p];if(d>-1.6&&d<1.6){const d2=d*d;ru=Math.exp(-d2*d2)*(.72+.34*n0(x+p*2.3,y));}}
    const ac=Math.abs(cx),sd=r20Sm(3.6,4.7,ac),m=clamp((ru-.22-.30*b-.12*(e-.5))*2.1,0,1)*(1-sd)*.86,s=228+(a-.5)*16+(b-.5)*12+(e-.5)*8-clamp(1-ac/3.7,0,1)*.42*(.55+.6*a)*(1-sd)*42,wet=112+(a-.5)*22+(e-.5)*18;r=lerp(s-4,wet,m);gg=lerp(s+1,wet+4,m);bb=lerp(s+9,wet+11,m);}   // 輪跡＝露出一點濕柏油；兩條輪跡之間壓實、偏灰
   else{const s=236+(a-.5)*14+(b-.5)*10+(e-.5)*5,m=clamp((n0(x+1.3,y+.4)*.55+b*.35+e*.10-.40)*2.4,0,1)*.42;r=lerp(s-6,152,m);gg=lerp(s-1,159,m);bb=lerp(s+6,169,m);}
   D[o]=r;D[o+1]=gg;D[o+2]=bb;D[o+3]=255;}}
  g1.putImageData(I,0,0);g.drawImage(c1,0,0,W,H);for(let i=0;i<(lane?1500:700);i++){g.fillStyle=R()<.55?'rgba(255,255,255,.30)':'rgba(120,135,155,.16)';g.fillRect(R()*W,R()*H,1+R()*1.6,1+R()*1.6);}}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.userData={shared:true};return R20.tex[k]=t;}
function r20Mat(k,vc){const id=k+(vc?1:0);if(!R20.mat[id]){const m=new THREE.MeshLambertMaterial({map:r20NR(()=>r20Tex(k)),vertexColors:!!vc});m.userData.shared=true;R20.mat[id]=m;}return R20.mat[id];}
// 小路的路面：左右兩邊各一條（主線的路面不蓋），高度跟著地形
function r20Road(J){const P=[],U=[],C=[],ix=[],V=[-5.02,-2.5,0,2.5,5.02];for(const q of[0,1]){const sg=q?-1:1,L0=J.L[q];if(L0<20)continue;const E=J.carve?Math.min(55,L0+9):L0,us=[2.95,3.86,6,10,18,25,32,44].filter(u=>u<E-1);for(let u=56;u<E-1;u+=12)us.push(u);us.push(E);const b=P.length/3;
  us.forEach((u,i)=>{const y=r20Ax(J,u)+(i===0?.078:i===1?.066:.045),k=J.win?.9+.1*r20Sm(5,30,u):1;for(const v of V){const p=J.P(sg*u,v);P.push(p.x,y,p.z);U.push((v*sg+5.02)/10.04,u/24+(q?.37:0));C.push(k,k,k);}});
  for(let i=0;i<us.length-1;i++)for(let j=0;j<V.length-1;j++){const a=b+i*V.length+j,c=a+V.length;if(q)ix.push(a,c,a+1,a+1,c,c+1);else ix.push(a,a+1,c,a+1,c+1,c);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,r20Mat(J.win?'snow':'asp',1));m.receiveShadow=true;m.userData.g8=true;m.userData.r20='road';return m;}
// 原本的素灰板子：小路的拿掉（上面重畫），其他（直角路口的支路、停車場）換有紋理的材質
function r20Planes(lv){const win=r20Is(lv)?!R20.sum:!v21sOn(lv);let n=0;const gone=[],hx=new Set([0x60656b,0x5d6268,0xc9d0d7,0x55585c]);
 world.traverse(o=>{const g=o.geometry,m=o.material;if(!o.isMesh||!g||g.type!=='PlaneGeometry'||!m||!m.color||m.map)return;const w=g.parameters.width,h=g.parameters.height;
  if(win&&r20Is(lv)&&m.type==='MeshBasicMaterial'&&(w===.15&&h===3||w===.12&&h===5.2)){gone.push(o);return;}   // 支路的中央虛線：雪蓋住了
  if(win&&r20Is(lv)&&w>500&&m.color.getHex()===0xe9eef3){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/19,uv.getY(i)*h/19);uv.needsUpdate=true;o.material=r20Mat('gsnow');return;}   // 市區關的大地面：原本是全白一片
  if(m.type==='MeshBasicMaterial'||!hx.has(m.color.getHex())||w<7)return;
  if(w===10&&(h===64||h===90)&&R20.J.some(J=>Math.hypot(o.position.x-J.x,o.position.z-J.z)<2.5)){gone.push(o);return;}
  if(win&&!r20Is(lv))return;
  const lane=h>=w*1.8,uv=g.attributes.uv,ku=lane?1:w/6,kv=lane?h/24:h/6;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*ku,uv.getY(i)*kv);uv.needsUpdate=true;o.material=r20Mat(win?(lane?'snow':'gsnow'):(lane?'asp':'gasp'));o.receiveShadow=true;n++;});
 for(const o of gone){if(o.parent)o.parent.remove(o);o.geometry.dispose();}R20.n.planes=n;R20.n.gone=gone.length;}
// 市區關的小路兩旁：雪堆（冬天）／路緣石＋人行道（其他季節）
function r20Sides(J,grp){for(const q of[0,1]){const sg=q?-1:1,L0=J.L[q];if(L0<20)continue;for(const e of[1,-1]){const u0=J.win?4.0:4.05,step=J.win?1.6:6,rows=Math.ceil((L0+3-u0)/step)+1;
   if(J.win){const VD=[5.06,5.2,5.34,5.55,5.82,6.05,6.3,7.1,7.35,7.8,8.5],VH=[.03,.30,.52,.66,.60,.40,.16,.14,.30,.28,.0],m=R20.sg(rows,VD.length,(r,c)=>{const rr=sg*e>0?rows-1-r:r,u=Math.min(L0+3,u0+rr*step),nf=.38+.62*r20Sm(4.0,8.5,u),p=J.P(sg*u,e*(VD[c]+(c>5?0:.12*Math.sin(u*.5+e)))),wv=1+.18*Math.sin(u*.43+e*2+sg)+.12*Math.sin(u*1.07+e);let h=VH[c]*wv*(c<6?nf:r20Sm(9,13,u)*r20Gap(u,e*3+sg));if(c>3&&c<10)h=Math.max(h,(c<9?.40:.2)*(1-r20Sm(5.5,8.5,u)));const col=c===0?[.70,.70,.70]:c===1?[.82,.83,.85]:c===6||c===7?[.84,.86,.89]:[.955,.965,.98],n=.965+.035*r20H(u,c,e);
      return{x:p.x,y:J.y+h+(c?.02*(r20H(u,c,sg)-.5)*(h>.1?1:0):0),z:p.z,c:col.map(v=>v*n),u:VD[c]/1.8,v:u/1.8};},MAT.terrain,24);m.userData.g8=true;m.userData.r20='bank';grp.add(m);}
   else{const B=R20.wk,y=J.y,qd=(u1,u2,v1,v2,y1,y2,uv,cl)=>{const a=J.P(sg*u1,e*v1),b=J.P(sg*u2,e*v1),c=J.P(sg*u2,e*v2),d=J.P(sg*u1,e*v2),A=[[a.x,y+y1,a.z],[b.x,y+y1,b.z],[c.x,y+y2,c.z],[d.x,y+y2,d.z]];let n=s2Nrm(A[0],A[1],A[2]);if(n[1]<-.01){A.reverse();n=[-n[0],-n[1],-n[2]];}
      const W=uv||[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3]){B.P.push(...A[i]);B.N.push(...n);B.U.push(A[i][0]/2.4,A[i][2]/2.4);B.C.push(...cl);}};
     for(let u=u0;u<L0;u+=8){const u2=Math.min(L0,u+8);qd(u,u2,5.0,5.02,.02,.15,0,[.50,.50,.49]);qd(u,u2,5.02,5.2,.15,.155,0,[.70,.70,.68]);qd(u,u2,5.2,7.3,.155,.145,0,[.60,.57,.53]);qd(u,u2,7.3,9.2,.11,.02,0,[.46,.45,.42]);}}}}}
// 起點的便利商店：原本是白盒子 → 換成跟街上同一套的店（盒子還在，只是不畫，碰撞照舊）
{const _l=gameLotBuild;gameLotBuild=function(grp,lv,sp){const r=_l.apply(this,arguments);if(r20Is(lv)&&!R20.off&&R20.F.town)for(const g of grp.children)if(g.isGroup&&g.children.length>=5)for(const m of g.children){m.material=m.material.clone();m.material.visible=false;m.userData.r20='box';}return r;};}
function r20Store(C,R){const B=C.TB,hw=7,hd=4.5;v25Bldg(C,R,{w:14,dp:9,fl:1,fh:3.75,fam:'wPla',tint:v25c('#ebe8e1'),ground:'shop',roof:'flat',detail:false,litP:1});
 for(const[y0,y1,c]of[[3.18,4.02,'#2a6f8f'],[3.02,3.18,'#e8b84a']]){v25Box(C,B,-hw-.06,y0,hd-.02,hw+.06,y1,hd+.12,v25c(c),v25c(c));for(const s of[-1,1])v25Box(C,B,s*hw-.05,y0,-hd,s*hw+.05,y1,hd,v25c(c),v25c(c));}
 v25Sign(C,-1.9,3.24,1.9,3.96,hd+.14,'H',10);for(const x of[-4.6,1.8])v25Box(C,B,x,4.1,-2.2,x+1.7,5.0,-1.0,v25c('#cfd1cf'),v25c('#cfd1cf'));for(let i=0;i<2;i++){const x=hw-1.1-i*1.02;v25Box(C,B,x-.46,0,hd+.16,x+.46,1.85,hd+.9,v25c('#dcdddc'),v25c('#c8c9c8'),V25_UV.vend);}
 v25Box(C,B,-hw+.5,0,hd+.2,-hw+2.0,1.02,hd+.72,v25c('#d8d8d2'),v25c('#2a6f8f'));}
/* ---------- 5. 小路兩旁、平交道旁、路口四周的房子（跟街上同一套房子，併進同一批區塊，不多畫） ---------- */
// 在任意位置放一間：x,z＝中心，fx,fz＝正面朝哪（單位向量），y0＝地面
function r20Prop(s,x,z,fx,fz,y0,prio,fn){return v21sProp(clamp(s,16,totalLen-16),13,prio,C=>{const T=a=>[x+a[0]*fz+a[2]*fx,y0+a[1],z-a[0]*fx+a[2]*fz];Object.assign(C,{T,y0,x,z,Xx:fz,Xz:-fx,Zx:fx,Zz:fz});return fn(C);},0);}
const R20_BR={s:1205.15,len:150,half:2.5};   // 鐵道橋（[1.5-CARS15] 的 R15，在它自己的區塊裡，這裡抄一份位置）
const R20_CO=[];   // 不能蓋房子的長條：[x,z,ux,uz,長,半寬]
function r20Free(x,z,w,dp,fx,fz){const hw=w/2,hd=dp/2,Q=[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]].map(([a,b])=>[x+a*hw*fz+b*hd*fx,z-a*hw*fx+b*hd*fz]);
 for(const[px,pz]of Q){for(let j=0;j<pts.length;j+=3){const dx=pts[j].x-px,dz=pts[j].z-pz;if(dx*dx+dz*dz<60)return false;}
  for(const c of R20_CO){const dx=px-c[0],dz=pz-c[1],t=dx*c[2]+dz*c[3],n=Math.abs(dx*c[3]-dz*c[2]);if(t>-1&&t<c[4]&&n<c[5])return false;}
  const F=V21S.foot,cx=Math.floor(px/16),cz=Math.floor(pz/16);if(F)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=F.get((cx+i)+','+(cz+j));if(a)for(const f of a)if((f[0]-px)**2+(f[1]-pz)**2<(f[2]*.86)**2)return false;}}return true;}
// 樣板：18 間先各做一次（局部座標），之後照位置複製 → 兩百間房子只花複製的時間；同一季、同一畫質留著下次用
R20.tp=new Map();
function r20Tpl(snow){const key=[R20.b?'w':snow?'s':'o',hqLevel(),BLD.on?BLD.reg:'',R2.on?1:0].join();let L0=R20.tp.get(key);if(L0)return L0;L0=[];const R=rng(9120+(snow?7:0)),keep=[BLD.foot.length,BLD.rm.length,BLD.sc,BLD.sL,BLD.ti,BLD_SI,Object.assign({},BLD.n),V25.halo.length];
 for(let i=0;i<18;i++){const kind=i<12?'house':i<15?'shop':'apart',w=kind==='apart'?8.4+R()*2:6.8+R()*2.8,dp=7+R()*2,fl=i%4===1||kind==='shop'&&i%2?3:2,C={T:a=>[a[0],a[1],a[2]],y0:0,x:i*13.7,z:i*7.1,Xx:1,Xz:0,Zx:0,Zz:1,s:null,prio:0,TB:[],L9:[],L:[],E:[],W:[]};
  if(kind==='shop')v25ArcShop(C,R,w,dp,fl,.9,{tone:i%3,snow});
  else if(kind==='apart')v25Bldg(C,R,{w,dp,fl:3,fam:i%2?'wTile':'wSid',apt:true,ground:'house',roof:'flat',balcony:true,litP:.4,snow});
  else v25Bldg(C,R,{w,dp:dp-.6,fl,fh:2.75,balcony:i%5<3,ground:i%3===2?'garage':'house',roof:['gable','gable','hip','gable','shed','flat'][i%6],roofCell:'rMetal',litP:.35,snow});
  if(snow&&!R20.b){r20Grn(C.TB,11,HQ_UV.hedge);r20Grn(C.L9,9);r20Grn(C.L,9);}
  L0.push({kind,w,dp,T:new Float32Array(C.TB),L9:new Float32Array(C.L9),L:new Float32Array(C.L)});}
 BLD.foot.length=keep[0];BLD.rm.length=keep[1];BLD.sc=keep[2];BLD.sL=keep[3];BLD.ti=keep[4];BLD_SI=keep[5];BLD.n=keep[6];V25.halo.length=keep[7];if(R20.tp.size>5)R20.tp.clear();R20.tp.set(key,L0);return L0;}
function r20Pick(R,kind,snow){const A=r20Tpl(snow),a=kind==='shop'?12:kind==='apart'?15:0,n=kind?3:18;let i;do{i=a+(R()*n|0);if(!kind&&i>11&&i<15)i-=12;}while(!kind&&(i===R20.l1||i===R20.l2));R20.l2=R20.l1;R20.l1=i;return A[i];}
function r20House(R,s,x,z,fx,fz,t,y0,prio){const w=t.w,dp=t.dp;r20Prop(s,x,z,fx,fz,y0,prio,C=>{const cp=(A,B,st)=>{for(let i=0;i<A.length;i+=st){const a=A[i],c=A[i+2],n=A[i+3],m=A[i+5];B.push(x+a*fz+c*fx,y0+A[i+1],z-a*fx+c*fz,n*fz+m*fx,A[i+4],m*fz-n*fx);for(let k=6;k<st;k++)B.push(A[i+k]);}};
  cp(t.T,C.TB,11);cp(t.L9,C.L9,9);if(t.L.length)cp(t.L,C.L,9);if(BLD.on)bldFoot(C.T,w/2,dp/2);});
 const n=Math.max(1,Math.round(Math.max(w,dp)/Math.min(w,dp)));for(let i=0;i<n;i++)v25MarkXZ(x,z,Math.min(w,dp)*.55);R20.n.houses=(R20.n.houses||0)+1;R20.hs.push([+x.toFixed(1),+z.toFixed(1),w,dp,fx,fz]);}
// 一排：P(t,w)＝沿著小路 t、離小路中心 w 的位置；朝小路
function r20Row(R,s,P,sd,t0,t1,off,o){o=o||{};let t=t0,k=0;const a=P(0,0),b=P(0,1),nx=(a.x-b.x)*sd,nz=(a.z-b.z)*sd;let tp=r20Pick(R,o.shop?'shop':null,o.snow);while(t<t1-5){const w=tp.w,dp=tp.dp,c=P(t+w/2,sd*(off+dp/2));
  if(!r20Free(c.x,c.z,w,dp,nx,nz)){t+=1.6;continue;}const y0=o.y?o.y(t+w/2):0;r20House(R,s,c.x,c.z,nx,nz,tp,y0,t<34?0:t<70?1:2);tp=r20Pick(R,null,o.snow);k++;t+=w+(o.gap||.9)+R()*(o.gr||2.2);}return k;}
function r20End(R,s,x,z,nx,nz,y){const t=r20Pick(R,null);if(r20Free(x,z,t.w,t.dp,nx,nz))r20House(R,s,x,z,nx,nz,t,y,1);}
// 電線桿＋電線（小路旁；離主線 16 m 以上，車開不到）
function r20Poles(s,P,sd,t0,t1,w,y){let prev=null;for(let t=t0;t<=t1;t+=29){const p=P(t,sd*w),a=P(0,0),b=P(1,0),C=r20Prop(s,p.x,p.z,b.x-a.x,b.z-a.z,y,1,C=>{v21sCyl(C,C.L,0,0,-.4,9.6,.15,.11,7,f24c('#9fa2a3'));f24PoleKit({...C,T:q=>C.T([q[2],q[1],q[0]])},R20.R);}),T=q=>C.T([q[2],q[1],q[0]]);if(prev)f24Bundle(v21sChunk(clamp(s,16,totalLen-16)).L[1],prev,T);prev=T;}}
// 地面多高：這一關整條是平的，路邊那幾欄的高度也是固定的 → 直接算，不用一間一間往下打射線（蓋場景省約四分之一的時間）
const R20_GD=[3.85,4.0,4.35,4.9,5.6,6.6,7.6],R20_GH=[.06,.22,.38,.36,.22,.06,0];
function r20Gy(s,d){const a=Math.abs(d),y=pts[clamp(Math.round(s),0,pts.length-1)].y;if(a>=7.6||a<3.85)return y-.03;if(inCrossing(s))return y;const D=R20.b?R20_BD:R20_GD,H=R20.b?R20_BH:R20_GH;let c=0;while(c<D.length-2&&D[c+1]<a)c++;return y+lerp(H[c],H[c+1],(a-D[c])/(D[c+1]-D[c]));}
queueMicrotask(()=>{const _p=v21sPrep;v21sPrep=function(lv){const r=_p.apply(this,arguments);if(r20Is(lv)&&!R20.off&&R20.F.town){V21S.gy=r20Gy;for(let d=9;d<R20_BR.len;d+=6)for(const sd of[1,-1])V21S.mark(R20_BR.s,sd*d,5.5);}return r;};});   // 鐵道橋的路堤先佔位：房子不要蓋在路堤上
   // 一樣晚一點包：[2.0-SPEED] 也會換 V21S.gy
// 這一關長 1.3 km（市區關 0.8 km），蓋場景要跟市區關一樣快：公寓前的機車、第二排的房子（前排後面，多半看不到）減量
R20.sc=0;{const _s=f24Scooter;f24Scooter=function(){if(R20.fb&&(R20.sc=R20.sc*5+3&7)>2)return;return _s.apply(this,arguments);};const _v=v21sVillage;v21sVillage=function(lv,a,b,side,o){return _v.call(this,lv,a,b,side,R20.fb?Object.assign({},o,{gap0:o.gap0+7,gap1:o.gap1+9}):o);};}
// 原野的樹：市區關蓋好馬上就整批丟掉（gameTownBuild）→ 一開始就不要種
{const _i=instChunks;instChunks=function(geo,mat){if(L===RULES_LV&&!R20.off&&R20.F.town&&(mat===MAT.tree||mat===MAT.birch||mat===MAT.twig)&&(geo===TREE_GEO||geo===BIRCH_TRUNK||geo===BIRCH_CROWN))return[new THREE.Object3D()];return _i.apply(this,arguments);};}
function r20Fill(lv){const R=R20.R=rng(20260+lv.key.length*131);R20.l1=R20.l2=-1;R20.hs=[];R20.n.houses=0;R20_CO.length=0;if(!R20.F.fill||R20.off)return;const J0=r20Js();
 for(const J of J0)for(const q of[0,1]){const sg=q?-1:1;R20_CO.push([J.x,J.z,J.l[0]*sg,J.l[1]*sg,J.L[q]+5,J.half+1.9]);}
 if(!r20Is(lv)){const ub=lv.urban||(lv.key==='sapporo'?[[2050,3350]]:lv.key==='karuizawa'?[[2400,3300]]:[]);for(const J of J0){if(!J.carve||!ub.some(u=>J.s>u[0]&&J.s<u[1]))continue;
   for(const q of[0,1]){if(J.L[q]<40)continue;const sg=q?-1:1,P=(t,w)=>J.P(sg*t,w);for(const sd of[1,-1])r20Row(R,J.s,P,sd,17,J.L[q]-2,8.6,{snow:true,gap:2.4,gr:4,y:t=>r20Ax(J,t)+.4});}}return;}
 const y=pts[0].y,sp=k=>(GRU.spots||[]).filter(q=>q.k===k);
 for(const q of sp('rail')){const X=q.s+4.5,h=pts[Math.round(q.s)].h,B=posAt(X,0),l=gLeft(h);for(const sg of[1,-1])R20_CO.push([B.x,B.z,l[0]*sg,l[1]*sg,160,4.6]);}
 {const p=posAt(R20_BR.s,0),l=gLeft(p.h);for(const sg of[1,-1])R20_CO.push([p.x,p.z,l[0]*sg,l[1]*sg,R20_BR.len+4,R20_BR.half+1.4]);}
 const EX=sp('exit')[0];if(EX){const h=pts[Math.round(EX.s)].h,B0=posAt(EX.s,0),A=(xi,la)=>gAt(B0,h,xi,la),n0=A(0,0),n1=A(0,-1),bc=A(-9,12.5);R20_CO.push([A(-24,0).x,A(-24,0).z,...gFwd(h),32,17.5],[A(EX.R,0).x,A(EX.R,0).z,...gLeft(h),66,6]);r20Prop(20,bc.x,bc.z,n1.x-n0.x,n1.z-n0.z,y,0,C=>r20Store(C,R));
  const P=(t,w)=>A(EX.R+w,t);r20Row(R,20,P,1,-34,64,7.9,{shop:1});r20Row(R,20,P,-1,19,62,7.9,{});r20Row(R,20,P,-1,-70,-18,7.9,{});for(const o of[-9.6,0,9.6]){const p=A(EX.R+o,71);r20End(R,20,p.x,p.z,n1.x-n0.x,n1.z-n0.z,y);}
  r20Row(R,20,(t,w)=>A(-31+w,t),-1,-24,26,0,{});}   // 停車場後面一排
 const turn=[];for(const k of['rturn','lturn'])for(const q of sp(k)){const h=pts[Math.round(q.s)].h,B=posAt(q.s,0),side=k==='lturn'?-1:1,A=(xi,la)=>gAt(B,h,xi,la),f=gFwd(h),l=gLeft(h),c=A(q.R,0);turn.push({q,A,side});R20_CO.push([c.x,c.z,f[0],f[1],96,6.2],[c.x,c.z,l[0]*side,l[1]*side,62,6.2],[c.x,c.z,-f[0],-f[1],9,9]);}
 for(const J of J0)for(const q of[0,1]){const sg=q?-1:1,L0=J.L[q],P=(t,w)=>J.P(sg*t,w);for(const sd of[1,-1])r20Row(R,J.s,P,sd,8.2,L0-1,7.9,{shop:sd>0});
   r20Poles(J.s,P,q?1:-1,17,L0-4,7.6,y);   // 盡頭：一排房子擋住視線
   for(const o of[-9.6,0,9.6]){const p=P(L0+9.5,o),n=J.P(-sg,0),nx=n.x-J.x,nz=n.z-J.z;r20End(R,J.s,p.x,p.z,nx,nz,y);}}
 // 平交道旁：一排房子背對鐵軌
 for(const q of sp('rail')){const X=q.s+4.5,h=pts[Math.round(q.s)].h,B=posAt(X,0),f=gFwd(h),l=gLeft(h);for(const sg of[1,-1]){const P=(t,w)=>({x:B.x+l[0]*sg*t+f[0]*w,z:B.z+l[1]*sg*t+f[1]*w});for(const sd of[1,-1]){let t=15;let tp=r20Pick(R,null);while(t<(q.alarm?66:52)){const w=tp.w,dp=tp.dp,c=P(t+w/2,sd*(6.4+dp/2));if(r20Free(c.x,c.z,w,dp,f[0]*sd,f[1]*sd)){r20House(R,q.s,c.x,c.z,f[0]*sd,f[1]*sd,tp,y,t<44?1:2);tp=r20Pick(R,null);t+=w+1.2+R()*3;}else t+=1.8;}}}}
 // 直角路口：來的路、轉進去的路兩旁
 for(const T of turn){const s0=T.q.s,s1=s0+T.q.len;for(const sd of[1,-1]){r20Row(R,s0,(t,w)=>posAt(s0-5-t,w),-sd,1,30,8.2,{});r20Row(R,s1,(t,w)=>posAt(s1+4+t,w),sd,1,30,8.2,{});}}
}   // 直角路口的兩條支路旁邊，[1.3-TURN] 本來就會蓋（三種畫質都有）
{const _b=v21sBuild;v21sBuild=function(lv){R20.fb=r20Is(lv)&&!R20.off;R20.sc=0;let r;try{r=_b.apply(this,arguments);if(R20.fb)r20Fill(lv);}catch(e){r20Log(e,'fill');}finally{R20.fb=false;}return r;};
 const _v=v25Build;v25Build=function(lv){const r=_v.apply(this,arguments);if(!r20Is(lv)&&V25.winter&&V25.ch)try{r20Fill(lv);}catch(e){r20Log(e,'fill w');}return r;};}
/* ---------- 6. 蓋完之後 ---------- */
// 雪地的小路：遠端兩旁種積雪的針葉樹（離主線 18 m 以上，車開不到）
function r20Firs(J,B){const R=rng(J.s*31+7|0);for(const q of[0,1]){const L0=J.L[q],sg=q?-1:1;if(L0<30)continue;for(let i=0;i<9;i++){const e=i%2?1:-1,u=i<3?L0-1+R()*7:18+R()*(L0-22),v=e*(i<3?6.6+R()*5:9+R()*5),p=J.P(sg*u,v),au=Math.abs(u);if((R20.hs||[]).some(h=>Math.hypot(h[0]-p.x,h[1]-p.z)<Math.max(h[2],h[3])*.5+2.2))continue;
   r20Fir((a,b,c,col,o)=>{let n=s2Nrm(a,b,c);const mx=(a[0]+b[0]+c[0])/3-p.x,mz=(a[2]+b[2]+c[2])/3-p.z;if(o>=0?n[0]*mx+n[2]*mz+n[1]*.2<0:n[1]>0){n=[-n[0],-n[1],-n[2]];const t=b;b=c;c=t;}for(const w of[a,b,c]){B.P.push(w[0],w[1],w[2]);B.N.push(n[0],n[1],n[2]);B.C.push(col[0],col[1],col[2]);}},p.x,r20Ax(J,au)+.35,p.z,6.5+R()*4.5,1.5+R()*.6,7,R);}}}
// 直角路口（[1.3-TURN]）的地面、人行道、屋頂：冬天蓋雪
function r20TurnSnow(){const m=TN.hqm;if(!m||TN.world!==world)return;const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,w=tnUV(TN_A.WH),W=[(w[0]+w[2])/2,(w[1]+w[3])/2],y0=pts[0].y;for(let i=0;i+3<=P.count;i+=3){if(N.getY(i)<.5)continue;const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3-y0,r=C.getX(i);let c;if(y<.1&&r<.45)c=[.52,.555,.61];else if(y<.1&&r>.9)c=[.93,.945,.96];else if(y<.2&&r>.72)c=[.76,.80,.85];else c=y<.1?[.80,.845,.905]:R20_S;for(let q=0;q<3;q++){C.setXYZ(i+q,c[0],c[1],c[2]);U.setXY(i+q,W[0],W[1]);}}C.needsUpdate=true;U.needsUpdate=true;}
// 停止線和「止まれ」字：路面本來就積雪的關卡只加一點點磨損，一定要比 1.9.1 清楚（停在哪裡就看這條線；trule20 的 mark 會比）
let R20_TX=null;
function r20StopTex(){if(R20_TX)return R20_TX;const mk=(w,h,f)=>canvasTex(w,h,(g)=>{f(g);const R=rng(909);g.globalCompositeOperation='destination-out';for(let i=0;i<w*h/420;i++){const x=R()*w,y=R()*h,s=1.2+R()*(R()<.1?6:2.6);g.fillStyle='rgba(0,0,0,'+(.25+R()*.45)+')';g.beginPath();g.ellipse(x,y,s,s*(.4+R()*.6),R()*3,0,7);g.fill();}g.globalCompositeOperation='source-over';});
 return R20_TX={t:mk(256,256,g=>{g.clearRect(0,0,256,256);g.fillStyle='#f4f4f4';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(128,128);g.scale(1,1.9);g.font='900 74px '+GSIGN_FONT;g.fillText('止まれ',0,0);g.restore();})};}
function r20StopMarks(lv){const T0=GTXT['止まれ'];for(const J of R20.J){if(J.k!=='stop'||!J.win)continue;const k=lv.surf(J.X-3),S=SURF[k];if(S&&S.mark)continue;const c=posAt(J.X-3.6,1.5),cx=c.x,cz=c.z;world.traverse(o=>{if(!o.isMesh||!o.geometry||o.geometry.type!=='PlaneGeometry')return;const m=o.material;if(m.map&&m.map===T0&&Math.hypot(o.position.x-cx,o.position.z-cz)<1.5){m.map=r20StopTex().t;m.opacity=Math.max(m.opacity,.92);m.needsUpdate=true;}});}
 // 積雪路面的停止線（止まれ、平交道）：線本身照舊，底下加一塊掃開雪、露出濕柏油的深色底 → 白線在白雪上看得清楚
 const win=r20Is(lv)?!R20.sum:!v21sOn(lv);if(!win||lv.quiz||lv.pad)return;for(const q of GRU.spots){if(q.k!=='stop'&&q.k!=='rail')continue;const S=SURF[lv.surf(q.s-1)];if(S&&S.mark)continue;const i=clamp(Math.round(q.s),2,pts.length-3),p=posAt(q.s-.225,1.5),m=gPlane(p.x,p.z,p.y+.03,pts[i].h,1.5,3.7,R20.mat.sw||(R20.mat.sw=r20SwMat()));m.rotation.x-=Math.atan2(pts[i+2].y-pts[i-2].y,4);m.userData.r20='sw';m.renderOrder=-1;world.add(m);}}
function r20SwMat(){return r20NR(()=>{const t=canvasTex(224,96,(g,w,h)=>{g.clearRect(0,0,w,h);const R=rng(515);for(let i=0;i<170;i++){const x=w/2+(R()-.5)*w*.80,y=h/2+(R()-.5)*h*.52,r=8+R()*12,G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(78,83,91,.32)');G.addColorStop(1,'rgba(78,83,91,0)');g.fillStyle=G;g.fillRect(x-r,y-r,2*r,2*r);}g.fillStyle='rgba(222,228,236,.42)';for(let i=0;i<60;i++)g.fillRect(w*.08+R()*w*.84,h*.16+R()*h*.68,1+R()*3,1+R()*2);});t.userData={shared:true};
  const m=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false});m.userData.shared=true;return m;});}
// 平交道的道碴：冬天蓋雪（枕木、鐵軌還看得到）；往兩邊接長到 150 m（火車從那裡開過來）
function r20Rail(lv,B){const win=r20Is(lv)?!R20.sum:!v21sOn(lv);if(win)world.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.color||m.map||m.userData.r20)return;const h=m.color.getHex();if(h===0x6c655d&&o.geometry.type==='PlaneGeometry')m.color.setHex(0xd3dae1);else if(h===0x4d3e31&&o.isInstancedMesh)m.color.setHex(0x93897f);else return;m.userData.r20=1;});
 if(!r20Is(lv))return;const c1=win?[.66,.71,.77]:[.15,.13,.11],c2=[.32,.35,.38],box=(a,b,w,y0,y1,c)=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,q=(p,n)=>{for(const i of[0,1,2,0,2,3]){B.P.push(...p[i]);B.N.push(...n);B.C.push(...c);}};q([[a.x+nx,y1,a.z+nz],[b.x+nx,y1,b.z+nz],[b.x-nx,y1,b.z-nz],[a.x-nx,y1,a.z-nz]],[0,1,0]);if(y1>y0)for(const s of[1,-1])q([[a.x+nx*s,y0,a.z+nz*s],[b.x+nx*s,y0,b.z+nz*s],[b.x+nx*s,y1,b.z+nz*s],[a.x+nx*s,y1,a.z+nz*s]],[nx/w*s,0,nz/w*s]);};
 for(const q of GRU.spots)if(q.k==='rail'){const X=q.s+4.5,T=posAt(X,0),h=pts[Math.round(q.s)].h,l=gLeft(h),f=gFwd(h);for(const sg of[1,-1]){const A=(t,w)=>({x:T.x+l[0]*sg*t+f[0]*w,z:T.z+l[1]*sg*t+f[1]*w});box(A(79.9,0),A(152,0),1.7,T.y+.03,T.y+.03,c1);for(const o of[-.53,.53])box(A(79.9,o),A(152,o),.035,T.y+.04,T.y+.14,c2);}}}
// 路口開放區裡車開得到的房子：登記碰撞盒（跟 [1.3-TURN] 同一套；其他房子前面有雪堆／路緣的牆擋著，到不了）
function r20Boxes(){if(TN.world!==world||!R20.hs)return;let n=0;for(const[x,z,w,dp,fx,fz]of R20.hs){let bi=0,bd=1e18;for(let i=0;i<pts.length;i+=4){const d=(pts[i].x-x)**2+(pts[i].z-z)**2;if(d<bd){bd=d;bi=i;}}if(bd>900)continue;const B=tnBox({s:bi},x+fx*.4,z+fz*.4,fx,fz,dp/2+.3,w/2-.05,6,'r20');if(!B)continue;n++;
  for(let k=Math.floor((B.s0-2)/10);k<=Math.floor((B.s1+2)/10);k++){let a=TN.bk.get(k);if(!a)TN.bk.set(k,a=[]);a.push(B);}}R20.n.box=n;}
{const _o=tnBoxOn;tnBoxOn=function(B){return B.tn==='r20'?!!world&&R20.world===world:_o.apply(this,arguments);};}
// [1.3-TURN] 查「哪裡已經有東西」時會走過整個場景每個頂點：這一關長、房子多 → 離路口遠的整塊先跳過（標準畫質只用來放方向牌，130 m 內就夠；高畫質 280 m，跟它自己的範圍一樣）
{const _o=tnOcc;tnOcc=function(J0){if(!r20Is(TN.lv)||R20.off||!world)return _o.apply(this,arguments);const far=[],R=hqLevel()<1?130:280,v=new THREE.Vector3();world.updateMatrixWorld(true);world.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isInstancedMesh||!g||o.userData.dims)return;if(!g.boundingSphere)g.computeBoundingSphere();v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(J0.every(J=>{const c=J.P(J.R,0);return Math.hypot(v.x-c.x,v.z-c.z)>R+g.boundingSphere.radius;})){o.userData.dims=1;far.push(o);}});
  try{return _o.apply(this,arguments);}finally{for(const o of far)delete o.userData.dims;}};}
function r20Post(lv){const t0=performance.now();R20.grp=null;R20.world=world;R20.n.J=R20.J.length;if(R20.off||!world||!lv||lv.quiz||lv.pad)return;r20NR(()=>{const J0=r20Js(),grp=new THREE.Group();grp.name='r20';grp.userData.g8=true;const B={P:[],N:[],C:[]};R20.wk={P:[],N:[],U:[],C:[]};
  if(R20.F.side){r20Planes(lv);for(const J of J0){grp.add(r20Road(J));if(J.town)r20Sides(J,grp);if(J.carve)r20Firs(J,B);}r20StopMarks(lv);r20Rail(lv,B);}
  if(r20Win(lv)){r20TurnSnow();r20BankTrim();}
  if(r20Is(lv))try{r20Bridge();r20Signs();}catch(e){r20Log(e,'signs');}
  if(r20Is(lv))r20Boxes();
  if(B.P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.C,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,R20.mat.v||(R20.mat.v=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));m.userData.r20='v';R20.mat.v.userData.shared=true;grp.add(m);}
  const K=R20.wk;R20.wk=null;if(K.P.length){const g=new THREE.BufferGeometry();for(const[n,a,c]of[['position',K.P,3],['normal',K.N,3],['uv',K.U,2],['color',K.C,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,c));g.computeBoundingSphere();const m=new THREE.Mesh(g,r20Mat('gasp',1));m.receiveShadow=true;m.userData.r20='walk';grp.add(m);}
  if(grp.children.length){world.add(grp);R20.grp=grp;}});R20.ms=performance.now()-t0;}
// 冬天市區關：小路轉角的雪堆撞得到（看得到＝撞得到）。只管路口開放區裡、車道外、小路以外的那兩個轉角
{const _w=wallAt;wallAt=function(s,d){const r=_w(s,d);if(r||!L||R20.off||!R20.J.length||R20.Jp!==pts)return r;const ad=Math.abs(d);if(ad<=BANK)return r;for(const J of R20.J){if(!J.win||J.nose>9)continue;const v=s-J.s,a=Math.abs(v);if(a>7.2||a<=5.15)continue;WA.ax=1;WA.sgn=v>0?1:-1;WA.p=a-5.15;WA.kind='snow';const q=ad-BANK;if(q<WA.p){WA.ax=0;WA.sgn=d>0?1:-1;WA.p=q;}return true;}return r;};}
// 鐵道橋（[1.5-CARS15] r15Build）：這一關是平的，兩側路堤的底照平地算（原本拿到換掉以前的地形，浮在空中 1.5 m）；黃黑斜紋往外挪 1.2 公分，不跟後面的黑板同一個平面
// 它在自己的區塊裡，外面拿不到函式 → 蓋這一關時 visTerrYsafe 換成平地（下面的 buildWorld），蓋好以後再找到那個網格改斜紋
function r20Bridge(){for(const m of world.children){if(!m.isMesh||!m.userData.r15||m.userData.r20z)continue;m.userData.r20z=1;const P=m.geometry.attributes.position,C=m.geometry.attributes.color;for(let i=0;i<P.count;i++){const z=P.getZ(i);if(Math.abs(Math.abs(z)-1.75)<.002&&C.getX(i)>.6&&C.getZ(i)<.15&&C.getY(i)>.4)P.setZ(i,z+Math.sign(z)*.012);}P.needsUpdate=true;}}
// 街上的招牌（橫的 gameTownSigns、直的 v22sBlades）照原本方塊房子的牆擺，換成有凹凸的房子以後離牆約 1.3 m 浮在空中 → 往牆上貼；附近沒有平的牆就不掛
function r20Signs(){const S=[],M=new THREE.Matrix4();for(const o of world.children){if(!o.isInstancedMesh||!o.geometry.attributes.uvOff)continue;const k=o.material.customProgramCacheKey(),bl=k==='v22blade';if(k!=='g11sign'&&!bl)continue;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const e=M.elements;if(!e[0]&&!e[2]&&!e[8])continue;const lc=locate(e[12],e[14],0);let nx,nz;const br=Math.abs(lc.s-R20_BR.s)<10;if(bl){const c=posAt(lc.s,0),q=(e[12]-c.x)*e[0]+(e[14]-c.z)*e[2]>0?-1:1;nx=e[0]*q;nz=e[2]*q;}else{nx=e[8];nz=e[10];}S.push({o,i,bl,br,x:e[12],y:e[13],z:e[14],nx,nz,T:[]});}}
 R20.sg0={n:S.length,move:0,hide:0};if(!S.length)return;const G=new Map(),cl=v=>Math.floor(v/4);for(const q of S)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(cl(q.x)+a)*100003+cl(q.z)+b;let L0=G.get(k);if(!L0)G.set(k,L0=[]);L0.push(q);}
 // 招牌附近的牆面三角形（合併好的街景塊只走一遍）
 world.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.geometry)return;let u=0;for(let p=m;p&&p!==world;p=p.parent){const d=p.userData;if(d.v21s||d.v25||d.s2)u=1;}if(!u||m.material.transparent)return;const A=m.geometry.attributes.position,a=A.isInterleavedBufferAttribute?A.data.array:A.array,st=A.isInterleavedBufferAttribute?A.data.stride:A.itemSize,of=A.offset||0,I=m.geometry.index&&m.geometry.index.array,n=I?I.length:A.count;
  for(let t=0;t+2<n;t+=3){const i=(I?I[t]:t)*st+of,j=(I?I[t+1]:t+1)*st+of,k=(I?I[t+2]:t+2)*st+of,ya=a[i+1],yb=a[j+1],yc=a[k+1];if(Math.max(ya,yb,yc)<2||Math.min(ya,yb,yc)>5)continue;const x0=Math.min(a[i],a[j],a[k]),x1=Math.max(a[i],a[j],a[k]),z0=Math.min(a[i+2],a[j+2],a[k+2]),z1=Math.max(a[i+2],a[j+2],a[k+2]);if(x1-x0>24||z1-z0>24)continue;
   let R=null;for(let c=cl(x0);c<=cl(x1);c++)for(let d=cl(z0);d<=cl(z1);d++){const L0=G.get(c*100003+d);if(L0){R=R||[a[i],ya,a[i+2],a[j]-a[i],yb-ya,a[j+2]-a[i+2],a[k]-a[i],yc-ya,a[k+2]-a[i+2]];for(const q of L0)if(q.T[q.T.length-1]!==R)q.T.push(R);}}}});
 const ray=(T,ox,oy,oz,dx,dz)=>{let b=1e9;for(const r of T){const px=-dz*r[7],py=dz*r[6]-dx*r[8],pz=dx*r[7],dt=r[3]*px+r[4]*py+r[5]*pz;if(Math.abs(dt)<1e-7)continue;const tx=ox-r[0],ty=oy-r[1],tz=oz-r[2],u=(tx*px+ty*py+tz*pz)/dt;if(u<0||u>1)continue;const qx=ty*r[5]-tz*r[4],qy=tz*r[3]-tx*r[5],qz=tx*r[4]-ty*r[3],v=(dx*qx+dz*qz)/dt;if(v<0||u+v>1)continue;const t=(r[6]*qx+r[7]*qy+r[8]*qz)/dt;if(t>0&&t<b)b=t;}return b;};
 S.sort((a,b)=>(a.bl?1:0)-(b.bl?1:0));   // 橫的先掛。直的正面原本朝前進方向（開過來看到的是背面、反字）→ 轉 180 度
 const ch=new Set(),nw=new Map();for(const q of S){const ax=q.nz,az=-q.nx,pr=q.bl?[[0,0],[0,.68],[0,-.68]]:[[0,0],[1.2,.25],[-1.2,.25],[1.2,-.25],[-1.2,-.25]];let ok=null;
  if(!q.br)for(const[a,h]of[[0,0],[1.2,0],[-1.2,0],[0,.45],[2.3,0],[-2.3,0],[0,-.4],[1.2,.45],[-1.2,.45]]){let lo=1e9,hi=0;for(const[b,g]of pr){const t=ray(q.T,q.x+q.nx*2.2+ax*(a+b),q.y+h+g,q.z+q.nz*2.2+az*(a+b),-q.nx,-q.nz);lo=Math.min(lo,t);hi=Math.max(hi,t);}if(hi<4.6&&hi-lo<.16){ok=[a,h,2.2-lo+(q.bl?.37:.07)];break;}}
  q.o.getMatrixAt(q.i,M);const e=M.elements;if(ok&&q.bl&&S.some(p=>p!==q&&p.at&&Math.hypot(p.at[0]-q.x-ax*ok[0],p.at[1]-q.z-az*ok[0])<3.4))ok=null;   // 離別的招牌太近會疊在一起 → 不掛
  if(ok){e[12]=q.x+ax*ok[0]+q.nx*ok[2];e[13]=q.y+ok[1];e[14]=q.z+az*ok[0]+q.nz*ok[2];q.at=[e[12],e[14]];if(q.bl)for(const k of[0,1,2,8,9,10])e[k]=-e[k];R20.sg0.move++;}else{for(let k=0;k<11;k++)e[k]=0;R20.sg0.hide++;}q.o.setMatrixAt(q.i,M);ch.add(q.o);nw.set(q.x.toFixed(2)+','+q.z.toFixed(2),e.slice());}
 // 遠近分段（VIS2.win）另外存了一份矩陣，開過去時會拿那份蓋回來 → 一起改
 for(const w of VIS2.win)if(ch.has(w.o)){for(let k=0;k<w.n;k++){const e=nw.get(w.MS[k*16+12].toFixed(2)+','+w.MS[k*16+14].toFixed(2));if(e)w.MS.set(e,k*16);}VIS2.lastWinS=-1e9;}
 for(const o of ch)o.instanceMatrix.needsUpdate=true;}
/* 建世界：排在其他段落外面、[1.8.1-FLICK] 裡面 */
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _b=buildWorld;buildWorld=function(lv){R20.Jp=null;R20.J=[];if(r20Is(lv)){R20.sum=r20Sum();R20.win=!R20.sum;R20.b=R20.win&&!R20.off&&R20.F.town?1:0;R20.sb=R20.sum&&!R20.off?1:0;}else{R20.win=false;R20.b=R20.sb=0;}
  // 街景好幾處用 locate(x,z,0) 找東西在路線哪裡：那是從起點一格一格往下爬，這一關有三個直角彎會卡在彎角 → 房子轉錯方向、分到錯的區塊，有一間橫在 730 m 的馬路上。蓋這一關的時候先全線找最近的點再定位
  // 直立招牌、路邊的人（v22s）的亂數從開 App 起一路接著用，每次進關都不一樣 → 這一關每次從同一顆種子開始，別關的順序不動
  const _vr=V22S.R;if(r20Is(lv)&&!R20.off)V22S.R=rng(22301);
  const _vt=visTerrYsafe;if(r20Is(lv)&&!R20.off)visTerrYsafe=s=>pts[clamp(Math.round(s),0,pts.length-1)].y-.03;   // 這一關是平的（鐵道橋兩側的路堤用這個決定牆腳多深）
  const _lo=locate;if(r20Is(lv)&&!R20.off)locate=(x,z,h)=>{if(h!==0||!pts)return _lo(x,z,h);let b=0,bd=1e18;for(let i=0;i<pts.length;i+=3){const p=pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}}return _lo(x,z,b);};
  try{const r=_b.apply(this,arguments);R20.built=r20Is(lv)?(R20.sum?'other':'winter'):null;try{r20Post(lv);}catch(e){r20Log(e,'post');}return r;}finally{R20.b=R20.sb=0;locate=_lo;V22S.R=_vr;visTerrYsafe=_vt;}};}))));
// 冬天「依關卡」的天氣：前段雪停了，600 m 以後慢慢開始下（跟路面、文字一致）；自己選小雪／大雪就照選的
{const _u=updateSnow;updateSnow=function(){const r=_u.apply(this,arguments);if(L===RULES_LV&&!R20.sum&&!R20.off&&VISW.sel==='auto'){const n=flakeGeo.drawRange.count,k=state==='menu'?0:r20Sm(560,980,sim.s);if(n>0&&n<1e8)flakeGeo.setDrawRange(0,Math.round(n*k));}return r;};}
try{window.__r20=R20;R20.api={r20Sum,r20Js,r20Fill,r20Free,r20ZoneD,sync:r20Sync};}catch(e){}
/* ===== [2.0-RULE] end ===== */
