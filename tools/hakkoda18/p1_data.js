/* ===== [1.8-HKD] 新路線「青森八甲田 雪之迴廊」（春天 4 月、上山沒雪→雪牆 9 m；熱門路線 group:'trip'，完整版才能玩） =====
   設計、分段、事實來源：tools/hakkoda18/設計.md。原始碼 tools/hakkoda18/p1～p4，python3 tools/hakkoda18/inject.py 放到檔尾。
   路線（遊戲內壓縮約 2.9 km，玩家約 6 分鐘）：山麓（春天、沒雪）→ 路邊開始有殘雪 → 酸ヶ湯ゲート → 地獄沼的連續彎 →
     雪之迴廊入口 → 迴廊最高處（約 9 m，對向觀光巴士會車、路邊拍照的人）→ 傘松峠（視野打開）→ 雪原下坡 → 睡蓮沼停車場（停好拍一張）。
   重用：日光的地形／樹／教練方向盤（NK_KEYS 加 'hakkoda'，nkProf、nkTreesAdd、nkCoach）、富士的停車格、觀光巴士（BG_COACH）、人形系統。
   內部 season 用 'spring'：v19Sea 有值（非雪季的柏油路、護欄、夏季胎規則），v19SeaN＝0（遠山照雪山畫）。
   雪牆（這一段自己做，不用 v22 雪壁）：每側一條高度曲線 hdW、一條牆面位置 hdF，看到的牆面（hdWallBuild）、碰撞（hdWallAt）、地形（hdProf）都讀這兩條。
     牆面貼圖是程式畫的積雪分層；陰影照這一關的太陽方向和對面那道牆的高度算出來（hdShY），路面、牆面、抓地力（陰影裡＝再結冰、太陽下＝濕）用同一條線。
   太陽：這一關改成 4 月上午的高度（仰角 46°）；離開這一關就還原。時段固定白天（4/1～4/21 每天 18:00～隔天 9:00 夜間封閉）。 */
const HD18={err:0,lv:null,N:0,W:null,F:null,EL:null,ER:null,IC:null,mesh:[],lump:[],mt:null,wallMat:null,wallTex:null,ovMat:null,ovMatP:null,terr:[],road:[],dress:[],mp:null,photo:null,build:false,dents:[],sun:null,fogK:.52};
const HD_KEY='hakkoda';
function hdIs(lv){return !!(lv&&lv.key===HD_KEY);}
function hdLog(e,w){if(HD18.err++<6){console.warn('[1.8-HKD]',w,e);try{__elog(e,'hakkoda '+w);}catch(_){}}}
const hd18T=(zh,en)=>i18n17('HKD',zh,en);
NK_KEYS.add(HD_KEY);
/* ---------- 路線：分段（單位 m；r>0 左彎） ---------- */
const HD_SEG=[
 {len:90},{len:110,r:-320},{len:80},{len:100,r:260},{len:60},                                 // A 山麓 0–440
 {len:80,r:-180},{len:70},{len:90,r:150},{len:60},{len:100,r:-220},{len:60},                  // B 殘雪 440–900
 {len:130},{len:70,r:200},                                                                    // C 酸ヶ湯ゲート 900–1100
 {len:50},{len:72,r:-38},{len:84},{len:68,r:36},{len:62},                                     // D 地獄沼 1100–1436
 {len:60,r:150},{len:84},{len:80,r:-110},{len:66},{len:110,r:125},{len:56},{len:96,r:-100},{len:112},{len:86,r:140},{len:60},   // E、F 迴廊 1436–2246
 {len:100,r:150},{len:116},                                                                   // G 傘松峠 2246–2462
 {len:140,r:-420},{len:100},{len:120,r:300},{len:90},                                         // H 雪原 2462–2912
 {len:150}];                                                                                  // I 睡蓮沼 2912–3062（從 2822 起是直路）
const HD_P={A:0,B:440,GATE:1010,C:900,D:1100,E:1436,IN:1500,F:1560,PPL:1716,BUS:1950,TOP:1930,G:2246,PASS:2372,H:2462,I:2912,END:3062};
const HD_ICE=[[1492,1546],[1586,1634],[1766,1826],[1862,1908],[2144,2200],[2224,2268]];   // 昨天的融雪水流過、晚上又結冰的地方（中心；前後 16 m 漸淡，陰影裡才冰）
const HD_PK=[1690,1734];        // 迴廊裡除雪車掉頭用的凹處（右側）：拍照的人把車停在這裡
const HD_PL=[1043,1062];        // 過了酸ヶ湯ゲート右側的凹處：旋轉式除雪車停在這裡
const HD_LOT=[2944,3046];       // 睡蓮沼停車場（左側）
const HD_LOTD=9.4;
function hdKn(A,s){if(s<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(s<=A[i][0]){const a=A[i-1],b=A[i],t=(s-a[0])/(b[0]-a[0]),u=t*t*(3-2*t);return a[1]+(b[1]-a[1])*u;}return A[A.length-1][1];}
// 雪牆高度（m）：左、右側（左側在傘松峠之後壓低，看得到八甲田的山）
// 山下到酸ヶ湯慢慢長高（到膝蓋 → 到引擎蓋 → 到車窗），地獄沼追過車頂，1478–1515 那個看不到前面的左彎後面一口氣跳到 8 m
const HD_WL=[[0,0],[440,0],[540,.22],[660,.5],[780,.85],[900,1.15],[1010,1.4],[1085,1.5],[1128,.65],[1212,.65],[1262,2.5],[1400,3.3],[1452,3.6],[1478,4.4],[1512,7.4],[1545,8.1],[1700,8.4],[1840,8.9],[1930,9.4],[2050,8.8],[2160,7.4],[2246,5.6],[2310,3.2],[2372,1.5],[2462,1.0],[2800,.9],[3020,1.0],[3162,1.05]];
const HD_WR=[[0,0],[410,0],[520,.3],[640,.7],[780,1.1],[900,1.4],[1010,1.6],[1090,1.9],[1180,2.3],[1290,3.0],[1400,3.5],[1452,3.8],[1478,4.6],[1512,7.6],[1545,8.3],[1700,8.5],[1840,8.9],[1930,9.2],[2050,9.0],[2160,7.8],[2246,6.2],[2310,4.4],[2372,3.0],[2462,2.4],[2700,2.0],[2900,2.6],[3162,3.0]];
// 牆面離路中心（m）：迴廊裡 3.65（路肩積雪沒清，比平常窄），其他 4.0
const HD_FA=[[0,4.0],[1400,4.0],[1530,3.66],[2230,3.66],[2380,4.0],[3162,4.0]];
function hdNz(s,f,k,seed){return vnoise(s*f,k,seed)*2-1;}
function hdW0(s,sd){const b=hdKn(sd>0?HD_WL:HD_WR,s);if(b<.02)return 0;const k=Math.min(1,b/3),a=sd>0?1.7:7.3;
 return Math.max(0,b*(1+.055*hdNz(s,.016,a,811))+k*(.34*hdNz(s,.05,a+3,812)+.16*hdNz(s,.21,a+5,813)));}
function hdPocket(s,a,b,r){return s<a-r||s>b+r?0:s<a?(s-(a-r))/r:s>b?1-(s-b)/r:1;}
function hdF0(s,sd){let f=hdKn(HD_FA,s)+.05*hdNz(s,.09,sd>0?2.1:8.4,815);
 if(sd<0){const k=hdPocket(s,HD_PK[0],HD_PK[1],5),q=hdPocket(s,HD_PL[0],HD_PL[1],4);f=lerp(f,6.3,k);f=lerp(f,6.9,q);}
 else{const k=hdPocket(s,HD_LOT[0],HD_LOT[1],7);f=lerp(f,HD_LOTD,k);}
 return f;}
const HD_BAT=.06;               // 牆面微微往外倒：每高 1 m 往外 6 cm
// 太陽：4 月上午，仰角 46°；方位＝迴廊平均方向的「左後方」→ 左邊的牆擋住自己的車道、右邊的牆被照亮
const HD_ELV=46*Math.PI/180,HD_AZ=.2;
/* ---------- 每 1 m 一格的表（只在第一次用到時算一次） ---------- */
function hdTab(){if(HD18.W)return HD18;let a=0;const H=[0];for(const sg of HD_SEG){const n=Math.round(sg.len);for(let i=0;i<n;i++){a+=sg.r?1/sg.r:0;H.push(a);}}
 const N=H.length;HD18.N=N;HD18.H=H;HD18.W=[new Float32Array(N),new Float32Array(N)];HD18.F=[new Float32Array(N),new Float32Array(N)];
 for(let s=0;s<N;s++)for(const si of[0,1]){HD18.W[si][s]=hdW0(s,si?-1:1);HD18.F[si][s]=hdF0(s,si?-1:1);}
 let hm=0,n=0;for(let s=HD_P.F;s<HD_P.G;s++){hm+=H[s];n++;}hm/=n;const az=hm+Math.PI-HD_AZ;    // 從後面照過來、偏左
 HD18.sun=new THREE.Vector3(Math.sin(az)*Math.cos(HD_ELV),Math.sin(HD_ELV),Math.cos(az)*Math.cos(HD_ELV));HD18.az=az;HD18.hm=hm;
 // 陰影線：路面左緣（d=+3.9）、右緣（d=−3.9）離路面的高度，中間是直線
 HD18.EL=new Float32Array(N);HD18.ER=new Float32Array(N);HD18.IC=new Uint8Array(N);
 for(let s=0;s<N;s++){HD18.EL[s]=hdShY(s,3.9);HD18.ER[s]=hdShY(s,-3.9);}
 for(let s=0;s<N;s++)HD18.IC[s]=hdIceF(s,1.0)>.5||hdIceF(s,1.6)>.5||hdIceF(s,2.2)>.5?1:0;
 return HD18;}
const hdAt=(A,s)=>{const n=A.length-1,x=s<0?0:s>n?n:s,i=Math.min(n-1,Math.floor(x)),t=x-i;return A[i]+(A[i+1]-A[i])*t;};
function hdW(s,sd){return hdAt(hdTab().W[sd>0?0:1],s);}
function hdF(s,sd){return hdAt(hdTab().F[sd>0?0:1],s);}
// (s,d) 上方陰影線的高度（路面以上）：>0 ＝路面在陰影裡。擋住太陽的是太陽那一側的牆頂
function hdShY(s,d){const T=HD18,h=T.H[clamp(Math.round(s),0,T.N-1)],S=T.sun,l=S.x*Math.cos(h)-S.z*Math.sin(h),f=S.x*Math.sin(h)+S.z*Math.cos(h),al=Math.abs(l);if(al<.03)return-9;
 const sd=l>0?1:-1;let best=-9;for(let it=0,x=s;it<2;it++){const i=clamp(Math.round(x),0,T.N-1),w=T.W[sd>0?0:1][i],ft=T.F[sd>0?0:1][i]+HD_BAT*w,dist=ft-d*sd;if(dist<=0)return w;const k=dist/al;best=w-k*S.y;x=clamp(s+k*f,s-40,s+40);}
 return Math.max(-9,best);}
function hdE(s,d){const T=hdTab(),a=hdAt(T.EL,s),b=hdAt(T.ER,s);return lerp(b,a,(d+3.9)/7.8);}
/* 冰的厚薄 0～1（每 0.5 m × 0.39 m 一格）：陰影（邊緣漸淡、可以超出陰影線一點）× 前後漸淡 × 融水流過的形狀（順著路拉長、從牆腳斜斜流出來），中間有沒凍到的洞。
   畫面用同一張表當貼圖、抓地力用同一張表查：0.5 以上＝冰，0.3～0.5 是薄到透的邊（還抓得住）。 */
const HD_IF={s0:1440,s1:2300,ds:.5,nd:21,a:null,tex:null};
function hdIceTab(){const F=HD_IF;if(F.a)return F;const n=Math.round((F.s1-F.s0)/F.ds)+1,A=F.a=new Float32Array(n*F.nd);F.n=n;
 for(let i=0;i<n;i++){const s=F.s0+i*F.ds;let env=0;for(const[a,b]of HD_ICE){const w0=16+8*hdNz(a,.7,2.5,881),w1=16+8*hdNz(b,.7,4.5,881);env=Math.max(env,Math.min(CM.ss(a-w0,a+w0*.7,s),1-CM.ss(b-w1*.7,b+w1,s)));}
  const gap=.36*CM.ss(1470,1500,s)*(1-CM.ss(2250,2285,s));                                                             // 兩段之間：零星的薄冰，不是乾乾淨淨一塊柏油
  for(let j=0;j<F.nd;j++){const d=lerp(-3.9,3.9,j/(F.nd-1)),flow=s*.16+d*.55,big=fbmN(flow*.62,d*.42+s*.012,883,3),mid=vnoise(s*.42+d*.5,d*1.15,884),hole=vnoise(s*.23,d*.8+7,885);
   const e=hdE(s,d)+1.5*(big-.5)+.55*(mid-.5),sh=CM.ss(-.35,1.15,e),foot=.16*(CM.ss(1.4,3.6,d)+CM.ss(1.4,3.6,-d)*.6);       // 牆腳的水最多
   let v=sh*(Math.max(env*1.12,gap*(.4+1.1*big))+foot*env)-.62*CM.ss(.60,.86,hole)*(1-.45*env)-.42*(1-env)*CM.ss(.35,.65,mid);v+=.5*(big-.5)*sh*(1-.35*env);A[i*F.nd+j]=clamp(v,0,1);}}
 return F;}
function hdIceF(s,d){const F=hdIceTab(),x=(s-F.s0)/F.ds,y=(clamp(d,-3.9,3.9)+3.9)/7.8*(F.nd-1);if(!(x>=0)||x>=F.n-1)return 0;const i=Math.floor(x),j=Math.min(F.nd-2,Math.floor(y)),u=x-i,v=y-j,A=F.a,k=i*F.nd+j;return(A[k]*(1-v)+A[k+1]*v)*(1-u)+(A[k+F.nd]*(1-v)+A[k+F.nd+1]*v)*u;}
function hdSurf(s){if(HD18.build)return s<470?'dry':'wet';hdTab();return s<470?'dry':hdIceF(s,LANE)>.5?'ice':'wet';}
{const _sa=surfAt;surfAt=function(s,d){const k=_sa(s,d);if(!hdIs(L)||GSURF_OV||(k!=='ice'&&k!=='wet'))return k;return hdIceF(s,d)>.5?'ice':'wet';};}
// 結冰路段（教練提早放慢、提示用）：自己車道有冰的地方＋前後 6 m
function hdIceZ(i){const I=HD18.IC;return I[i]||I[Math.min(HD18.N-1,i+6)]||I[Math.max(0,i-6)];}
/* ---------- 地區、樹、季節 ---------- */
VIS4_MIX[HD_KEY]={con:[[0,.7],[6,.3]],toDec:.5,dec:[[15,.4],[16,.6]],und:[[21,.6],[22,.4]],snow:.3};
const hdL=h=>CM.lin(h);
// 青森トドマツ（オオシラビソ）：細長、深綠，枝上留一點雪；ブナ・ダケカンバ：還沒長葉子，灰白樹幹
F24_SP.hdfir=lod=>f24TB(lod,(b,l)=>{f24Trunk(b,l,[[0,-.8,0],[0,7.4,0]],.17,.04,hdL('#4e4238'));const A=hdL('#15291f'),B=hdL('#3f5f49'),W=hdL('#dfe7f0'),n=l?5:11,sg=l?6:14;
 for(let i=0;i<n;i++){const t=i/(n-1),y0=.35+t*6.7,r=(1.42*Math.pow(1-t,.86)+.12)*(1+.1*Math.sin(i*2.3)),h=(l?2.2:1.25)*(1-t*.38),P=[],N=[],C=[],I=[],top=y0+h;
  P.push(0,top,0);N.push(0,1,0);{const c=B.clone().multiplyScalar(1.05);C.push(c.r,c.g,c.b);}
  for(let k=0;k<=sg;k++){const a=k/sg*Math.PI*2+i*.7,z=k%2?.74:1.06,rr=r*z*(1+.13*Math.sin(k*2.9+i*1.7)),yy=y0-(k%2?0:.30*r*.6)-.06*Math.sin(k*1.7+i),X=Math.cos(a),Z=Math.sin(a);P.push(X*rr,yy,Z*rr);const m=Math.hypot(1,.95);N.push(X/m,.95/m,Z/m);
   const c=A.clone().lerp(B,(k%2?.05:.5)+.2*t);if(!l&&Math.sin(k*3.7+i*5.1)>.62)c.lerp(W,.62);C.push(c.r,c.g,c.b);if(k)I.push(0,k+1,k);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);const o=[...C];const ng=g.toNonIndexed(),cc=[];for(const q of I)cc.push(new THREE.Color(o[q*3],o[q*3+1],o[q*3+2]));let q=0;b.geo(ng,()=>cc[q++]);}});
F24_SP.hdbare=lod=>f24TB(lod,(b,l)=>{const T0=hdL('#a79f93'),T1=hdL('#7d7268'),R=rng(1871);f24Trunk(b,l,[[0,-.6,0],[.1,3.2,.05],[-.05,6.0,.1]],.2,.08,T0);
 const n=l?3:5;for(let i=0;i<n;i++){const y=1.9+2.6*(i/n),a=i*2.4+R()*.6,L0=1.7*(.8+R()*.5),x1=Math.cos(a)*L0,z1=Math.sin(a)*L0,y1=y+L0*(1.0+R()*.4);b.geo(CM.cyl([0,y,0],[x1*.72,y1-.3,z1*.72],.065,.02,l?3:4,true),T1);}});
F24_REG[HD_KEY]={con:[['hdfir',1]],brd:[['hdbare',1]]};
{const _r=f24Region;f24Region=function(lv){if(hdIs(lv))return HD_KEY;return _r(lv);};}
hd18T('看到冰和巴士先放慢。','Slow down first when you see ice or the bus.');/* 結果頁「想拿 A：」會去掉目標的第一句 */hd18T('青森','Aomori');G20_REGION[HD_KEY]='青森';GTOPIC[HD_KEY]='青森';USE[HD_KEY]=['油門','煞車','方向盤'];
{const _g=g19SeasonOf;g19SeasonOf=function(lv){if(hdIs(lv))return'winter';return _g(lv);};}        // 首頁「冬天有雪」篩選看得到
{const _s=n4Season;n4Season=function(){return hdIs(L)?'W':_s();};}                                 // 人穿厚外套
BG_COACH[HD_KEY]=1;
// 高畫質的樹葉系統沒有這兩種樹 → 照用自己的（不會被換成圓圓的闊葉樹）；反光柱只立在沒雪的山下，不站在雪牆頂上；雪牆上不放反射鏡
{const _m=s2SpMap;s2SpMap=function(sp){return sp==='hdfir'||sp==='hdbare'?null:_m(sp);};}
{const _p=v22Posts;v22Posts=function(lv){if(!hdIs(lv))return _p(lv);const T=totalLen;totalLen=HD_P.B;try{return _p(lv);}finally{totalLen=T;}};}
{const _p=stPlan;stPlan=function(lv){const P=_p(lv);if(hdIs(lv)){P.mirrors=false;P.poles=false;P.yabane=false;P.mail=P.bus=P.vend=false;P.man=P.patch=false;}return P;};}
// 日光專屬的牌子、落葉不放
{const _s=nkSigns;nkSigns=function(lv){if(hdIs(lv)){NK.signs=[];NK.signN=0;return;}return _s(lv);};}
{const _l=nkLeaves;nkLeaves=function(lv){if(hdIs(lv)){NK.leafIM=null;return;}return _l(lv);};}
/* ---------- 路線物件 ---------- */
function hdV(lv,s){const P=HD_P;if(s>=HD_LOT[0]-26)return 12;if(s<430)return 40;if(s<P.C-20)return 39;if(s<P.D)return 31;if(s<P.E)return s>1140&&s<1236||s>1300&&s<1390?23:31;
 if(s<P.G){if(s>HD_PK[0]-45&&s<HD_PK[1]+6)return 19;if(s>P.BUS-60&&s<P.BUS+50)return 20;return HD18.IC&&(hdIceZ(clamp(Math.round(s),0,HD18.N-1))||hdIceZ(clamp(Math.round(s+9),0,HD18.N-1)))?24:33;}
 if(s<P.H)return 34;return s<P.I-20?40:28;}
function hdRoute(){const T=hdTab(),TT=T.N-1,P=HD_P;
 const E={arcs:[],HP0:0,HPEND:TT,kana0:0,up:true,hd:1,LOT:HD_LOT.slice(),SLOT:{s:3004,d:6.35},TWO:TT,BUS:0,frost:[],leafOn:[],leafSkip:[],oneWay:[],urban:[],urbanL:[],fog:[-9,-9],TUN:null,LAKE:null,AKE:null};
 const gr=s=>s<440?.03:s<900?.05:s<1100?.022:s<1436?.055:s<2246?lerp(.05,.034,CM.ss(2000,2246,s)):s<2372?lerp(.034,0,CM.ss(2246,2372,s)):s<2462?lerp(0,-.022,CM.ss(2372,2462,s)):s<2912?-.024:lerp(-.024,0,CM.ss(2912,2940,s));
 const lv=v19Lv({key:HD_KEY,name:hd18T('青森八甲田 雪之迴廊','Hakkoda Snow Corridor, Aomori'),tag:hd18T('路線 · 青森','Route · Aomori'),cardN:'HD',region:HD_KEY,lat:40.65,lng:140.87,season:'spring',tod:'day',weather:'clear',_tire:'stud',
  short:hd18T('4 月的八甲田：山下是春天，越往上雪越高，開進兩邊將近 9 公尺的雪牆。窄路遇到觀光巴士、下車拍照的人、陰影裡又結冰的路，過了傘松峠整片雪山打開，最後停好車拍一張。','Hakkoda in April: spring at the foot, more snow the higher you climb, then a road cut between snow walls nearly 9 m high. Meet a tour bus in the narrow part, people out taking photos and ice in the shade; past Kasamatsu Pass the snowy peaks open up. Park and take a photo.'),
  segs:HD_SEG.map(x=>Object.assign({},x)),surf:hdSurf,grade:gr,shade:[],crossings:[],nk:E,
  startS:88,finishS:E.SLOT.s+40,parkS:E.LOT[0]-6,slot:E.SLOT,fogZones:[],noShops:true,vents:[[938,20,8],[966,24,9],[1170,24,10],[1190,34,9]],
  v19v:s=>hdV(lv,s),
  signs:[{s:P.D+30,sym:'slip',plate:'凍結注意',say:hd18T('路標「凍結注意」：太陽照不到的地方，融掉的雪水晚上又結冰','Sign "凍結注意" (icy road): where the sun can\'t reach, meltwater freezes again overnight')},
         {s:P.G+96,sym:'nostop',plate:'駐停車禁止',say:hd18T('峠的頂上不能停車：前面有停車場','No stopping on the crest of the pass: there is a car park ahead')}],
  boards:[],
  zones:[{s:0,name:hd18T('八甲田山麓','Foot of Hakkoda'),say:hd18T('春天的八甲田山麓：前面那排白色的山，就是等一下要去的地方','Spring at the foot of Hakkoda: that row of white peaks is where we\'re heading')},
         {s:P.B+30,name:hd18T('開始有雪','First snow'),say:hd18T('路邊開始有雪了：融雪水流過路面，路是濕的','Snow by the road now, with meltwater running across it')},
         {s:P.C,name:hd18T('酸ヶ湯','Sukayu'),say:hd18T('酸ヶ湯的管制閘門：4 月初這裡晚上會關，白天才開得過去','Sukayu Gate: in early April it closes at night, so you can only drive through in the daytime')},
         {s:P.D,name:hd18T('地獄沼','Jigokunuma'),say:hd18T('左邊冒煙的是地獄沼，底下一直湧出熱水。接著兩個急彎','The steaming pond on the left is Jigokunuma, fed by hot water from below. Two tight bends follow')},
         {s:P.IN-20,name:hd18T('雪之迴廊','Snow corridor'),say:hd18T('進雪之迴廊了：靠左、慢慢開','Into the snow corridor: keep left and take it slow')},
         {s:P.PASS-40,name:hd18T('傘松峠','Kasamatsu Pass'),say:hd18T('傘松峠，標高 1040 公尺：八甲田的山都出來了','Kasamatsu Pass, 1040 m: the Hakkoda peaks come into view')},
         {s:P.H+60,name:hd18T('雪原','Snowfield'),say:hd18T('這一段好好看風景就好','Just enjoy the view along here')},
         {s:HD_LOT[0]-60,name:hd18T('睡蓮沼停車場','Suirennuma car park'),say:hd18T('左邊就是停車場：停好，拍一張再走','The car park is on the left: park and take a photo')}],
  rulesKeepLeft:true,rulesFirstS:100,rulesFirstSay:hd18T('靠左行駛，今天走國道 103 號上八甲田','Keep left: today we take Route 103 up Hakkoda'),
  rules:[{k:'limit',s:110,v:40}],
  scene:hd18T('4 月上旬，從青森這一側走國道 103 號（八甲田・十和田ゴールドライン）上山。山下已經是春天，過了酸ヶ湯的管制閘門，兩邊的雪越來越高，最後變成將近 9 公尺的雪牆，只剩頭上一條天空。太陽照得到的路面是濕的，陰影裡融雪又結成冰，看顏色就分得出來。迴廊裡會遇到觀光巴士和下車拍照的人。過了傘松峠，視野一下打開，終點是睡蓮沼的停車場。預設雪胎。實際開放情況以青森縣公告為準；速限 40 和終點停車場是遊戲設定，到了現場照標誌。','Early April, heading up Route 103 (the Hakkoda-Towada Gold Line) from the Aomori side. It\'s already spring down here, but past Sukayu Gate the snow on both sides keeps rising until you drive between walls nearly 9 m high with just a strip of sky above. Sunlit road is wet; in the shade the meltwater has frozen again, and you can tell by the color. A tour bus and people taking photos wait inside. Past Kasamatsu Pass the view suddenly opens up, and you finish at the Suirennuma car park. Studless tires by default. For actual opening dates and hours, check the Aomori Prefecture notices. The 40 km/h limit and the car park at the end are set by the game; follow the signs on site.'),
  tips:[hd18T('看路面顏色：太陽下深色是濕的，陰影裡泛白發藍的是冰，先放慢再進去。','Read the road color: dark in the sun means wet; pale blue-white in the shade means ice. Slow down before you reach it.'),
        hd18T('迴廊裡路窄：對向來大車就靠左、放到 20 以下，讓它先過。','It\'s narrow between the walls: when something big comes the other way, keep left, drop below 20 and let it through.'),
        hd18T('有人站在牆邊拍照：他們在看鏡頭，不是看你。慢慢過、留點空間。','People by the wall are looking at their cameras, not at you. Pass slowly and give them room.'),
        hd18T('想拍照就等停車場，迴廊裡和峠的頂上都不要停。','Save the photo for the car park; don\'t stop between the walls or on the crest.')],
  goal:hd18T('開過雪牆迴廊，到睡蓮沼停車場拍一張照。看到冰和巴士先放慢。','Drive through the snow corridor to the Suirennuma car park and take a photo. Slow down first when you see ice or the bus.'),
  evalParts:[HDE_ice,HDE_bus,HDE_ppl,HDE_stop,FJE_slot,HDE_photo],
  v19extra(l){nkBuild(l);}});
 lv.land=(s,side)=>s>430||hdW(s,side)>.1?'coast':'grass';   // 有雪的路段回 'coast'：街景系統（草叢、灌木、側溝、聚落、碎石路肩）都會跳過，地形和護欄這一關自己處理
 lv.noRail=(s,side)=>hdW(s,side)>.55||(side>0&&s>HD_LOT[0]-12&&s<HD_LOT[1]+12)||(side<0&&s>HD_PK[0]-8&&s<HD_PK[1]+8)||(side<0&&s>HD_PL[0]-8&&s<HD_PL[1]+8);lv.gpY=nkMinY(lv)-8;lv.gpCol=0xdde4ec;lv.hdFix='day';
 return lv;}
