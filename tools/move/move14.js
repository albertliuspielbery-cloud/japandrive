/* ===== [1.4-MOVE] 會動的東西：平交道火車、腳踏車＋騎士、車影（公車・貨車・規則關／一般關的車・火車・人力車・腳踏車）、人力車＋車夫 =====
   使用者核准（盤點「明顯假」的 4 項），參考水準＝玩家車、NPC 車、1.4 的熊和路人。原本的函式都不改，全部用包一層的方式接：
   1. 火車（GN.train，全遊戲平交道共用一台）：原本 9 個方塊網格換成 1 個合併網格（頂點色）＋1 個地面影子。
      一般關／雪地：2 節原創通勤電車（不鏽鋼車身、藍綠色帶＋珊瑚色細線，虛構的公司色），每節 19.5 m × 2.9 m，跟原本的碰撞（±10 m、半長 9.75、半寬 1.45）完全一樣；
      京都：1 節小型電車（14 m × 2.6 m，淡青瓷色＋深藍綠＋銅色線）。碰撞改成照實際車身（gameNpcHit／n5Bodies 包一層：只有 1 節時不會撞到看不見的第 2 節）。
      車頭、前窗、方向幕、頭燈／尾燈、車門、側窗、轉向架、集電弓、冷氣、車底機器。標準約 1.1k 三角形、2 call（車身＋地面影子）。
      高畫質：玻璃反射、車輪會轉（shader 依車速轉）、頭燈光暈（1 個 Points）；夜裡車窗與頭燈亮。極高：真的投影（25 m 內，照 [1.3-SHADOW] 的規則）。
   2. 腳踏車＋騎士（規則關左轉 GN.bike、京都 kyc1–3、富士 fjc）：原本的物件留著當「代理」（位置、碰撞、事件照舊，只是不畫：layers 31），
      全部畫在 1 個 InstancedMesh（最多 8 台）；車輪轉動、踩踏（大腿／小腿兩節 IK）都在 vertex shader 算。
      騎士照人形系統的畫法（頭、髮色調色盤 P14_HAIR、皮膚、外套／褲子配色），3 種：媽媽車（前籃、後座兒童座椅、包頭）、學生（安全帽、後背包、直的上管）、觀光租借車（亮色車架、前籃）。
      接地柔影併進路人的柔影（P14.blob，同 1 個 draw call）；太陽陰影開著時柔影往太陽的反方向偏，像真的影子。極高：最近 2 台 25 m 內真投影（深度材質用同一套踩踏動作）。
   3. 車影：公車、貨車、規則關的車（GN.cars）、一般駕駛關的車（G19.npc）、路況事件車（G23）、路線 NPC 車、火車接進 [VIS] 的影子清單（VIS2.shObjs）：
      跟玩家車、車流一樣——25 m 內真陰影、陰影圖降頻（QL 1）或沒有陰影圖（QL 2）時用 [1.3-SHADOW] 的太陽方向地面影子、遠處／夜裡用原本的暗影。
      只讓車身那一個網格投影（取代暗影的那 1 個 call），標準、高畫質淨 0 call。人力車、腳踏車在標準／高畫質用柔影（0 call，往太陽反方向偏），極高才真投影。
   4. 人力車（京都 kyr1）：車身重做（輻條車輪、折疊車篷、黑漆車身、紅坐墊、梶棒放在地上＝停著等客人的樣子、踏台、燈籠），標準約 0.9k／高畫質約 2k 三角形；
      車夫改用人形系統（__v23vis.makePed('dark')，深色衣）：站在梶棒前面，偶爾左右走兩步招呼客人，站著時轉頭看車；柔影、造型、投影都自動套用。
      碰撞照舊（KY 的盒子：前 2.35 m、後 0.97 m、半寬 0.68）——車身與車夫都在盒子裡。
   不改：平交道規則判定、警報、柵欄、事件時間；腳踏車與人力車的碰撞、事件、評分。 */
const MV={err:0,tr:null,bk:null,rk:null,ext:[],t:0,dt:0,last:0,R:null};
function mvLog(e,w){if(MV.err++<4){console.warn('[1.4-MOVE]',w,e);try{__elog(e,'move14 '+w);}catch(_){}}}
function mvQ(){try{return hqLevel();}catch(e){return 0;}}
function mvNR(fn,seed){const mr=Math.random;Math.random=rng(seed||14141);try{return fn();}finally{Math.random=mr;}}
const MVL=h=>CM.lin(h);
// 幾何：CM.Buf 加一個每頂點的 vec4 屬性 aMv（零件、轉軸／配色、變體遮罩、旗標）
function MvB(){this.b=new CM.Buf();this.A=[];this.cur=[0,0,0,0];}
MvB.prototype={
 set(a,b,c,d){this.cur=[a||0,b||0,c||0,d||0];return this;},
 fill(){const n=this.b.P.length/3,c=this.cur;while(this.A.length<n*4)this.A.push(c[0],c[1],c[2],c[3]);return this;},
 geo(g,col){this.b.geo(g,col);return this.fill();},
 tube(pts,rad,seg,col){CM.tube(pts,rad,seg,typeof col==='function'?col:()=>col,this.b);return this.fill();},
 tri(a,b,c,col,o){this.b.tri(a,b,c,col,o);return this.fill();},
 quad(a,b,c,d,col,o){this.b.quad(a,b,c,d,col,o);return this.fill();},
 v(p,n,c){this.b.v(p,n,c);return this.fill();},
 build(){this.fill();const g=this.b.build();g.setAttribute('aMv',new THREE.Float32BufferAttribute(this.A,4));g.computeBoundingBox();g.computeBoundingSphere();g.userData.shared=true;g.userData.mv=1;return g;}};
const mvBX=(b,w,h,d,x,y,z,col,rx,ry,rz)=>b.geo(CM.T(new THREE.BoxGeometry(w,h,d),x,y,z,rx||0,ry||0,rz||0),col);
const mvCY=(b,a,c,r0,r1,seg,col,open)=>b.geo(CM.cyl(a,c,r0,r1,seg,open),col);
// 側面貼片（x＝±，面朝外）
function mvSideQ(b,s,x,y0,y1,z0,z1,col){b.quad([s*x,y0,z0],[s*x,y0,z1],[s*x,y1,z0],[s*x,y1,z1],col,[s,0,0]);}
// 正面／背面貼片（z 隨 y 變：車頭有傾斜）
function mvEndQ(b,e,zf,x0,x1,y0,y1,col){const z0=zf(y0),z1=zf(y1);b.quad([x0,y0,z0],[x1,y0,z0],[x0,y1,z1],[x1,y1,z1],col,[0,0,e]);}

/* ---------- 1. 火車 ---------- */
// 斷面（右半，從車底往上到車頂中心）：[x, y, 硬邊?, 顏色]；左右對稱，沿 z 擠出
function mvShell(b,prof,z0,z1){const n=prof.length,segN=[];
 for(let i=0;i<n-1;i++){const a=prof[i],c=prof[i+1],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1;segN.push([dy/l,-dx/l]);}
 const nAt=(i,seg)=>{const p=prof[i];if(i===n-1&&p[0]===0)return[0,1];if(p[2]||i===0||i===n-1)return segN[seg];const q=seg===i?segN[i-1]:segN[i],m=[segN[seg][0]+q[0],segN[seg][1]+q[1]],l=Math.hypot(m[0],m[1])||1;return[m[0]/l,m[1]/l];};
 for(const s of[1,-1])for(let i=0;i<n-1;i++){const a=prof[i],c=prof[i+1],na=nAt(i,i),nc=nAt(i+1,i),col=a[3];
  const A0=[s*a[0],a[1],z0],A1=[s*a[0],a[1],z1],C0=[s*c[0],c[1],z0],C1=[s*c[0],c[1],z1],NA=[s*na[0],na[1],0],NC=[s*nc[0],nc[1],0];
  if(s>0){b.v(A0,NA,col);b.v(C0,NC,col);b.v(A1,NA,col);b.v(C0,NC,col);b.v(C1,NC,col);b.v(A1,NA,col);}
  else{b.v(A0,NA,col);b.v(A1,NA,col);b.v(C0,NC,col);b.v(C0,NC,col);b.v(A1,NA,col);b.v(C1,NC,col);}}}
// 車端：從斷面往外收一圈（倒角）再封面；e＝+1 朝 +z、-1 朝 -z；rake：上緣往後退多少；ins：倒角往內收；col 封面顏色
function mvEnd(b,prof,z,e,dz,ins,rake,col){const n=prof.length,y0=prof[0][1],y1=prof[n-1][1],H=y1-y0;
 const zf=y=>z+e*(dz-rake*(y-y0)/H);
 const ring=prof.map(p=>{const k=ins;return[Math.max(0,p[0]-k*(p[0]>0?1:0)),p[1]<y0+.01?p[1]:p[1]>y1-.01?p[1]-k*.5:p[1],p[3]];});
 if(dz>0)for(const s of[1,-1])for(let i=0;i<n-1;i++){const a=prof[i],c=prof[i+1],ra=ring[i],rc=ring[i+1];
  b.quad([s*a[0],a[1],z],[s*c[0],c[1],z],[s*ra[0],ra[1],zf(ra[1])],[s*rc[0],rc[1],zf(rc[1])],a[3],[s*(a[0]+c[0])*.5,(a[1]+c[1])*.5-(y0+H*.5),e*2]);}
 const R=dz>0?ring:prof.map(p=>[p[0],p[1]]),cy=y0+H*.45,cz=zf(cy);
 for(const s of[1,-1])for(let i=0;i<n-1;i++){const a=R[i],c=R[i+1];b.tri([0,cy,cz],[s*a[0],a[1],dz>0?zf(a[1]):z],[s*c[0],c[1],dz>0?zf(c[1]):z],col,[0,0,e]);}
 b.tri([0,cy,cz],[R[0][0],R[0][1],dz>0?zf(R[0][1]):z],[-R[0][0],R[0][1],dz>0?zf(R[0][1]):z],col,[0,0,e]);
 return zf;}
// 車輪（轉動標記：aMv=(1, 軸 y, 軸 z, 0)）
function mvWheel(b,x,y,z,r,w,q,cols){const s=Math.sign(x)||1;b.set(1,y,z,0);
 if(q){const g=new THREE.CylinderGeometry(r,r,w,12,1);b.geo(CM.T(g,x,y,z,0,0,Math.PI/2),cols.tread);
  const fl=new THREE.CylinderGeometry(r+.035,r+.035,.025,12,1,true);b.geo(CM.T(fl,x-s*w*.5,y,z,0,0,Math.PI/2),cols.tread);
  for(let k=0;k<4;k++){const a=k/4*Math.PI*2+.4;b.geo(CM.T(new THREE.BoxGeometry(.012,r*.62,.07),x+s*(w*.5+.004),y+Math.cos(a)*r*.48,z+Math.sin(a)*r*.48,a,0,0),cols.web);}
  b.geo(CM.T(new THREE.CylinderGeometry(r*.22,r*.22,.06,8,1,true),x+s*(w*.5+.02),y,z,0,0,Math.PI/2),cols.hub);}
 else{const N=8,p=[];for(let k=0;k<N;k++){const a=k/N*Math.PI*2;p.push([x+s*w*.5,y+Math.cos(a)*r,z+Math.sin(a)*r]);}
  for(let k=0;k<N;k++)b.tri([x+s*w*.5,y,z],p[k],p[(k+1)%N],k%2?cols.web:cols.tread,[s,0,0]);}
 b.set(0,0,0,0);}
function mvBogie(b,zc,q,C,o){const y=o.wr+.14;for(const s of[1,-1]){
  mvBX(b,.16,.26,o.wb+.9,s*1.0,y+.06,zc,C.bogie);if(q){mvBX(b,.2,.12,.34,s*1.0,y-.04,zc+o.wb/2,C.dark);mvBX(b,.2,.12,.34,s*1.0,y-.04,zc-o.wb/2,C.dark);
   for(const d of[-1,1])mvCY(b,[s*1.0,y+.2,zc+d*o.wb/2],[s*1.0,y+.42,zc+d*o.wb/2],.07,.07,8,C.spring);mvBX(b,.12,.18,.5,s*.84,y+.1,zc,C.dark);}
  for(const d of[-1,1])mvWheel(b,s*.6,y,zc+d*o.wb/2,o.wr,.13,q,C.wheel);}
 if(q){mvBX(b,2.1,.2,.55,0,y+.36,zc,C.bogie);for(const d of[-1,1])mvCY(b,[-.6,y,zc+d*o.wb/2],[.6,y,zc+d*o.wb/2],.07,.07,8,C.dark);}}
// 單臂集電弓
function mvPanto(b,zc,yr,q,C){mvBX(b,1.1,.08,.9,0,yr+.05,zc,C.panto);const seg=q?8:4;
 for(const x of[-.45,.45])for(const z of[-.35,.35])mvCY(b,[x,yr,zc+z],[x,yr+.14,zc+z],.05,.04,seg,C.insul);
 const A=[0,yr+.14,zc-.3],K=[0,yr+.62,zc+.45],T=[0,yr+.98,zc-.25];
 mvCY(b,A,K,.04,.03,seg,C.panto);mvCY(b,[.08,A[1],A[2]],[.03,K[1],K[2]],.02,.02,seg,C.panto);mvCY(b,K,T,.028,.022,seg,C.panto);
 mvBX(b,1.5,.05,.07,0,T[1]+.03,T[2]-.06,C.panto);mvBX(b,1.5,.05,.07,0,T[1]+.03,T[2]+.06,C.panto);
 if(q){for(const s of[1,-1])mvCY(b,[s*.75,T[1]+.03,T[2]-.06],[s*.88,T[1]-.06,T[2]],.012,.012,6,C.panto);mvCY(b,[0,yr+.14,zc-.3],[0,yr+.3,zc-.48],.03,.03,6,C.panto);}}
// 一節車：zc 中心、L 長；cabL／cabR：-z／+z 端是不是駕駛台（+z 端＝車頭，亮頭燈；-z 端亮尾燈）；o 車型參數
function mvCar(b,zc,L,cabL,cabR,o,q){const C=o.C,P=o.prof,hz=L/2,dzc=.2,ox=o.hw+.012,ox2=o.hw+.02;
 const z0=zc-hz+(cabL?dzc:0),z1=zc+hz-(cabR?dzc:0);
 mvShell(b,P,z0,z1);
 // 車底板（從下面看不會穿透）
 b.quad([-P[0][0],P[0][1],z0],[P[0][0],P[0][1],z0],[-P[0][0],P[0][1],z1],[P[0][0],P[0][1],z1],C.under,[0,-1,0]);
 for(const e of[-1,1]){const cab=e<0?cabL:cabR,zE=e>0?z1:z0;
  if(cab){const zf=mvEnd(b,P,zE,e,dzc,.07,o.rake,o.cap||C.front),isF=e>0,zo=y=>zf(y)+e*.012,zo2=y=>zf(y)+e*.022;
   // 前面：面罩、前窗、方向幕、頭燈／尾燈、色帶（o.face），排障器、連結器（都在車身長度內）
   o.face(b,e,zo,zo2,isF,q);b.set(0,0,0,0);
   mvBX(b,o.hw*1.38,.3,.07,0,.5,zE+e*(dzc-.08),C.skirt,e*.32,0,0);mvBX(b,.2,.14,.3,0,.8,zE+e*.04,C.dark);
   if(q)for(const s of[1,-1])mvCY(b,[s*.55,.7,zE+e*(dzc-.06)],[s*.55,1.0,zE+e*(dzc-.06)],.03,.03,6,C.metal);}
  else mvEnd(b,P,zE,e,0,0,0,C.gang);}
 // 側面：色帶、車門、側窗、駕駛室門／車端小窗
 for(const s of[1,-1]){
  for(const[y0,y1,c]of o.bands)mvSideQ(b,s,ox,y0,y1,z0+.05,z1-.05,c);
  for(const dzd of o.doors){const c=zc+dzd,w=o.doorW/2,ya=o.floor,yb=o.doorTop;
   mvSideQ(b,s,ox2,ya,yb+.05,c-w-.05,c-w,C.gasket);mvSideQ(b,s,ox2,ya,yb+.05,c+w,c+w+.05,C.gasket);mvSideQ(b,s,ox2,yb,yb+.05,c-w,c+w,C.gasket);mvSideQ(b,s,ox2,ya,yb,c-.012,c+.012,C.gasket);
   b.set(0,0,0,1);for(const d of[-1,1])mvSideQ(b,s,ox2+.002,o.dwin[0],o.dwin[1],c+d*w*.5-w*.32,c+d*w*.5+w*.32,C.glass);b.set(0,0,0,0);
   if(q)mvSideQ(b,s,ox2,ya-.04,ya,c-w,c+w,C.metal);}
  for(const[wz,ww]of o.wins){const c=zc+wz,y0=o.win[0],y1=o.win[1];mvSideQ(b,s,ox,y0-.04,y1+.04,c-ww/2-.04,c+ww/2+.04,C.gasket);
   b.set(0,0,0,1);mvSideQ(b,s,ox2,y0,y1,c-ww/2,c+ww/2,C.glass);b.set(0,0,0,0);if(ww>1.8)mvSideQ(b,s,ox2+.003,y0,y1,c-.03,c+.03,C.gasket);}
  for(const e of[-1,1]){const cab=e<0?cabL:cabR;
   if(cab){const c=zc+e*(hz-o.crew),w=.3;mvSideQ(b,s,ox2,o.floor+.08,o.doorTop,c-w-.04,c-w,C.gasket);mvSideQ(b,s,ox2,o.floor+.08,o.doorTop,c+w,c+w+.04,C.gasket);
    b.set(0,0,0,1);mvSideQ(b,s,ox2,o.win[0]+.12,o.win[1],c-w+.06,c+w-.06,C.glass);b.set(0,0,0,0);}
   else if(o.endWin){const c=zc+e*(hz-.95),y0=o.win[0],y1=o.win[1];mvSideQ(b,s,ox,y0-.04,y1+.04,c-.44,c+.44,C.gasket);b.set(0,0,0,1);mvSideQ(b,s,ox2,y0,y1,c-.4,c+.4,C.glass);b.set(0,0,0,0);}}}
 // 屋頂：冷氣、（高畫質）通風口與配線管
 mvBX(b,o.hw*1.1,.3,o.acL,0,o.roof+.12,zc+(o.acZ||0),C.ac);if(q){mvBX(b,o.hw*1.0,.04,o.acL-.2,0,o.roof+.29,zc+(o.acZ||0),C.acTop);
  for(const d of[-1,1])mvBX(b,.5,.12,.9,0,o.roof+.02,zc+d*hz*.62,C.ac);mvCY(b,[.35,o.roof,z0+.6],[.35,o.roof,z1-.6],.025,.025,5,C.dark);}
 // 車底機器、轉向架
 for(const[a,c2,w]of o.under)mvBX(b,w,o.floorB-.48,c2-a,0,(o.floorB+.48)/2,zc+(a+c2)/2,C.dark);
 for(const d of[-1,1])mvBogie(b,zc+d*o.bc,q,C,o);}
const MV_TR_C=()=>{const L=MVL;return{body:L('#c9ced3'),bodyD:L('#b3b9bf'),roof:L('#9aa1a8'),under:L('#2b2f33'),dark:L('#26292d'),gang:L('#3a3e43'),front:L('#c9ced3'),
 gasket:L('#2f3438'),glass:L('#1c2a33'),metal:L('#8d949b'),ac:L('#b9bec3'),acTop:L('#8e959c'),bogie:L('#2e3236'),spring:L('#4a4f55'),panto:L('#6e757c'),insul:L('#d9d4c8'),
 wheel:{tread:L('#5a5f64'),web:L('#33373b'),hub:L('#6d7378')},mask:L('#1a1d21'),skirt:L('#575c62'),dest:L('#0d0f11'),led:L('#ffb43a'),head:L('#fff4dc'),tail:L('#ff3424'),lampOff:L('#5b2020'),headOff:L('#9aa0a6'),
 teal:L('#1f7f86'),coral:L('#e2705a'),cel:L('#d9e4dc'),dteal:L('#2f6e73'),copper:L('#b0703c')};};
// 2 節通勤電車：不鏽鋼車身、藍綠色帶＋珊瑚色細線（虛構公司色）
function mvEmuSpec(){const C=MV_TR_C();return{C,cap:C.body,endWin:1,hw:1.43,rake:.16,floor:1.27,floorB:1.05,doorTop:3.1,doorW:1.3,dwin:[2.05,2.86],win:[1.98,2.88],roof:3.74,crew:1.0,acL:1.7,bc:6.9,wb:2.1,wr:.43,
 prof:[[1.28,1.05,1,C.bodyD],[1.40,1.32,1,C.body],[1.43,1.72,0,C.body],[1.43,2.95,1,C.body],[1.38,3.28,0,C.roof],[1.16,3.55,0,C.roof],[.62,3.70,0,C.roof],[0,3.74,0,C.roof]],
 bands:[[1.70,1.86,C.teal],[1.89,1.93,C.coral]],doors:[-7.25,-2.42,2.42,7.25],wins:[[-4.835,2.6],[0,2.6],[4.835,2.6]],
 under:[[-5.4,-3.2,2.2],[-2.6,-.4,2.3],[.4,3.1,2.2],[3.6,5.2,1.8]],
 face(b,e,zo,zo2,isF,q){const C=this.C;mvEndQ(b,e,zo,-1.3,1.3,1.95,3.42,C.mask);mvEndQ(b,e,zo,-1.34,1.34,1.70,1.86,C.teal);mvEndQ(b,e,zo,-1.34,1.34,1.89,1.93,C.coral);
  b.set(0,0,0,1);mvEndQ(b,e,zo2,-1.18,-.08,2.18,3.02,C.glass);mvEndQ(b,e,zo2,.08,1.18,2.18,3.02,C.glass);b.set(0,0,0,0);
  mvEndQ(b,e,zo2,-.72,.72,3.14,3.38,C.dest);if(isF){b.set(0,0,0,4);mvEndQ(b,e,y=>zo2(y)+e*.004,-.6,.6,3.21,3.31,C.led);b.set(0,0,0,0);}
  for(const s of[1,-1]){b.set(0,0,0,isF?2:0);mvEndQ(b,e,zo2,s>0?.78:-1.06,s>0?1.06:-.78,1.38,1.54,isF?C.head:C.headOff);b.set(0,0,0,isF?0:3);mvEndQ(b,e,zo2,s>0?1.1:-1.27,s>0?1.27:-1.1,1.40,1.52,isF?C.lampOff:C.tail);b.set(0,0,0,0);}
  if(q){for(const s of[1,-1])mvEndQ(b,e,y=>zo2(y)+e*.006,s>0?.08:-1.18,s>0?1.18:-.08,2.16,2.2,C.gasket);mvEndQ(b,e,y=>zo2(y)+e*.008,-.4,-.36,2.22,2.7,C.dark);}}};}
// 京都：1 節小型電車（淡青瓷色車身上半、深藍綠下半、銅色細線，虛構）
function mvTramSpec(){const C=MV_TR_C();return{C,cap:C.cel,hw:1.3,rake:.22,floor:1.12,floorB:.95,doorTop:2.95,doorW:1.1,dwin:[1.98,2.7],win:[1.98,2.78],roof:3.55,crew:.75,acL:1.5,acZ:-1.2,bc:4.4,wb:1.8,wr:.37,
 prof:[[1.16,.95,1,C.dteal],[1.27,1.2,1,C.dteal],[1.30,1.9,1,C.cel],[1.30,2.95,1,C.cel],[1.24,3.2,0,C.roof],[1.02,3.42,0,C.roof],[.55,3.53,0,C.roof],[0,3.56,0,C.roof]],
 bands:[[1.86,1.92,C.copper]],doors:[-4.55,4.55],wins:[[-2.7,1.15],[-1.35,1.15],[0,1.15],[1.35,1.15],[2.7,1.15]],
 under:[[-3.2,-1.2,2.0],[-.8,1.4,2.0],[1.8,3.0,1.6]],
 face(b,e,zo,zo2,isF,q){const C=this.C;mvEndQ(b,e,y=>zo(y)-e*.004,-1.26,1.26,.98,1.9,C.dteal);mvEndQ(b,e,zo,-1.24,1.24,1.86,1.92,C.copper);
  b.set(0,0,0,1);mvEndQ(b,e,zo2,-1.12,-.42,2.05,2.92,C.glass);mvEndQ(b,e,zo2,-.36,.36,2.05,2.95,C.glass);mvEndQ(b,e,zo2,.42,1.12,2.05,2.92,C.glass);b.set(0,0,0,0);
  mvEndQ(b,e,zo,-1.2,1.2,1.98,2.99,C.gasket);mvEndQ(b,e,zo2,-.55,.55,3.05,3.28,C.dest);if(isF){b.set(0,0,0,4);mvEndQ(b,e,y=>zo2(y)+e*.004,-.45,.45,3.11,3.22,C.led);b.set(0,0,0,0);}
  for(const s of[1,-1]){b.set(0,0,0,isF?2:0);mvEndQ(b,e,zo2,s>0?.6:-.9,s>0?.9:-.6,1.3,1.5,isF?C.head:C.headOff);b.set(0,0,0,isF?0:3);mvEndQ(b,e,zo2,s>0?.95:-1.15,s>0?1.15:-.95,1.33,1.47,isF?C.lampOff:C.tail);b.set(0,0,0,0);}
  if(q)mvEndQ(b,e,y=>zo2(y)+e*.006,-.4,.4,2.66,2.7,C.dark);}};}
// 火車幾何：kind 'emu'（2 節，±10 m）／'tram'（1 節）；q 高畫質
function mvTrainGeo(kind,q){const key=kind+q;MV.trG=MV.trG||{};if(MV.trG[key])return MV.trG[key];
 const g=mvNR(()=>{const b=new MvB();
  if(kind==='tram'){const o=mvTramSpec();mvCar(b,0,14,true,true,o,q);mvPanto(b,2.2,o.roof+.02,q,o.C);}
  else{const o=mvEmuSpec();mvCar(b,-10,19.5,true,false,o,q);mvCar(b,10,19.5,false,true,o,q);mvPanto(b,10-4.6,o.roof+.02,q,o.C);
   // 車間的貫通幌
   mvBX(b,1.3,2.2,.6,0,2.2,0,o.C.gang);}
  return b.build();},kind==='tram'?14143:14142);
 return MV.trG[key]=g;}
// 材質：頂點色＋車輪轉動＋燈（自發光）＋（高畫質）玻璃反射；標準 Lambert、高畫質 Phong
const MV_TR_U={uWheel:{value:0},uNight:{value:0},uLamp:{value:1}};
function mvTrMat(q){MV.trM=MV.trM||{};if(MV.trM[q])return MV.trM[q];
 const m=q?new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x3a4046}):new THREE.MeshLambertMaterial({vertexColors:true});
 if(q){try{m.envMap=hqEnv();m.combine=THREE.MixOperation;m.reflectivity=.42;}catch(e){}}
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,MV_TR_U);
  sh.vertexShader='attribute vec4 aMv;uniform float uWheel,uNight,uLamp;varying vec3 vMvE;varying float vMvG;\n'+sh.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n\tif(aMv.x>.5&&aMv.x<1.5){float c=cos(uWheel),s=sin(uWheel);objectNormal=vec3(objectNormal.x,objectNormal.y*c-objectNormal.z*s,objectNormal.y*s+objectNormal.z*c);}')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
	if(aMv.x>.5&&aMv.x<1.5){float c=cos(uWheel),s=sin(uWheel);vec2 p=transformed.yz-aMv.yz;transformed.yz=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+aMv.yz;}
	vMvG=aMv.w>.5&&aMv.w<1.5?1.:.12;
	vMvE=aMv.w>1.5&&aMv.w<2.5?vec3(1.3,1.22,1.05)*uLamp:aMv.w>2.5&&aMv.w<3.5?vec3(1.1,.06,.03)*uLamp:aMv.w>3.5?vec3(.9,.5,.1):aMv.w>.5?vec3(.42,.46,.48)*uNight:vec3(0.);`);
  sh.fragmentShader='varying vec3 vMvE;varying float vMvG;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance+=vMvE;');
  if(q)sh.fragmentShader=sh.fragmentShader.replace('#include <envmap_fragment>',THREE.ShaderChunk.envmap_fragment.split('reflectivity').join('(reflectivity*vMvG)'));};
 m.customProgramCacheKey=()=>'mvtr'+q;m.userData.shared=true;return MV.trM[q]=m;}
// 地面柔影：每節一塊軟邊長方形（3×3 格，邊緣 alpha 0）
function mvSoftRect(P,A,cx,cz,hx,hz,e){const xs=[-hx-e,-hx+e,hx-e,hx+e],zs=[-hz-e,-hz+e,hz-e,hz+e],al=(i,j)=>(i===1||i===2)&&(j===1||j===2)?1:0;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const q=[[i,j],[i+1,j],[i,j+1],[i+1,j],[i+1,j+1],[i,j+1]];for(const[a,c]of q){P.push(cx+xs[a],0,cz+zs[c]);A.push(al(a,c));}}}
function mvBlobMat(){if(MV.blobM)return MV.blobM;const m=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,depthWrite:false,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute float aA;varying float vA;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvA=aA;');
  sh.fragmentShader='varying float vA;\n'+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse, opacity*vA );');};
 m.customProgramCacheKey=()=>'mvblob';m.userData.shared=true;return MV.blobM=m;}
function mvBlobGeo(cars){const P=[],A=[];for(const c of cars)mvSoftRect(P,A,0,c.zc,c.hw+.25,c.hl+.2,.55);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 g.setAttribute('aA',new THREE.Float32BufferAttribute(A,1));g.computeBoundingSphere();g.userData.shared=true;return g;}
const MV_TR_CARS={emu:[{zc:-10,hl:9.75,hw:1.45},{zc:10,hl:9.75,hw:1.45}],tram:[{zc:0,hl:7.0,hw:1.32}]};
function mvTrainSetup(){const tr=typeof GN!=='undefined'?GN.train:null;if(!tr)return null;let T=MV.tr;
 if(!T||T.obj!==tr){for(const c of[...tr.children]){tr.remove(c);if(c.geometry)c.geometry.dispose();if(c.material&&!c.material.userData.shared)c.material.dispose();}
  T=MV.tr={obj:tr,kind:null,q:-1,mesh:new THREE.Mesh(new THREE.BufferGeometry(),mvTrMat(0)),blob:new THREE.Mesh(new THREE.BufferGeometry(),mvBlobMat()),glow:null,last:null,ang:0,front:19.75,cars:MV_TR_CARS.emu};
  T.mesh.name='mvTrain';T.blob.renderOrder=1;T.blob.position.y=.05;tr.add(T.mesh,T.blob);
  tr.userData.visCast={cast:[T.mesh],blob:T.blob,on:null,mv:1};
  // 影子清單用「車身上離車子最近的點」當位置（火車 40 m 長，中心離得遠但車頭可能就在眼前）
  tr.getWorldPosition=function(t){t.copy(this.position);if(!MV.tr||!this.visible)return t;const C=VIS2.center||t,f=Math.sin(this.rotation.y),g=Math.cos(this.rotation.y),cs=MV.tr.cars;
   const a=cs[0].zc-cs[0].hl,b=cs[cs.length-1].zc+cs[cs.length-1].hl;let k=(C.x-this.position.x)*f+(C.z-this.position.z)*g;k=Math.max(a,Math.min(b,k));t.x+=f*k;t.z+=g*k;return t;};}
 const kind=L&&L.key==='kyoto'?'tram':'emu',q=mvQ()>=1?1:0;
 if(T.kind!==kind||T.q!==q){T.kind=kind;T.q=q;T.mesh.geometry=mvTrainGeo(kind,q);T.mesh.material=mvTrMat(q);T.cars=MV_TR_CARS[kind];T.front=kind==='tram'?7.0:19.75;
  if(T.blob.geometry.userData.kind!==kind){T.blob.geometry=mvBlobGeo(T.cars);T.blob.geometry.userData.kind=kind;}
  if(q&&!T.glow){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(6,3));
   T.glow=new THREE.Points(g,new THREE.PointsMaterial({map:lightTex,color:0xfff0d0,size:1.7,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));T.glow.frustumCulled=false;tr.add(T.glow);}
  if(T.glow){const p=T.glow.geometry.attributes.position,y=kind==='tram'?1.4:1.46,x=kind==='tram'?.75:.92,z=T.front+.08;p.setXYZ(0,x,y,z);p.setXYZ(1,-x,y,z);p.needsUpdate=true;T.glow.visible=!!q;}}
 return T;}
function mvTrainFrame(dt){const T=mvTrainSetup();if(!T)return;const tr=T.obj;
 if(!tr.visible){T.last=null;return;}
 const p=tr.position;let v=0;if(T.last&&dt>0){v=Math.hypot(p.x-T.last.x,p.z-T.last.z)/dt;if(v>40)v=0;}else T.last=new THREE.Vector3();T.last.copy(p);
 T.ang=(T.ang+v/(T.kind==='tram'?.37:.43)*dt)%(Math.PI*2);MV_TR_U.uWheel.value=T.q?T.ang:0;
 const k=TOD.key;MV_TR_U.uNight.value=k==='night'?1:k==='dusk'?.6:k==='dawn'?.35:0;
 if(T.glow){T.glow.material.opacity=.25+.65*MV_TR_U.uNight.value;}}
// 碰撞：照實際車身（京都 1 節時只有 1 個盒子）
{const _h=gameNpcHit;gameNpcHit=function(obj,hl,hw,x,z,h){try{const T=MV.tr;if(T&&obj===T.obj&&T.kind==='tram'){const tr=T.obj,f=Math.sin(tr.rotation.y),g=Math.cos(tr.rotation.y),A=playerOBB();
  for(const c of T.cars){if(obbHit(A,mkOBB(tr.position.x+f*c.zc,tr.position.z+g*c.zc,tr.rotation.y,c.hl,c.hw)))return true;}return false;}}catch(e){mvLog(e,'hit');}return _h.apply(this,arguments);};}
{const _nb=n5Bodies;n5Bodies=function(){const out=_nb.apply(this,arguments);try{const T=MV.tr;if(T&&T.kind==='tram'&&T.obj.visible){let vx=0,vz=0,k=0;for(let i=out.length-1;i>=0;i--){const q=out[i];if(q.m===1e6&&q.o===null){vx=q.vx;vz=q.vz;out.splice(i,1);k++;}}
  if(k){const tr=T.obj,f=Math.sin(tr.rotation.y),g=Math.cos(tr.rotation.y);for(const c of T.cars)out.push({B:mkOBB(tr.position.x+f*c.zc,tr.position.z+g*c.zc,tr.rotation.y,c.hl-.15,c.hw-.1),m:1e6,vx,vz,o:null,kind:'car'});}}}catch(e){mvLog(e,'n5');}return out;};}

/* ---------- 2. 腳踏車＋騎士（instanced） ----------
   模型座標：+z 往前、+x 左、y 上；前輪軸 (0,.33,.53)、後輪軸 (0,.33,-.53)、BB (0,.30,0)、坐墊 (0,.95,-.24)。
   aMv.x 零件：1 前輪、2 後輪、3 曲柄、4 左大腿、5 左小腿、6 右大腿、7 右小腿；aMv.y 配色槽：1 車架、2 外套、3 褲子、4 頭髮、5 安全帽、6 皮膚、7 包包；
   aMv.z 變體遮罩（位元：1 媽媽車、2 學生、4 觀光；0＝全部都有）。 */
const MV_BK={WF:[.33,.53],WR:[.33,-.53],BB:[.30,0],HIP:[.98,-.2],L1:.43,L2:.45,RC:.17,MAX:8};
function mvRiderGeo(b,q){const S=MVL('#e2b996'),K=MVL('#ffffff'),seg=q?8:6,hs=q?10:6,hv=q?7:4;
 const T=(pts,rad,slot,mask,sg)=>{b.set(0,slot,mask||0,0);b.tube(pts,rad,sg||seg,K);};
 // 軀幹（坐姿稍微前傾）、骨盆
 if(q)T([[0,.93,-.26],[0,1.0,-.24],[0,1.16,-.2],[0,1.34,-.15],[0,1.46,-.11],[0,1.5,-.1]],[[.13,.1],[.16,.12],[.16,.11],[.17,.115],[.14,.1],[0,0]],2,0,10);
 else T([[0,.93,-.26],[0,1.06,-.23],[0,1.34,-.15],[0,1.5,-.1]],[[.13,.1],[.16,.12],[.17,.115],[0,0]],2,0,6);
 // 學生：後背包
 b.set(0,7,2,0);mvBX(b,.27,.32,.12,0,1.24,-.31,K,.12,0,0);
 // 手臂：肩→手肘→手（握把）
 for(const s of[1,-1]){T([[s*.17,1.42,-.12],[s*.2,1.26,.02],[s*.24,1.12,.17],[s*.27,1.05,.3]],[[.052,.052],[.046,.046],[.04,.04],[.034,.034]],2,0,q?6:4);
  b.set(0,6,0,0);if(q)b.geo(CM.T(new THREE.SphereGeometry(.036,6,4),s*.275,1.04,.33),S);else mvBX(b,.06,.06,.07,s*.275,1.04,.33,S);}
 // 頸、頭
 T([[0,1.47,-.09],[0,1.55,-.06]],[[.045,.045],[.042,.042]],6,0,q?8:4);b.set(0,6,0,0);b.geo(CM.T(new THREE.SphereGeometry(.1,hs,hv),0,1.65,-.02,0,0,0,.86,1.08,1),S);
 // 頭髮（媽媽、觀光）、包頭（媽媽）、安全帽（學生）
 b.set(0,4,5,0);b.geo(CM.T(new THREE.SphereGeometry(.106,hs,q?5:3,0,Math.PI*2,0,Math.PI*.56),0,1.665,-.03,-.25,0,0,.9,1.05,1.02),K);
 b.set(0,4,1,0);b.geo(CM.T(new THREE.SphereGeometry(.055,q?7:4,q?5:3),0,1.71,-.13),K);
 b.set(0,5,2,0);b.geo(CM.T(new THREE.SphereGeometry(.122,hs,q?5:3,0,Math.PI*2,0,Math.PI*.5),0,1.672,-.025,-.2,0,0,1,1.02,1.12),K);
 if(q){b.geo(CM.T(new THREE.BoxGeometry(.16,.015,.06),0,1.68,.1,-.25,0,0),K);b.set(0,0,2,0);b.geo(CM.cyl([.09,1.64,.02],[.07,1.55,.05],.008,.008,4),MVL('#1d1e21'));b.geo(CM.cyl([-.09,1.64,.02],[-.07,1.55,.05],.008,.008,4),MVL('#1d1e21'));}
 if(q){b.set(0,0,0,0);for(const s of[1,-1])b.geo(CM.T(new THREE.SphereGeometry(.011,5,4),s*.034,1.665,.07),MVL('#141210'));}
 // 腿：大腿（原點在髖，往下）、小腿（原點在膝，往下）＋鞋
 for(const s of[1,-1]){const th=s>0?4:6,sh=s>0?5:7;
  b.set(th,3,0,0);b.tube(q?[[s*.1,0,0],[s*.1,-.22,0],[s*.1,-.43,0]]:[[s*.1,0,0],[s*.1,-.43,0]],q?[[.075,.08],[.07,.072],[.058,.06]]:[[.075,.08],[.06,.062]],q?7:5,K);
  b.set(sh,3,0,0);b.tube(q?[[s*.1,0,0],[s*.1,-.22,0],[s*.1,-.43,0]]:[[s*.1,0,0],[s*.1,-.43,0]],q?[[.056,.058],[.05,.052],[.042,.044]]:[[.056,.058],[.043,.045]],q?7:5,K);
  b.set(sh,0,0,0);mvBX(b,.085,.075,.23,s*.1,-.46,.05,MVL('#26282c'));}
 b.set(0,0,0,0);}
function mvBikeFrameGeo(b,q){const F=MVL('#ffffff'),DK=MVL('#1b1c1e'),CH=MVL('#c4c9ce'),TI=MVL('#17181a'),RB=MVL('#8a8f94'),sg=q?7:3;
 const C=(a,c,r,col,mask)=>{b.set(0,col===F?1:0,mask||0,0);b.geo(CM.cyl(a,c,r,r,sg,true),col);};
 const BB=[0,.3,0],SEAT=[0,.88,-.2],HT0=[0,.62,.43],HT1=[0,.86,.4],RA=[0,.33,-.53],FA=[0,.33,.53];
 // 車架：座管、下管（媽媽／觀光＝下彎的跨入式；學生＝直的上管）、後下叉、後上叉、頭管、前叉
 C(BB,SEAT,.02,F);C(HT0,HT1,.025,F);
 C(BB,[0,.42,.25],.024,F,5);C([0,.42,.25],HT0,.024,F,5);
 C(BB,HT0,.024,F,2);C([0,.8,-.17],HT1,.02,F,2);
 for(const s of[1,-1]){C([s*.055,.3,-.02],[s*.06,.33,-.53],.012,F);C([s*.045,.84,-.19],[s*.06,.33,-.53],.011,F);C([s*.035,.86,.4],[s*.05,.33,.53],.013,CH);}
 // 龍頭、把手、握把
 C(HT1,[0,1.03,.35],.02,CH);C([-.28,1.03,.33],[.28,1.03,.33],.013,CH);if(q)for(const s of[1,-1])C([s*.22,1.03,.33],[s*.3,1.03,.32],.017,DK);
 // 坐墊
 b.set(0,0,0,0);mvBX(b,.15,.06,.27,0,.92,-.22,DK);
 // 擋泥板（前後）、鏈條蓋
 b.set(0,0,0,0);for(const z of[.53,-.53]){const g=new THREE.TorusGeometry(.36,.026,2,q?10:4,Math.PI*.55);b.geo(CM.T(g,0,.33,z,0,Math.PI/2,z>0?Math.PI*.15:Math.PI*.3),CH);}
 mvBX(b,.03,.09,.6,-.08,.32,-.25,MVL('#5e6368'));
 // 前籃（全部）、後座椅（媽媽）、後貨架（學生、觀光）、前燈
 if(q){const W=.36,H=.24,D=.3,x0=0,y0=.86,z0=.62;b.set(0,0,0,0);
  for(const[x,z]of[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]])b.geo(CM.cyl([x0+x,y0,z0+z],[x0+x,y0+H,z0+z],.006,.006,4,true),RB);
  for(const y of[0,H])for(const[a,c]of[[[-W/2,-D/2],[W/2,-D/2]],[[W/2,-D/2],[W/2,D/2]],[[W/2,D/2],[-W/2,D/2]],[[-W/2,D/2],[-W/2,-D/2]]])b.geo(CM.cyl([x0+a[0],y0+y,z0+a[1]],[x0+c[0],y0+y,z0+c[1]],.005,.005,4,true),RB);
  for(let k=1;k<4;k++){const x=-W/2+W*k/4;b.geo(CM.cyl([x,y0,z0-D/2],[x,y0+H,z0-D/2],.004,.004,3,true),RB);b.geo(CM.cyl([x,y0,z0+D/2],[x,y0+H,z0+D/2],.004,.004,3,true),RB);}
  mvBX(b,W,.01,D,x0,y0,z0,RB);b.set(0,7,0,0);mvBX(b,W*.8,H*.6,D*.7,x0,y0+H*.35,z0,MVL('#ffffff'));}
 else{b.set(0,0,0,0);b.geo(CM.T(new THREE.BoxGeometry(.36,.24,.3),0,.98,.62),(x,y,z)=>y>1.09?MVL('#55595d'):RB);}
 b.set(0,0,0,0);C([0,.88,.5],[0,.88,.45],.03,DK);mvBX(b,.08,.07,.06,0,.78,.56,CH);
 {const CS=MVL('#3a3d42');b.set(0,0,1,0);if(q){mvBX(b,.3,.05,.3,0,.92,-.6,CS);mvBX(b,.3,.25,.05,0,1.04,-.76,CS);mvBX(b,.04,.2,.28,.15,1.02,-.6,CS);mvBX(b,.04,.2,.28,-.15,1.02,-.6,CS);}else{mvBX(b,.26,.17,.28,0,.98,-.62,CS);}}
 b.set(0,0,6,0);mvBX(b,.24,.02,.38,0,.86,-.58,CH);
 // 車輪：外胎＋鋼圈（同一個 torus 依半徑上色）、花鼓；高畫質加輻條
 for(const[part,z]of[[1,.53],[2,-.53]]){b.set(part,0,0,0);
  b.geo(CM.T(new THREE.TorusGeometry(.322,.026,q?4:3,q?24:14),0,.33,z,0,Math.PI/2,0),(x,y,zz)=>Math.hypot(y-.33,zz-z)<.306?CH:TI);
  if(q){b.geo(CM.T(new THREE.TorusGeometry(.298,.008,3,24),0,.33,z,0,Math.PI/2,0),CH);for(let k=0;k<16;k++){const a=k/16*Math.PI*2;b.geo(CM.cyl([(k%2?.014:-.014),.33,z],[0,.33+Math.cos(a)*.296,z+Math.sin(a)*.296],.0028,.0028,3,true),CH);}}
  b.geo(CM.T(new THREE.CylinderGeometry(.028,.028,.08,q?10:5,1,true),0,.33,z,0,0,Math.PI/2),CH);}
 // 曲柄＋踏板（會轉）
 b.set(3,0,0,0);{const n=q?12:6,r=.09,cx=.055;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,c=(k+1)/n*Math.PI*2;b.tri([cx,.3,0],[cx,.3+Math.cos(a)*r,Math.sin(a)*r],[cx,.3+Math.cos(c)*r,Math.sin(c)*r],CH,[1,0,0]);}
  for(const s of[1,-1]){b.geo(CM.box([s*.075,.3,0],[s*.075,.3-s*.17,0],.025,.02),CH);mvBX(b,.1,.025,.07,s*.12,.3-s*.17,0,DK);}}
 b.set(0,0,0,0);}
function mvBikeGeo(q){MV.bkG=MV.bkG||{};if(MV.bkG[q])return MV.bkG[q];const g=mvNR(()=>{const b=new MvB();mvBikeFrameGeo(b,q);mvRiderGeo(b,q);return b.build();},14151+q);
 const G=new THREE.InstancedBufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);G.userData.tris=g.attributes.position.count/3;
 const B=mvBikeInst();G.setAttribute('iBk',B.iBk);G.setAttribute('iBk2',B.iBk2);G.userData.shared=true;return MV.bkG[q]=G;}
function mvBikeInst(){if(MV.bkI)return MV.bkI;const n=MV_BK.MAX;return MV.bkI={iBk:new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),iBk2:new THREE.InstancedBufferAttribute(new Float32Array(n*4),4)};}
// 頂點 shader：零件姿勢（車輪、曲柄、雙腿 IK）、變體、配色（主畫面與陰影 pass 共用）
const MV_BK_PAL='vec3 mvLin(vec3 c){return pow(c,vec3(2.2));}\n'+p14Pal('mvHair',P14_HAIR)+
 p14Pal('mvFrM',['#c9ccd0','#f0eee8','#8fb3c9','#d6b3c0','#2b2e33','#7f9172'])+p14Pal('mvFrS',['#1d1f24','#c9ccd0','#20324f','#5b6066'])+p14Pal('mvFrT',['#d8432f','#f2c230','#57b9a6','#3d7cc9','#f08a3c'])+
 p14Pal('mvCoM',['#c9b9a6','#7d8a99','#e6dccd','#8a5a6a','#5a6b52','#b07a4a'])+p14Pal('mvCoS',['#1b1f2a','#23262e','#2b2f3d'])+p14Pal('mvCoT',['#e34a3a','#2f6fb7','#f2d040','#3fa37a','#f2f0ea','#7a4fa0'])+
 p14Pal('mvPa',['#22252a','#3b3f46','#3d4a5c','#5b4b3c','#6b6f75'])+p14Pal('mvHe',['#f2f2f2','#20324f','#1d1f24','#c9302a'])+p14Pal('mvBag',['#1d1e21','#2a3550','#5a3e2a','#8a2a26'])+p14Pal('mvSk',['#e8c4a2','#e2b996','#d4a57f','#c99a76']);
const MV_BK_VS=`attribute vec4 aMv;attribute vec4 iBk;attribute vec4 iBk2;
vec2 mvR(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
float mvTh,mvS2;vec2 mvK;
void mvLeg(float sd){float pa=iBk.y+(sd<0.?3.14159265:0.);vec2 P=vec2(${MV_BK.BB[0]},${MV_BK.BB[1]})+${MV_BK.RC}*vec2(-cos(pa),-sin(pa));vec2 H=vec2(${MV_BK.HIP[0]},${MV_BK.HIP[1]});
 vec2 d=P-H;float D=min(length(d),${(MV_BK.L1+MV_BK.L2-.006).toFixed(3)});float base=atan(d.y,-d.x);
 float k=acos(clamp((${MV_BK.L1*MV_BK.L1}+D*D-${MV_BK.L2*MV_BK.L2})/(2.*${MV_BK.L1}*D),-1.,1.));mvTh=base+k;mvK=H+${MV_BK.L1}*vec2(-cos(mvTh),sin(mvTh));mvS2=atan(P.y-mvK.y,-(P.x-mvK.x));}
// 傳回這個頂點的姿勢（位置 p、法線 n）；不屬於這台變體的零件收成一點
bool mvBkPose(inout vec3 p,inout vec3 n){float pt=aMv.x;
 if(aMv.z>.5&&floor(mod(floor(aMv.z+.5)/exp2(iBk.z),2.))<.5){p=vec3(0.);return false;}
 if(pt>.5&&pt<2.5){vec2 c=pt<1.5?vec2(${MV_BK.WF[0]},${MV_BK.WF[1]}):vec2(${MV_BK.WR[0]},${MV_BK.WR[1]});p.yz=mvR(p.yz-c,iBk.x)+c;n.yz=mvR(n.yz,iBk.x);}
 else if(pt>2.5&&pt<3.5){vec2 c=vec2(${MV_BK.BB[0]},${MV_BK.BB[1]});p.yz=mvR(p.yz-c,iBk.y)+c;n.yz=mvR(n.yz,iBk.y);}
 else if(pt>3.5&&pt<7.5){mvLeg(pt<5.5?1.:-1.);bool th=pt<4.5||(pt>5.5&&pt<6.5);float a=th?-mvTh:-mvS2;vec2 o=th?vec2(${MV_BK.HIP[0]},${MV_BK.HIP[1]}):mvK;p.yz=mvR(p.yz,a)+o;n.yz=mvR(n.yz,a);}
 return true;}`;
function mvBkPatch(sh,depth){sh.vertexShader=(depth?'':MV_BK_PAL)+MV_BK_VS+'\n'+sh.vertexShader;
 if(depth){sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\t{vec3 nn=vec3(0.,0.,1.);mvBkPose(transformed,nn);if(iBk2.x<.5)transformed=vec3(0.);}');return;}
 sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n\tvec3 mvP=position;bool mvOn=mvBkPose(mvP,objectNormal);')
  .replace('#include <begin_vertex>','#include <begin_vertex>\n\ttransformed=mvP;')
  .replace('#include <color_vertex>',`#include <color_vertex>
	{float sl=aMv.y,v=iBk.z,h=iBk.w;
	 if(sl>.5&&sl<1.5)vColor.xyz=v<.5?mvFrM(fract(h*3.7)):v<1.5?mvFrS(fract(h*3.7)):mvFrT(fract(h*3.7));
	 else if(sl<2.5&&sl>1.5)vColor.xyz=v<.5?mvCoM(fract(h*5.3)):v<1.5?mvCoS(fract(h*5.3)):mvCoT(fract(h*5.3));
	 else if(sl<3.5&&sl>2.5)vColor.xyz=v>.5&&v<1.5?vec3(.018,.02,.026):mvPa(fract(h*7.9));
	 else if(sl<4.5&&sl>3.5)vColor.xyz=mvHair(fract(h*11.3));
	 else if(sl<5.5&&sl>4.5)vColor.xyz=mvHe(fract(h*13.1));
	 else if(sl<6.5&&sl>5.5)vColor.xyz=mvSk(fract(h*17.7));
	 else if(sl<7.5&&sl>6.5)vColor.xyz=mvBag(fract(h*19.3));}`);}
function mvBkMat(q){MV.bkM=MV.bkM||{};if(MV.bkM[q])return MV.bkM[q];const m=q?new THREE.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x2a2d30}):new THREE.MeshLambertMaterial({vertexColors:true});
 m.onBeforeCompile=sh=>mvBkPatch(sh,false);m.customProgramCacheKey=()=>'mvbk'+q;m.userData.shared=true;return MV.bkM[q]=m;}
function mvBkDepth(){if(MV.bkD)return MV.bkD;const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=sh=>mvBkPatch(sh,true);m.customProgramCacheKey=()=>'mvbkd';return MV.bkD=m;}
// 每台的變體（0 媽媽車、1 學生、2 觀光）與種子
const MV_BK_VAR={gnb:[0,.37],fjc:[1,.61],kyc1:[1,.23],kyc2:[2,.71],kyc3:[2,.08]};
function mvBkSys(){if(MV.bk)return MV.bk;const q=mvQ()>=1?1:0,im=new THREE.InstancedMesh(mvBikeGeo(q),mvBkMat(q),MV_BK.MAX);im.count=0;im.frustumCulled=false;im.visible=false;im.name='mvBikes';
 im.customDepthMaterial=mvBkDepth();scene.add(im);return MV.bk={im,q,st:new Map(),list:[],near:0};}
function mvByD(a,b){return a.d-b.d;}
function mvInScene(o){let p=o;while(p){if(!p.visible)return false;if(p===scene)return true;p=p.parent;}return false;}
function mvHide(o){o.traverse(m=>{if(m.layers.mask!==(1<<31))m.layers.set(31);});}
const _mvM=new THREE.Matrix4(),_mvR=new THREE.Matrix4().makeRotationY(-Math.PI/2),_mvV=new THREE.Vector3(),_mvV2=new THREE.Vector3();
// 這一幀要畫的腳踏車：[{o, rot（車頭朝 −x 的代理要轉）, key}]
const MV_BK_ENT=new Map();
function mvBkEnt(o,rot,key){let e=MV_BK_ENT.get(o);if(!e){e={o,rot,key,d:0,i:0,x:0,y:0,z:0,h:0};MV_BK_ENT.set(o,e);if(MV_BK_ENT.size>64){const k=MV_BK_ENT.keys().next().value;MV_BK_ENT.delete(k);}}return e;}
function mvBkGather(out){out.length=0;
 if(typeof GN!=='undefined'&&GN.bike){mvHide(GN.bike);if(mvInScene(GN.bike))out.push(mvBkEnt(GN.bike,false,'gnb'));}
 if(typeof VIS3!=='undefined')for(const id in VIS3.objs){const o=VIS3.objs[id];if(!o||!o.isMesh||!o.geometry||!o.geometry.userData.mvBike)continue;mvHide(o);if(mvInScene(o))out.push(mvBkEnt(o,true,id));}
 return out;}
function mvBkFrame(dt){const S=mvBkSys(),q=mvQ(),qq=q>=1?1:0;if(S.q!==qq){S.q=qq;S.im.geometry=mvBikeGeo(qq);S.im.material=mvBkMat(qq);}
 const list=mvBkGather(S.list),A=mvBikeInst(),cx=car?car.position.x:0,cz=car?car.position.z:0;let n=0;
 const real=q>=2&&!!VIS2.shAct&&sun.castShadow&&renderer.shadowMap.autoUpdate!==false;S.cast=0;
 const ds=S.ds||(S.ds=[]);ds.length=0;
 for(const e of list){if(n>=MV_BK.MAX)break;const o=e.o;o.updateWorldMatrix(true,false);let st=S.st.get(e.key);if(!st){st={w:0,c:Math.random()*6.28,x:0,z:0,v:0,init:false};S.st.set(e.key,st);}
  const me=o.matrixWorld.elements,x=me[12],z=me[14];if(st.init&&dt>0){const v=Math.min(12,Math.hypot(x-st.x,z-st.z)/dt);st.v=st.v*.75+v*.25;}st.init=true;st.x=x;st.z=z;
  st.w=(st.w+st.v/.35*dt)%(Math.PI*2);st.c=(st.c+st.v/(.35*2.4)*dt)%(Math.PI*2);
  _mvM.copy(o.matrixWorld);if(e.rot)_mvM.multiply(_mvR);S.im.setMatrixAt(n,_mvM);
  const vr=MV_BK_VAR[e.key]||[(e.key.charCodeAt(e.key.length-1)%3),(e.key.charCodeAt(0)*.137)%1];
  A.iBk.setXYZW(n,st.w,st.c,vr[0],vr[1]);e.d=Math.hypot(x-cx,z-cz);e.i=n;e.x=x;e.z=z;e.y=me[13];e.h=Math.atan2(_mvM.elements[8],_mvM.elements[10]);A.iBk2.setXYZW(n,0,0,0,0);ds.push(e);n++;}
 // 極高：最近 2 台、25 m 內真投影
 if(real){ds.sort(mvByD);for(let k=0;k<ds.length&&k<2;k++)if(ds[k].d<25){A.iBk2.setX(ds[k].i,1);S.cast++;}}
 S.im.count=n;S.im.visible=n>0;S.im.castShadow=S.cast>0;S.drawn=ds;S.byI=null;
 if(n){S.im.instanceMatrix.needsUpdate=true;A.iBk.needsUpdate=true;A.iBk2.needsUpdate=true;}}

/* ---------- 4. 人力車＋車夫 ----------
   模型座標照原本（車頭＝梶棒朝 −x、z 橫向、y 上）；車輪軸 x=.35、半徑 .6。停著等客人：梶棒放在地上（整台繞車軸往前傾）、前面放踏台。 */
function mvRickGeo(q){MV.rkG=MV.rkG||{};if(MV.rkG[q])return MV.rkG[q];const g=mvNR(()=>{const b=new MvB(),L=MVL,BK=L('#141416'),LQ=L('#1b1a1c'),RD=L('#8e1c22'),RD2=L('#6e1418'),GD=L('#b89048'),WD=L('#7a5236'),TI=L('#121314'),SP=L('#6b4a32'),HB=L('#2a2a2c'),HD=L('#1e1f22');
  const ax=.35,ay=.6,R=.6,sg=q?8:5;
  // 車輪：外胎、紅漆輪圈、木輻條、輪轂
  for(const z of[-.6,.6]){b.geo(CM.T(new THREE.TorusGeometry(R-.02,.032,q?4:3,q?28:16),ax,ay,z),TI);if(q)b.geo(CM.T(new THREE.TorusGeometry(R-.07,.022,3,28),ax,ay,z),RD);
   const ns=q?16:8;for(let k=0;k<ns;k++){const a=k/ns*Math.PI*2;b.geo(CM.cyl([ax,ay,z-Math.sign(z)*.05],[ax+Math.cos(a)*(R-.07),ay+Math.sin(a)*(R-.07),z],q?.012:.016,q?.01:.014,q?4:3,true),q?SP:RD);}
   b.geo(CM.T(new THREE.CylinderGeometry(.07,.07,.16,q?10:6),ax,ay,z-Math.sign(z)*.04,Math.PI/2,0,0),HB);}
  mvCY(b,[ax,ay,-.6],[ax,ay,.6],.025,.025,sg,BK);
  // 車身（黑漆）：底盤、左右側板、腳踏板、前擋板、擋泥板，金色細線
  mvBX(b,.95,.08,1.04,.05,.86,0,LQ);for(const s of[1,-1]){mvBX(b,1.05,.36,.05,.1,1.06,s*.5,LQ);mvBX(b,1.0,.02,.055,.1,1.2,s*.5,GD);}
  mvBX(b,.5,.05,.9,-.6,.56,0,LQ);mvBX(b,.05,.32,.9,-.84,.72,0,LQ);mvBX(b,.4,.025,.86,-.6,.595,0,RD2);
  for(const s of[1,-1]){const g2=new THREE.TorusGeometry(R+.06,.045,2,q?14:7,Math.PI*.62);b.geo(CM.T(g2,ax,ay,s*.6,0,0,Math.PI*.2),LQ);}
  // 坐墊、靠背（紅）、扶手
  mvBX(b,.62,.16,.92,.22,1.0,0,RD);mvBX(b,.14,.62,.92,.58,1.36,0,RD,0,0,-.18);for(const s of[1,-1])mvBX(b,.62,.05,.06,.2,1.36,s*.49,LQ);
  if(q){mvBX(b,.58,.02,.88,.22,1.09,0,RD2);mvBX(b,.56,.05,.84,-.25,.98,0,L('#c9b48a'));}
  // 梶棒（兩根）＋橫桿
  for(const s of[1,-1])mvCY(b,[-.1,.92,s*.46],[-1.95,.92,s*.46],.032,.028,sg,LQ);mvCY(b,[-1.95,.92,-.5],[-1.95,.92,.5],.03,.03,sg,LQ);
  if(q)for(const s of[1,-1])mvCY(b,[-1.6,.92,s*.46],[-1.95,.92,s*.46],.036,.036,8,GD);
  // 車篷：幾條拱骨＋篷布（雙面）
  {const ribs=[[.78,1.12,.06],[.72,1.62,.5],[.52,1.88,.56],[.22,1.92,.56],[-.02,1.82,.54]],N=q?10:7,rings=[];
   for(const[x,y,w]of ribs){const r=[];for(let k=0;k<=N;k++){const a=Math.PI*k/N,zz=-Math.cos(a)*.56,yy=y-(1-Math.sin(a))*(y-1.12)*.95;r.push([x+(1-Math.sin(a))*.08,yy,zz]);}rings.push(r);}
   for(let i=0;i<rings.length-1;i++)for(let k=0;k<N;k++){const a=rings[i][k],c=rings[i][k+1],d=rings[i+1][k],e=rings[i+1][k+1];b.quad(a,c,d,e,HD,[0,1,0]);b.quad(a,d,c,e,L('#3a2a24'),[0,-1,0]);}
   if(q)for(const i of[1,2,4])for(let k=0;k<N;k++)mvCY(b,rings[i][k],rings[i][k+1],.014,.014,3,BK);}
  // 燈籠（左前角，紅）、膝掛（紅毯）
  mvCY(b,[-.78,1.25,.42],[-.78,1.42,.42],.012,.012,4,BK);b.geo(CM.T(new THREE.CylinderGeometry(.07,.07,.2,q?10:6),-.78,1.13,.42),L('#c8302a'));
  if(q){mvBX(b,.1,.03,.1,-.78,1.245,.42,BK);mvBX(b,.1,.03,.1,-.78,1.03,.42,BK);}
  mvBX(b,.06,.5,.88,-.3,.78,0,RD,0,0,.35);
  return b.build();},14161+q);
 // 停著：整台繞車軸往前傾（梶棒前端貼地）
 const ang=.37;g.translate(-.35,-.6,0);g.rotateZ(ang);g.translate(.35,.6,0);
 // 踏台（不跟著傾斜，放在地上）
 {const b=new MvB(),W=MVL('#8a6440');mvBX(b,.34,.2,.48,-1.45,.1,-.02,W);mvBX(b,.36,.03,.5,-1.45,.215,-.02,MVL('#a27a50'));const g2=b.build();g.userData.extra=g2;}
 const m=mvMergeGeo([g,g.userData.extra]);m.userData.shared=true;g.dispose();return MV.rkG[q]=m;}
function mvMergeGeo(list){const out=new THREE.BufferGeometry();for(const k of['position','normal','color']){let n=0;for(const g of list)n+=g.attributes[k].array.length;const a=new Float32Array(n);let o=0;for(const g of list){a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length;}out.setAttribute(k,new THREE.BufferAttribute(a,3));}
 out.computeBoundingSphere();return out;}
// 車夫：人形代理（深色衣），在梶棒前面；偶爾左右走兩步、站著時轉頭看車
function mvRickFrame(dt){const lv=L;if(!lv||lv.key!=='kyoto'||typeof VIS3==='undefined'){if(MV.rk&&MV.rk.p&&MV.rk.p.parent)MV.rk.p.parent.remove(MV.rk.p);return;}
 const o=VIS3.objs.kyr1;if(!o)return;let K=MV.rk;
 if(!K||K.o!==o){if(K&&K.p&&K.p.parent)K.p.parent.remove(K.p);K=MV.rk={o,p:null,z:0,tz:0,t:2+Math.random()*2,walk:false};}
 const q=mvQ()>=1?1:0;if(K.q!==q){K.q=q;o.geometry=mvRickGeo(q);if(q){o.material=n4VehMat();}else o.material=VIS3_MAT.body;}
 if(!K.p||!K.p.parent){try{K.p=window.__v23vis.makePed('dark');world.add(K.p);}catch(e){mvLog(e,'puller');return;}}
 const vis=mvInScene(o);K.p.visible=vis;if(!vis)return;
 // 走動：站 3.5～6 秒 → 走到另一邊（z ±0.35），時速約 0.7 m/s
 K.t-=dt;if(K.walk){const d=K.tz-K.z,st=.7*dt;if(Math.abs(d)<=st){K.z=K.tz;K.walk=false;K.t=3.5+Math.random()*2.5;}else K.z+=Math.sign(d)*st;}
 else if(K.t<=0){K.tz=K.z>0?-.3:.3;K.walk=true;}
 o.updateWorldMatrix(true,false);_mvV.set(-2.12,0,K.z).applyMatrix4(o.matrixWorld);const ry=o.rotation.y;
 K.p.position.set(_mvV.x,o.position.y,_mvV.z);K.p.rotation.y=K.walk?(K.tz>K.z?ry:ry+Math.PI):ry+Math.PI*1.08;window.__v23vis.animate(K.p,K.walk?'walk':'stare');}
// 換成新的人力車模型（原本的車夫在模型裡，現在由人形系統畫）
try{if(typeof VIS3_GEO!=='undefined'){VIS3_GEO.kyr1=mvRickGeo(0);if(VIS3_GEO.fjc)VIS3_GEO.fjc.userData.mvBike=1;if(VIS3_GEO.kyc1)VIS3_GEO.kyc1.userData.mvBike=1;}}catch(e){mvLog(e,'geo');}

/* ---------- 3. 車影：更多會動的車接進影子清單 ---------- */
// 只讓最大的那個網格（車身）投影：取代暗影的 1 個 call；畫質切換換了網格時重選
function mvCastInfo(o){const u=o.userData;let ci=u.visCast;if(ci&&!ci.mvSel)return ci;if(!ci){let blob=null;o.traverse(m=>{if(m.isMesh&&m.geometry===shadowGeo)blob=m;});ci=u.visCast={cast:[],blob,on:null,mvSel:1,mvKey:'',mvF:-99,mvQ:-1};}
 const fr=VIS.frameN|0,ql=mvQ();if(fr-ci.mvF<30&&ci.mvQ===ql&&ci.cast.length)return ci;ci.mvF=fr;ci.mvQ=ql;
 let n=0,best=null,bn=-1;o.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.geometry===shadowGeo||!m.geometry||!m.geometry.attributes.position||m.material&&m.material.transparent)return;let p=m,v=true;while(p&&p!==o){if(!p.visible)v=false;p=p.parent;}if(!v)return;n++;const c=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count;if(c>bn){bn=c;best=m;}});
 const key=n+':'+(best?best.id:0);if(key!==ci.mvKey){for(const m of ci.cast)m.castShadow=false;ci.cast.length=0;if(best)ci.cast.push(best);ci.mvKey=key;ci.on=null;ci.m13=null;}return ci;}
const MV_SH_KINDS={car:1,xcar:1,bus:1,truck:1,stk:1};
function mvShadowList(){const out=MV.ext;out.length=0;const add=o=>{if(o)out.push(o);};
 if(typeof GN!=='undefined'){for(const o of GN.cars)add(o);}
 if(typeof G19!=='undefined')for(const o of G19.npc)add(o);
 if(typeof G23!=='undefined'&&G23.pool)for(const k of['amb','fire','onc','park'])add(G23.pool[k]);
 const st=L&&L._st;if(typeof VIS3!=='undefined'&&st&&st.npc)for(const n of st.npc){if(MV_SH_KINDS[n.kind])add(VIS3.objs[n.id]);}
 return out;}
{const _sf=visShadowFrame;visShadowFrame=function(P){const r=_sf.apply(this,arguments);try{mvShadowExtra();}catch(e){mvLog(e,'shadow');}return r;};}
function mvShadowExtra(){const list=VIS2.shObjs,act=!!VIS2.shAct,had=MV.shSeen||(MV.shSeen=new Set());had.clear();for(const o of list)had.add(o);
 const add=[];for(const o of mvShadowList()){if(had.has(o))continue;had.add(o);mvCastInfo(o);add.push(o);}
 const T=MV.tr;if(T&&T.obj&&!had.has(T.obj)){had.add(T.obj);add.push(T.obj);}
 // 人力車：極高才真投影（標準、高畫質用柔影＝0 call）
 const K=MV.rk;if(K&&K.o&&mvQ()<2&&K.o.userData.visCast){K.o.castShadow=false;K.o.userData.visCast=null;}   // 降回高畫質／標準：不再投影、改回柔影
 if(K&&K.o&&mvQ()>=2&&!had.has(K.o)){if(!K.o.userData.visCast||K.o.userData.visCast.rk!==K.o.geometry)K.o.userData.visCast={cast:[K.o],blob:null,on:null,rk:K.o.geometry};had.add(K.o);add.push(K.o);}
 for(const o of add){const ci=o.userData.visCast;if(!ci)continue;o.getWorldPosition(_mvV2);const on=act&&o.visible&&_mvV2.distanceToSquared(VIS2.center)<26*26;
  if(ci.on!==on){for(const m of ci.cast)m.castShadow=on;if(ci.blob)ci.blob.visible=!on;ci.on=on;}list.push(o);}}

/* ---------- 柔影：腳踏車、人力車併進路人的接地柔影（同 1 個 draw call） ----------
   柔影的形狀在 P14 的 shader 裡算（徑向淡出）；這裡用 y 縮放當旗標：2＝全濃度（不受「近處的人在投影時柔影變淡」影響）、3＝跟路人一樣變淡（本身也在投影） */
{const _bm=p14BlobMat;p14BlobMat=function(){const m=_bm.apply(this,arguments),prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){prev.call(this,sh,r);sh.vertexShader=sh.vertexShader.replace('vP14=uR>0.','float mvSY=length(instanceMatrix[1].xyz);vP14=mvSY>2.5?uK:mvSY>1.5?1.:uR>0.');};
 const k0=m.customProgramCacheKey;m.customProgramCacheKey=()=>(k0?k0():'')+'mv';return m;};}
// 柔影要貼在「實際看到的地面」上（路面網格、路口鋪面、雪層都可能比代理的 y 高幾公分）：
// 從上面往下打射線，取代理腳下 45 cm 內最高的面；每台移動 0.5 m 或過 1 秒才重打（換關、換畫質重建候選清單）
const MV_GR={rc:new THREE.Raycaster(),o:new THREE.Vector3(),dn:new THREE.Vector3(0,-1,0),hits:[],cache:new Map(),w:null,list:null,n:-1,q:-1};
function mvGroundList(){const q=mvQ();if(MV_GR.w===world&&MV_GR.list&&MV_GR.n===world.children.length&&MV_GR.q===q)return MV_GR.list;const out=[],skip=new Set();
 if(typeof VIS3!=='undefined')for(const id in VIS3.objs)if(VIS3.objs[id])skip.add(VIS3.objs[id]);   // 會動的 NPC（人力車本身、公車…）不算地面
 world.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.geometry||!m.geometry.attributes.position||!m.layers.test(MV_GR.rc.layers))return;const mt=m.material;if(!mt||Array.isArray(mt)||mt.visible===false||(mt.transparent&&mt.opacity<.3)||mt.blending===THREE.AdditiveBlending)return;
  let p=m,v=true;while(p&&p!==world){if(!p.visible||skip.has(p))v=false;p=p.parent;}if(v)out.push(m);});
 MV_GR.w=world;MV_GR.list=out;MV_GR.n=world.children.length;MV_GR.q=q;MV_GR.cache.clear();return out;}
function mvGroundY(key,x,y,z){if(typeof world==='undefined'||!world)return y;const list=mvGroundList(),now=VIS.t||0;let e=MV_GR.cache.get(key);
 if(e&&Math.abs(e.x-x)+Math.abs(e.z-z)<.5&&Math.abs(e.y-y)<.2&&now-e.t<1)return e.gy;
 const rc=MV_GR.rc,H=MV_GR.hits;rc.set(MV_GR.o.set(x,y+1.2,z),MV_GR.dn);rc.near=0;rc.far=1.8;H.length=0;let gy=y;
 try{rc.intersectObjects(list,false,H);for(const h of H){const hy=h.point.y;if(hy<=y+.45&&hy>gy)gy=hy;}}catch(err){mvLog(err,'ground');}
 if(!e){e={};MV_GR.cache.set(key,e);}e.x=x;e.y=y;e.z=z;e.gy=gy;e.t=now;return gy;}
const _mvQ=new THREE.Quaternion(),_mvS=new THREE.Vector3(),_mvY=new THREE.Vector3(0,1,0),_mvP=new THREE.Vector3(),_mvSh=new THREE.Vector3();
// 太陽方向：每公尺高度的影子位移（跟 [1.3-SHADOW] 一樣）
function mvSunU(){const d=VIS.sunDir||VIS_DAY.sunPos.clone().normalize(),y=Math.max(d.y,.22);return _mvSh.set(-d.x/y,0,-d.z/y);}
function mvBlobAdd(B,n,x,y,z,h,w,l,hgt,faint,key){if(n>=P14.MAXB)return n;const gy=key?mvGroundY(key,x,y,z):y;const night=TOD.key==='night';let ox=0,oz=0,k=1;
 if(!night){const u=mvSunU(),L0=Math.hypot(u.x,u.z),s=Math.min(1.2,L0),f=L0>1e-4?s/L0:0;ox=u.x*f*hgt*.4;oz=u.z*f*hgt*.4;k=1+s*.3;}
 _mvP.set(x+ox,gy+.03,z+oz);_mvQ.setFromAxisAngle(_mvY,h);_mvS.set(w*k,faint?3:2,l*k);_mvM.compose(_mvP,_mvQ,_mvS);B.setMatrixAt(n,_mvM);return n+1;}
{const _pf=p14Frame;p14Frame=function(){const r=_pf.apply(this,arguments);try{mvBlobs();}catch(e){mvLog(e,'blob');}return r;};}
function mvBlobs(){const B=P14.blob;if(!B)return;let n=B.count;const n0=n;
 const S=MV.bk;if(S&&S.drawn&&S.im.visible)for(const e of S.drawn){if(!mvInScene(e.o))continue;e.o.updateWorldMatrix(true,false);const me=e.o.matrixWorld.elements,h=Math.atan2(me[8],me[10])+(e.rot?-Math.PI/2:0);n=mvBlobAdd(B,n,me[12],me[13],me[14],h,.62,1.95,1.3,A_cast(e),e.key);}
 const K=MV.rk;if(K&&K.o&&mvInScene(K.o)){const ci=K.o.userData.visCast,real=ci&&ci.m13==='real',sunm=ci&&ci.m13==='sun';if(!sunm){K.o.updateWorldMatrix(true,false);_mvV.set(-.69,0,0).applyMatrix4(K.o.matrixWorld);
  n=mvBlobAdd(B,n,_mvV.x,K.o.position.y,_mvV.z,K.o.rotation.y+Math.PI/2,1.45,3.6,1.4,real,'rk');}}
 if(n!==n0){B.count=n;B.visible=true;B.instanceMatrix.needsUpdate=true;}}
function A_cast(e){const A=MV.bkI;return!!(A&&A.iBk2.getX(e.i)>.5);}

/* ---------- 每幀 ---------- */
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(MV.last||now))/1000));MV.last=now;
  mvTrainFrame(dt);mvBkFrame(dt);mvRickFrame(dt);}catch(e){mvLog(e,'frame');}return r;};}
// 測試掛勾：幽靈檢查（看得到＝撞得到）、數字
function mvGhost(R){const out=[];try{const c=sim,S=MV.bk;
  // 腳踏車：每個看得到的代理都有一台畫在同一個位置
  if(S){const list=mvBkGather([]);for(const e of list){const o=e.o;o.updateWorldMatrix(true,false);const x=o.matrixWorld.elements[12],z=o.matrixWorld.elements[14];if(Math.hypot(x-c.x,z-c.z)>R)continue;
    const d=(S.drawn||[]).find(q=>q.o===o);if(!d){out.push('MV:bike:'+e.key+':notDrawn');continue;}if(Math.hypot(d.x-x,d.z-z)>.05)out.push('MV:bike:'+e.key+':drawnAt+'+Math.hypot(d.x-x,d.z-z).toFixed(2));if(!S.im.visible||S.im.count<=d.i)out.push('MV:bike:'+e.key+':noInst');}}
  // 火車：看得到就有網格；碰撞盒＝車身
  const T=MV.tr;if(T&&T.obj.visible&&mvInScene(T.obj)){const g=T.mesh.geometry;if(!g.attributes.position||!T.mesh.visible)out.push('MV:train:noMesh');else{g.computeBoundingBox();const bb=g.boundingBox,a=T.cars[0].zc-T.cars[0].hl,b=T.cars[T.cars.length-1].zc+T.cars[T.cars.length-1].hl;
    if(Math.abs(bb.min.z-a)>.35||Math.abs(bb.max.z-b)>.35||bb.max.x>T.cars[0].hw+.06)out.push('MV:train:box '+[bb.min.z,bb.max.z,bb.max.x].map(v=>v.toFixed(2)).join(','));}}
 }catch(e){out.push('MV:err:'+e.message);}return out;}
try{if(window.__dojo)window.__dojo.mv={MV,ghost:mvGhost,trainGeo:mvTrainGeo,bikeGeo:mvBikeGeo,rickGeo:mvRickGeo,
 stats:()=>({train:MV.tr?{kind:MV.tr.kind,q:MV.tr.q,tris:MV.tr.mesh.geometry.attributes.position?MV.tr.mesh.geometry.attributes.position.count/3:0,cast:MV.tr.mesh.castShadow,blob:MV.tr.blob.visible}:null,
  bikes:MV.bk?{n:MV.bk.im.count,cast:MV.bk.cast,tris:MV.bk.im.geometry.userData.tris}:null,rick:MV.rk?{tris:MV.rk.o.geometry.attributes.position.count/3,puller:!!(MV.rk.p&&MV.rk.p.visible)}:null})};}catch(e){}
/* ===== [1.4-MOVE] end ===== */
