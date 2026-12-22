/* ===== [1.6.1-PPL] 所有關卡的人更真實（行人、路邊的人、超商前、教學關的人、腳踏車騎士；1.6.1 使用者要求） =====
   全遊戲的人形本來就都經過 [VIS] v23 的 instanced 角色系統（v23Chars；[1.4-PED] 加影子／造型）。這一段換掉它用的「模型」，接法不變：
   1. 共用、參數化的人形 pplGeo(型別, 季節, 精細度)：約 7.3 頭身；頸、肩、肘、膝、手掌、鞋；身體是放樣的圓滑剖面（低多邊形但不是方塊）；
      頭形（下顎收窄、後腦）、髮型有髮際線（瀏海、鬢角、後頸）＋長髮／包頭、臉（眼、眉、鼻、嘴、耳；淡淡的眼窩與臉頰陰影）；
      衣服分上衣／褲／裙／鞋，衣服有淡淡的遮蔽陰影（腋下、褲襠、下擺），不再是一整塊平的顏色。
      型別：adult 一般、down 羽絨、coat 長大衣、kid 小學生、umbrella 撐傘、elder 高齡者（每一級畫質都有，不再只有高畫質）、
      新增 office 上班族（西裝、白襯衫、領帶、公事包）、student 中學生（原創制服：深色西裝外套＋白襯衫＋領結／領帶、灰色褲／裙，不仿任何真實學校）、
      worker 工作人員（工作服、螢光反光背心、安全帽、白手套、紅色指揮棒；給之後的工地／交通指揮用：window.__v23vis.makePed('worker')）。
      季節（冬／春秋／夏）換衣服：冬天外套較厚、圍巾（一半的人）；夏天短袖（前臂是皮膚）、小學生短褲。
   2. 每個人的差異（同一個 InstancedMesh，不加 draw call）：膚色 7 種、髮色（[1.4-PED] 調色盤）、鞋色、襯衫色、領帶色、書包色、傘色、
      安全帽色、圍巾色；穿裙的人依季節穿褲襪或光腿；衣服配色改成日本街頭常見的自然色（深藍、黑、灰、米色、駝色、橄欖綠…）。
   3. 動作：走路照原本的擺手擺腳（手肘、膝蓋）；站著的人輕微呼吸、重心左右移、手臂微晃（vertex shader，不吃 CPU）。
   4. LOD：近景（55 m 內）高畫質約 3k、標準約 1.6k 三角形；遠景約 0.5k（原本 0.9k）；型別、季節各 1 個 InstancedMesh（同原本做法）；
      幾何、材質共用（材質仍是 v23CharMat 一個）。
   5. 以前漏掉、還在畫舊方塊人的教學關行人（VIS3 的 ok1／gf1／gf2／ky1／ky2／fj3）也接進人形系統（原物件縮成 0，只讀它的位置；碰撞照舊）。
   6. 腳踏車騎士（[1.4-MOVE]）換成同一套頭、髮型、臉、手、鞋；踩踏、碰撞、變體照舊。
   不改：行人／腳踏車的位置、碰撞框（0.3 m 半寬）、事件、違規判定（禮讓行人等）、走路速度。 */
const PPL={err:0,geo:{},t:{value:0},sea:{value:.45},hk:new Map(),stat:{built:0}};
function pplLog(e,w){if(PPL.err++<6){console.warn('[1.6.1-PPL]',w,e);try{__elog(e,'ppl161 '+w);}catch(_){}}}
const PPL_TYPES=new Set(['adult','down','coat','kid','umbrella','elder','office','student','worker']);
for(const k of['office','student','worker'])V23_HUMS.add(k);
Object.assign(V23_ANIM_SPEC,{office:{stride:1.7,amp:.5},student:{stride:1.55,amp:.55},worker:{stride:1.6,amp:.5}});
// 日本街頭常見的自然配色（原本的陣列就地換內容：v22 路邊人群、v23 預設配色都讀它）
V23_COATS.length=0;V23_COATS.push(0x2b3346,0x1e1f22,0x3b3d42,0x6e7076,0xb9a98c,0x9a7650,0x5a5e48,0xe4e0d6,0x4a3a30,0x5a6f8a,0x6a2e36,0xa9abae,0x8a8468,0xc4a3a0,0x34483c,0x2b3346,0x1e1f22);
V23_PANTS.length=0;V23_PANTS.push(0x22252a,0x2e3440,0x3d4a5c,0x4b5466,0x5b4b3c,0x2b2e33,0x8c8270,0x6b6e73);
const PPL_OFFICE=[[0x24262b,0x24262b],[0x1f2738,0x1f2738],[0x3a3c42,0x3a3c42],[0x1b1c1f,0x1b1c1f],[0x45474d,0x2c2e33]],PPL_STUDENT=[[0x1f2638,0x5c5f66],[0x23252c,0x4a4e56],[0x1f2638,0x3c4250],[0x2b2d33,0x5c5f66]],
 PPL_WORKER=[[0x2b3a55,0x2b3a55],[0x5a5f63,0x45494e],[0x6b6450,0x56503f],[0x23324a,0x3a3d42]];

/* ---------- 1. 幾何小工具 ---------- */
const _pplC=new THREE.Color();
function pplM(r,g,b){if(g==null){g=b=r;}return new THREE.Color(r,g,b);}            // 線性的顏色倍數（vertex color；shader 拿來乘每個人的顏色）
function pplHex(r,g,b){if(g==null){g=b=r;}r=Math.min(1,r);g=Math.min(1,g);b=Math.min(1,b);return '#'+_pplC.setRGB(r,g,b).convertLinearToSRGB().getHexString();}
function pplTube(pts,rad,seg,colF){const b=new CM.Buf();CM.tube(pts,rad,seg,colF||(()=>pplM(1)),b);return b.build();}
function pplPaint(g,f){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const m=f(p.getX(i),p.getY(i),p.getZ(i));c[i*3]=m.r;c[i*3+1]=m.g;c[i*3+2]=m.b;}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;}
const pplSS=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// 站著的人的環境遮蔽（衣服、皮膚共用）：褲襠內側、腋下、小腿往下、下擺稍暗；肩膀上方稍亮
function pplAO(x,y,z){let v=1;const ax=Math.abs(x);
 if(y<.92&&y>.3)v*=1-.28*(1-pplSS(.02,.085,ax))*pplSS(.3,.75,y);
 if(y>1.1&&y<1.36&&ax>.1&&ax<.2)v*=1-.22*pplSS(.1,.17,ax)*(1-pplSS(1.28,1.36,y))*pplSS(1.1,1.2,y);
 if(y<.42)v*=.86+.14*pplSS(.05,.42,y);
 if(y>1.36)v*=1+.06*pplSS(1.36,1.44,y);
 return Math.max(.55,Math.min(1.08,v));}
const pplAOF=(k)=>(x,y,z)=>pplM(pplAO(x,y,z)*(k||1));
// 頭形：下顎收窄、下巴略前、後腦飽滿（單位球座標 u）
function pplHeadDef(u){let[x,y,z]=u;if(y<0){const k=pplSS(0,1,-y);x*=1-.2*k;if(z>0)z*=1-.06*k+.08*k*pplSS(.6,.95,-y);else z*=1-.18*k;}else if(z<0)z*=1+.06*pplSS(0,.6,y+.3);return[x,y,z];}
// 髮際線：從頭頂量的角度（弧度），依方位 a（0＝正前方）內插
const PPL_LINE={
 short:[[0,1.12],[.55,1.08],[.95,1.22],[1.22,1.74],[1.42,1.36],[1.9,1.5],[2.45,1.98],[Math.PI,2.12]],
 bang:[[0,1.2],[.55,1.18],[.95,1.3],[1.22,1.8],[1.42,1.4],[1.9,1.6],[2.45,2.05],[Math.PI,2.2]],
 elder:[[0,.82],[.6,.95],[1.0,1.25],[1.22,1.6],[1.42,1.36],[1.9,1.5],[2.45,1.92],[Math.PI,2.05]],
 kid:[[0,1.2],[.55,1.15],[.95,1.3],[1.22,1.72],[1.42,1.42],[1.9,1.58],[2.45,2.0],[Math.PI,2.15]]};
function pplLineAt(K,a){a=Math.abs(a);for(let i=1;i<K.length;i++)if(a<=K[i][0]){const[a0,t0]=K[i-1],[a1,t1]=K[i],k=(a-a0)/(a1-a0),s=k*k*(3-2*k);return t0+(t1-t0)*s;}return K[K.length-1][1];}
// 頭髮：從頭頂到髮際線的一片殼（厚度往邊緣收到貼頭皮，沒有破口）；R＝頭半徑，sc＝頭的縮放，c＝頭中心
function pplHairCap(c,R,sc,line,nA,nT,vol,jag){const P=[],C=[],I=[];
 for(let i=0;i<=nA;i++){const a=i/nA*Math.PI*2-Math.PI,th=pplLineAt(line,a);
  for(let j=0;j<=nT;j++){const t=j/nT,tt=t*th;let u=[Math.sin(tt)*Math.sin(a),Math.cos(tt),Math.sin(tt)*Math.cos(a)];u=pplHeadDef(u);
   const back=Math.max(0,-Math.cos(a)),v=(vol*(1+.45*Math.cos(tt)+.35*back*Math.sin(tt)))*(1-Math.pow(t,5))+(jag&&t>.75?.012*Math.sin(a*11+1.3)*(t-.75)*4:0);
   const r=R*(1.018+v);P.push(c[0]+u[0]*r*sc[0],c[1]+u[1]*r*sc[1],c[2]+u[2]*r*sc[2]);const m=(.78+.3*Math.cos(tt*.8))*(1-.12*pplSS(.8,1,t));C.push(m,m,m);}}
 const W=nT+1;for(let i=0;i<nA;i++)for(let j=0;j<nT;j++){const p00=i*W+j,p10=(i+1)*W+j,p01=p00+1,p11=p10+1;I.push(p00,p01,p10,p10,p01,p11);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
// 長髮：髮際線後半圈往下垂到肩胛（開放的一片，材質是雙面）
function pplLongHair(c,R,sc,line,nA,len,col){const P=[],C=[],I=[],rows=4;let n=0;
 for(let i=0;i<=nA;i++){const a=Math.PI*.36+i/nA*Math.PI*1.28,aa=a>Math.PI?a-2*Math.PI:a,th=pplLineAt(line,aa);
  let u=[Math.sin(th)*Math.sin(aa),Math.cos(th),Math.sin(th)*Math.cos(aa)];u=pplHeadDef(u);const top=[c[0]+u[0]*R*1.03*sc[0],c[1]+u[1]*R*1.03*sc[1],c[2]+u[2]*R*1.03*sc[2]];
  const side=Math.abs(Math.sin(aa));
  for(let j=0;j<=rows;j++){const t=j/rows,y=top[1]-t*len*(1-.35*side),out=1+.18*Math.sin(t*Math.PI*.8);
   const x=top[0]*out*(1-.15*t),z=j===0?top[2]:Math.min(top[2]*out,-.03-.02*t)+(top[2]<-.05?-.035*t:0);P.push(x,y,z);const m=.9-.25*t;C.push(m,m,m);}n++;}
 const W=rows+1;for(let i=0;i<nA;i++)for(let j=0;j<rows;j++){const p00=i*W+j,p10=(i+1)*W+j,p01=p00+1,p11=p10+1;I.push(p00,p10,p01,p10,p11,p01);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
// 臉的明暗（乘在每個人的膚色上）：淡淡的眼窩、臉頰微紅、下巴下方陰影
function pplFaceF(hy,R){return(x,y,z)=>{const ly=(y-hy)/R,lx=x/R;let r=1,g=1,b=1;
 if(z>0){for(const s of[-1,1]){const d=Math.hypot(lx-s*.33,ly-.1);if(d<.3){const k=.13*(1-d/.3);r-=k;g-=k*1.05;b-=k;}const e=Math.hypot(lx-s*.45,ly+.25);if(e<.3){const k=.07*(1-e/.3);g-=k;b-=k*1.1;}}}
 if(ly<-.62){const k=.18*pplSS(-.62,-1.05,ly);r-=k;g-=k;b-=k;}
 return pplM(r,g,b);};}

/* ---------- 2. 人形模型 ----------
   座標：y 往上、面向 +z、身高 1.70 m（每個人的縮放另外加身高／體型差異；小學生 0.66 倍＋頭大一點）。
   關節（跟 v23／n4 的 shader 約定一樣）：aKind 1 大腿／上臂（髖 y .86、肩 y 1.38 擺動）、4 小腿＋鞋（膝 y .473 彎＋髖擺）、5 前臂＋手（肘 y 1.09 彎＋肩擺）、2 頭（轉頭）。
   aSlot：0 固定色、1 上衣（每人 iC1）、2 褲（iC2；穿裙的人＝褲襪或光腿）、3 裙、6 短髮／眉、12 包頭、13 長髮、7 鴨舌帽、8 毛帽、9 後背包、10 斜背包、11 手提袋、14 手機
          （以上同 [1.4-PED]）；15 皮膚、16 襯衫、17 鞋、18 領帶／領結、19 書包、20 傘面、21 安全帽、22 圍巾（新的；顏色＝每人調色盤 × 頂點色倍數）。
   q：2 高畫質近景、1 標準近景、0 遠景。 */
function pplGeo(v,sea,q){const key=v+'|'+sea+'|'+q;if(PPL.geo[key])return PPL.geo[key];const G=n4NR(()=>pplBuild(v,sea,q),16100+v.length*31+sea.charCodeAt(0)*7+q);PPL.geo[key]=G;PPL.stat.built++;return G;}
function pplBuild(v,sea,q){const B=new V23B(),win=sea==='W',sum=sea==='S',kid=v==='kid',umb=v==='umbrella',eld=v==='elder',off=v==='office',stu=v==='student',wkr=v==='worker';
 const puffy=v==='down'&&!sum,coat=(v==='coat'||eld)&&!sum,suit=off||stu,tw=puffy?1.15:coat?1.05:win&&!sum?1.03:1;
 const sg=q>=2?10:q>=1?6:5,sgT=q>=2?16:q>=1?10:6,hd=q>=2?[18,12]:q>=1?[12,8]:[8,6],cap=q>=2?[20,6]:q>=1?[10,4]:[8,3];
 const MK=[],mark=(id,fn)=>{const a=B.S.length;fn();MK.push([id,a,B.S.length]);};   // 標記隨身物品（寫進 aPP：坐在地上時怎麼擺）：2.xx 手提的包（小數＝包底離地高度）、3 拐杖、4 手機／指揮棒、5 貼身的包（跟著上半身）
 const HIP=.86,LEG=sx=>[1,HIP,0,sx,0],SHIN=sx=>[4,HIP,0,sx,0],ARM=sx=>[1,1.38,0,-sx*.6,0],FORE=sx=>[5,1.38,0,-sx*.6,0],HEAD=[2,0,0,0,0];
 const TB=(pts,rad,slot,limb,s,colF)=>B.add(pplTube(pts,rad,s||sg,colF||pplAOF()),null,slot,limb);
 const AD=(g,slot,limb,mul)=>B.add(g,typeof mul==='string'?mul:pplHex(mul==null?1:mul),slot,limb);
 const SPH=(r,w,h)=>new THREE.SphereGeometry(r,w,h),T=CM.T,shortSl=sum&&!coat&&!suit&&!wkr;
 /* 腳：鞋（鞋底＋鞋面）、小腿、大腿 */
 for(const sx of[-1,1]){const x=sx*.093;
  const shoeC=wkr?'#1c1c1e':off?'#141416':stu?'#3a2a20':null;
  if(q>0)B.add(pplTube([[x,.012,-.082],[x,.014,-.02],[x,.014,.07],[x,.012,.14],[x,.01,.158]],[[0,0],[.051,.014],[.053,.014],[.042,.012],[0,0]],q>=2?8:5),kid?'#e8e4dc':'#2a2826',0,SHIN(sx));
  const yo=q>0?0:-.02,up=pplTube([[x,.028+yo,-.078],[x,.06+yo,-.035],[x,.072+yo,.035],[x,.054+yo,.112],[x,.03+yo,.152]],[[0,0],[.049,.047],[.05,.043],[.042,.03],[0,0]],q>=2?9:q>=1?6:4,(X,Y,Z)=>pplM(Y>.06&&Z<0?.85:1));
  B.add(up,shoeC,shoeC?0:17,SHIN(sx));
  // 小腿：膝蓋微凸、小腿肚；夏天小學生短褲＝皮膚＋白襪
  const legSk=kid&&sum,legS=legSk?15:2;
  if(legSk)TB([[x,.055,0],[x,.13,0]],[[.046,.048],[.047,.049]],0,SHIN(sx),q>=2?8:6,()=>pplM(.86));                                                // 白襪
  TB(q>0?[[x,.07,-.004],[x,.19,.004],[x,.31,-.008],[x,.43,.004],[x,.49,.008]]:[[x,.07,0],[x,.3,-.006],[x,.49,.006]],
     q>0?[[.04,.043],[.048,.051],[.055,.059],[.057,.06],[.06,.063]]:[[.04,.043],[.055,.059],[.06,.063]],legS,SHIN(sx));
  if(!legSk&&!kid&&q>0)TB([[x,.075,.0],[x,.095,0]],[[.05,.053],[.052,.055]],2,SHIN(sx),sg,pplAOF(.85));                                   // 褲腳
  TB(q>0?[[x,.465,.006],[x,.6,.008],[x,.76,.002],[x*.93,.9,0]]:[[x,.465,.006],[x,.9,0]],q>0?[[.062,.064],[.072,.076],[.085,.089],[.093,.098]]:[[.062,.064],[.093,.098]],kid&&sum?0:2,LEG(sx),sg,
     kid&&sum?(X,Y,Z)=>{const c=CM.lin('#2a3a5a'),k=pplAO(X,Y,Z);return pplM(c.r*k,c.g*k,c.b*k);}:pplAOF());}                                          // 大腿（小學生夏天＝深藍短褲）
 /* 骨盆＋皮帶 */
 TB([[0,.79,0],[0,.87,0],[0,.97,0]],[[.1,.08],[.17,.114],[.17,.114]],2,null,sgT);
 if(!coat&&!puffy&&!suit&&!wkr&&q>0)AD(T(new THREE.TorusGeometry(.168,.011,3,q>=2?16:10),0,.952,0,Math.PI/2,0,0,1,.67,1),0,null,'#1d1c1b');
 /* 上衣：下擺 → 腰 → 胸 → 肩 → 衣領；長大衣到膝蓋；西裝外套蓋到臀部 */
 const hem=coat?[[0,.5,0],[0,.62,0],[0,.76,0],[0,.88,0]]:suit?[[0,.78,0],[0,.8,0]]:wkr?[[0,.84,0]]:[[0,.85,0]];
 const hemR=coat?[[0,0],[.214,.16],[.2,.146],[.19,.136]]:suit?[[0,0],[.182,.124]]:[[0,0]];
 const P0=[...hem,[0,.9,0],[0,1.02,0],[0,1.15,.008],[0,1.27,.012],[0,1.36,.002],[0,1.43,-.006],[0,1.462,0],[0,1.472,0]];
 const R0=[...hemR,[.18*tw,.128*tw],[.163*tw,.113*tw],[.172*tw,.121*tw],[.186*tw,.126*tw],[.19*tw,.122*tw],[.162*tw,.1*tw],[.074,.064],[0,0]];
 if(q===0){P0.splice(hem.length+1,1);R0.splice(hem.length+1,1);}
 TB(P0,R0,1,null,sgT,(x,y,z)=>pplM(pplAO(x,y,z)*(y<(coat?.56:suit?.84:.9)?.82:1)));
 if(puffy&&q>0)for(const y of[.97,1.08,1.19,1.3])AD(T(new THREE.TorusGeometry(.173*tw,.017,4,q>=2?18:12),0,y,.002,Math.PI/2,0,0,1,.7,1),1,null,.8);   // 羽絨分格
 if(q>0&&!suit&&!wkr&&!shortSl){AD(T(new THREE.BoxGeometry(.011,coat?.86:.5,.01),0,coat?.99:1.19,(coat?.143:.123)*tw),0,null,'#18191b');                 // 拉鍊／門襟
  if(coat&&q>=2)for(const y of[.72,.9,1.08,1.26])AD(T(new THREE.CylinderGeometry(.012,.012,.01,8),.03,y,.151*tw,Math.PI/2,0,0),0,null,'#2a2420');}
 if(!suit&&q>0)AD(T(new THREE.TorusGeometry(.074,shortSl?.012:.025,q>=2?5:3,q>=2?12:8),0,1.468,0,Math.PI/2,0,0,1,.92,1),1,null,shortSl?.75:.86);           // 衣領／圓領
 if(coat&&q>=2)AD(T(SPH(.12,10,6),0,1.47,-.085,0,0,0,1,.72,.72),1,null,.9);                                                                          // 大衣的帽兜
 /* 西裝／制服：白襯衫 V 領、翻領、領帶（學生：領帶或領結）；上班族的公事包 */
 if(suit&&q>0){const sh='#eeeeea';
  const FZ=[[1.02,.113],[1.15,.129],[1.27,.138],[1.36,.124],[1.43,.094],[1.47,.07]],Z=y=>{let r=FZ[0][1];for(let i=1;i<FZ.length;i++)if(y<=FZ[i][0]){const k=(y-FZ[i-1][0])/(FZ[i][0]-FZ[i-1][0]);r=FZ[i-1][1]+(FZ[i][1]-FZ[i-1][1])*Math.max(0,k);break;}else r=FZ[i][1];return r*tw+.006;};
  for(const s of[-1,1])B.add(pplTube([[s*.018,1.428,Z(1.43)-.004],[s*.05,1.452,.05],[s*.068,1.462,0]],[[.012,.004],[.012,.004],[.01,.004]],4,()=>pplM(1)),sh,0);   // 襯衫領尖
  const vb=new CM.Buf(),c=pplM(1);vb.tri([-.058,1.44,Z(1.44)],[.058,1.44,Z(1.44)],[0,1.2,Z(1.2)+.004],c,[0,0,1]);AD(vb.build(),0,null,sh);   // 襯衫 V 字
  for(const s of[-1,1]){const lb=new CM.Buf(),k=pplM(.72);lb.tri([s*.06,1.45,Z(1.45)+.002],[s*.1,1.38,Z(1.38)+.004],[s*.006,1.16,Z(1.16)+.008],k,[0,0,1]);lb.tri([s*.1,1.38,Z(1.38)+.004],[s*.07,1.2,Z(1.2)+.004],[s*.006,1.16,Z(1.16)+.008],k,[0,0,1]);B.add(lb.build(),null,1);}
  if(stu&&q>=2)AD(T(new THREE.BoxGeometry(.06,.03,.012),0,1.405,Z(1.405)+.008),18,null,1);                                                            // 領結（女生穿裙也一樣，簡化）
  {const h=stu?.18:.25,yc=stu?1.32:1.29,dz=Z(yc+h/2)-Z(yc-h/2);AD(T(new THREE.BoxGeometry(.034,h,.01),0,yc,Z(yc)+.006,Math.atan2(-dz,h),0,0),18,null,1);}                                                     // 領帶
  if(q>=2)for(const y of[.93,1.06])AD(T(new THREE.CylinderGeometry(.011,.011,.008,8),.004,y,Z(y)-.001,Math.PI/2,0,0),0,null,'#1b1b1d');}
 /* 工作人員：螢光反光背心＋銀色反光帶、安全帽、白手套、紅色指揮棒 */
 if(wkr){const vest=pplTube([[0,.9,0],[0,.92,0],[0,1.05,0],[0,1.2,.01],[0,1.33,.012],[0,1.42,-.004],[0,1.44,0]],[[0,0],[.19,.135],[.175,.124],[.183,.13],[.196,.134],[.17,.112],[0,0]].map(r=>[r[0]*tw*1.02,r[1]*tw*1.03]),sgT,pplAOF());
  B.add(vest,'#c9e534',0);const SV='#e6ecee';
  if(q>0)for(const y of[1.02,1.14])AD(T(new THREE.TorusGeometry(.188*tw,.014,3,q>=2?20:12),0,y,.0,Math.PI/2,0,0,1,.7,1),0,null,SV);
  if(q>0)for(const s of[-1,1])B.add(pplTube([[s*.1,1.15,.135],[s*.12,1.38,.11],[s*.12,1.45,0],[s*.11,1.38,-.12],[s*.1,1.15,-.135]],[[.018,.005],[.018,.005],[.018,.005],[.018,.005],[.018,.005]],4,()=>pplM(1)),SV,0);}
 /* 手臂：上臂（肩擺）、前臂＋手（肘彎）；夏天短袖 → 前臂是皮膚 */
 for(const sx of[-1,1]){
  if(umb&&sx>0){TB([[.19,1.4,0],[.215,1.25,.06],[.225,1.13,.13]],[[.056*tw,.056*tw],[.051*tw,.05*tw],[.046,.046]],shortSl?15:1,null);
   TB([[.225,1.13,.13],[.2,1.24,.22],[.172,1.31,.26]],[[.046,.046],[.041,.041],[.035,.035]],shortSl?15:1,null);
   AD(T(SPH(.043,q>=2?8:5,q>=2?6:4),.165,1.345,.27,0,0,0,.85,1,1),15,null,.96);continue;}
  TB(q>0?[[sx*.193,1.41,0],[sx*.212,1.3,-.004],[sx*.221,1.18,-.004],[sx*.224,1.1,0]]:[[sx*.193,1.41,0],[sx*.224,1.1,0]],q>0?[[.057*tw,.057*tw],[.054*tw,.053*tw],[.05*tw,.049*tw],[.047*tw,.046*tw]]:[[.057*tw,.057*tw],[.047*tw,.046*tw]],1,ARM(sx));
  if(shortSl&&q>0)TB([[sx*.205,1.37,0],[sx*.215,1.25,-.003]],[[.063,.063],[.06,.06]],1,ARM(sx),sg,pplAOF(.92));                                         // 短袖袖口
  const fs=shortSl?15:1;
  TB(q>0?[[sx*.224,1.105,0],[sx*.223,1.02,.004],[sx*.218,.93,.006],[sx*.214,.89,.006]]:[[sx*.224,1.105,0],[sx*.214,.89,.006]],q>0?[[.045*(shortSl?.88:tw),.044*(shortSl?.88:tw)],[.042,.041],[.036,.035],[.034,.033]]:[[.045,.044],[.034,.033]],fs,FORE(sx));
  if(!shortSl&&q>0)TB([[sx*.214,.907,.006],[sx*.213,.885,.006]],[[.038,.037],[.038,.037]],suit?16:1,FORE(sx),q>=2?8:5,()=>pplM(suit?1:.8));            // 袖口（西裝露出襯衫袖口）
  const glove=wkr||(puffy&&win),hs0=q>=2?[7,5]:q>=1?[5,4]:[4,3];
  AD(T(SPH(.043,hs0[0],hs0[1]),sx*.212,.845,.012,0,0,0,.62,1.12,.95),glove?0:15,FORE(sx),glove?(wkr?'#ecebe6':'#2a2a2c'):.95);                        // 手掌
  if(q>=2)AD(T(SPH(.018,5,4),sx*.2,.86,.042,0,0,0,1,1.4,1),glove?0:15,FORE(sx),glove?(wkr?'#ecebe6':'#2a2a2c'):.93);                                  // 拇指
  if(q>=2)AD(T(SPH(.03,5,4),sx*.214,.81,.016,0,0,0,.6,1.1,.9),glove?0:15,FORE(sx),glove?(wkr?'#ecebe6':'#2a2a2c'):.93);                              // 手指
  if(eld&&sx<0&&q>0)mark(3,()=>{TB([[-.214,.86,.03],[-.24,.43,.08],[-.255,.0,.13]],[[.012,.012],[.011,.011],[.011,.011]],0,FORE(sx),5,()=>CM.lin('#4a3424'));
   TB([[-.214,.88,-.04],[-.214,.89,.0],[-.214,.86,.035]],[[.014,.014],[.016,.016],[.014,.014]],0,FORE(sx),5,()=>CM.lin('#4a3424'));});
  if(wkr&&sx<0&&q>0)mark(4,()=>{AD(T(new THREE.CylinderGeometry(.018,.018,.34,q>=2?8:5),-.206,.78,.17,Math.PI/2.4,0,0),0,FORE(sx),'#ff4022');AD(T(new THREE.CylinderGeometry(.021,.021,.09,q>=2?8:5),-.21,.84,.02,Math.PI/2.4,0,0),0,FORE(sx),'#2a2b2e');});
  if(off&&sx>0&&q>0)mark(2.535,()=>{AD(T(new THREE.BoxGeometry(.075,.27,.38,1,1,1),.218,.67,.02),0,FORE(sx),'#1d1d20');AD(T(new THREE.TorusGeometry(.04,.008,4,8,Math.PI),.214,.81,.02,0,Math.PI/2,0),0,FORE(sx),'#1d1d20');});
  AD(T(SPH(.062*tw,q>=2?8:q>=1?6:4,q>=2?6:4),sx*.18,1.378,0,0,0,0,1,.86,1),1,null,1.04);}                                                                         // 肩
 /* 冬天圍巾（一半的人；slot 22） */
 if(win&&!kid&&!wkr&&q>0&&!puffy){AD(T(new THREE.TorusGeometry(.079,.034,q>=2?7:5,q>=2?16:10),0,1.474,.004,Math.PI/2,0,0,1,1,1.15),22,null,1);
  if(q>=2)B.add(pplTube([[.045,1.47,.075],[.06,1.38,.115],[.064,1.27,.126*tw],[.062,1.2,.131*tw]],[[.035,.012],[.036,.012],[.034,.011],[.034,.011]],6,()=>pplM(.9)),null,22);}
 /* 裙（slot 3，只在穿裙的人出現） */
 TB([[0,.58,0],[0,.6,0],[0,.74,0],[0,.9,0],[0,.99,0],[0,1.0,0]],[[0,0],[.252,.192],[.235,.178],[.206,.149],[.173,.123],[0,0]],3,null,q>=2?sgT:q>=1?8:5,(x,y,z)=>pplM(y<.62?.8:.98));
 /* 頸＋頭（小學生頭比例大）＋臉 */
 const hs=kid?1.2:1,R=.104*hs,hy=1.585+(kid?.035:0),sc=[.86,1.12,1];
 TB([[0,1.42,0],[0,1.5,.008],[0,1.54,.014]],[[.05,.05],[.047,.047],[.047,.047]],15,HEAD,q>=2?9:6,(x,y,z)=>pplM(y<1.47?.82:.9));
 {const g=SPH(1,hd[0],hd[1]),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=pplHeadDef([p.getX(i),p.getY(i),p.getZ(i)]);p.setXYZ(i,u[0]*R*sc[0],hy+u[1]*R*sc[1],.008+u[2]*R*sc[2]);}g.computeVertexNormals();
  B.add(q>0?pplPaint(g,pplFaceF(hy,R)):g,q>0?null:pplHex(.97),15,HEAD);}
 const surfZ=(x,y)=>{const a=x/(R*sc[0]),b=(y-hy)/(R*sc[1]);let u=Math.sqrt(Math.max(0,1-a*a-b*b));const d=pplHeadDef([a,b,u]);return .008+d[2]*R*sc[2];};
 if(q>0){for(const s of[-1,1]){const ex=s*.034*hs,ey=hy+.012*hs;AD(T(SPH(.0118*hs,q>=2?6:4,q>=2?4:3),ex,ey,surfZ(ex,ey)-.003,0,0,0,1.3,.78,.55),0,HEAD,'#17130f');      // 眼
   const bx=s*.036*hs,by=hy+.04*hs;AD(T(new THREE.BoxGeometry(.034*hs,.0075,.01),bx,by,surfZ(bx,by)-.001,0,0,s*-.14),eld?0:6,HEAD,eld?'#8a8580':1);           // 眉
   AD(T(SPH(.023*hs,q>=2?6:4,q>=2?4:3),s*R*sc[0]*.97,hy-.006,-.004,0,0,0,.42,1,.8),15,HEAD,.9);}                                                          // 耳
  AD(T(new THREE.ConeGeometry(.016*hs,.042*hs,q>=2?6:4),0,hy-.012*hs,surfZ(0,hy-.012*hs)+.006,Math.PI/2.15,0,0),15,HEAD,.98);                             // 鼻
  AD(T(new THREE.BoxGeometry(.03*hs,.0065,.007),0,hy-.052*hs,surfZ(0,hy-.052*hs)-.001),15,HEAD,pplHex(.78,.5,.47));}                                    // 嘴
 /* 頭髮：短髮（全部人）、長髮（slot 13）、包頭（slot 12）；高齡者灰白 */
 const line=eld?PPL_LINE.elder:kid?PPL_LINE.kid:stu?PPL_LINE.bang:PPL_LINE.short,hc=[0,hy,.008];
 B.add(pplHairCap(hc,R,sc,line,cap[0],cap[1],kid?.07:.06,q>=2),eld?'#a8a49e':null,eld?0:6,HEAD);
 if(!eld&&!wkr)B.add(pplLongHair(hc,R,sc,PPL_LINE.short,q>=2?10:q>=1?7:4,kid?.2:.3),null,13,HEAD);
 if(!kid&&!eld&&!wkr&&q>0)AD(T(SPH(.05,q>=2?8:5,q>=2?6:4),0,hy+.055,-.108,0,0,0,1,.9,1),12,HEAD,1);
 /* 帽子：鴨舌帽（7）、毛帽（8）＝一般大人的造型變化；小學生黃帽；高齡者帽子；工作人員安全帽 */
 const adultish=!kid&&!umb&&!eld&&!suit&&!wkr;
 if(adultish&&q>0){AD(T(SPH(.113,q>=2?12:8,q>=2?6:4,0,Math.PI*2,0,Math.PI*.5),0,hy+.03,.0,0,0,0,.95,.86,1.03),7,HEAD,1);
  AD(T(new THREE.CylinderGeometry(.08,.084,.012,q>=2?10:6,1,false,-Math.PI*.5,Math.PI),0,hy+.036,.082,0,0,0,1,1,.85),7,HEAD,.9);
  if(q>=2||win){AD(T(SPH(.112,q>=2?12:8,q>=2?6:4,0,Math.PI*2,0,Math.PI*.56),0,hy+.032,-.002,0,0,0,.93,1.06,1.02),8,HEAD,1);                         // 毛帽（標準畫質只有冬天）
   AD(T(new THREE.TorusGeometry(.1,.018,q>=2?5:3,q>=2?14:9),0,hy+.032,-.002,Math.PI/2,0,0,.97,1.05,1),8,HEAD,.85);}}
 if(kid){AD(T(SPH(.132*hs/1.2,q>=2?14:8,q>=2?8:5,0,Math.PI*2,0,Math.PI*.5),0,hy+.04,-.003,0,0,0,.95,.85,1.0),0,HEAD,'#f0c419');
  if(q>0)AD(T(new THREE.CylinderGeometry(.16*hs/1.2,.16*hs/1.2,.01,q>=2?16:10),0,hy+.04,-.003),0,HEAD,'#e8bb12');}
 if(eld&&q>0){const hc2=win?'#4a4038':'#b8ae98';AD(T(SPH(.11,q>=2?14:9,q>=2?8:5,0,Math.PI*2,0,Math.PI*.5),0,hy+.035,-.002,0,0,0,.95,.8,1.04),0,HEAD,hc2);
  AD(T(new THREE.CylinderGeometry(.078,.082,.012,q>=2?14:9,1,false,-Math.PI*.5,Math.PI),0,hy+.04,.08,0,0,0,1,1,.8),0,HEAD,hc2);}
 if(wkr){AD(T(SPH(.12,q>=2?16:9,q>=2?7:5,0,Math.PI*2,0,Math.PI*.5),0,hy+.05,-.006,0,0,0,.95,.92,1.02),21,HEAD,1);                                 // 安全帽（帽緣在眉毛上方，看得到臉）
  if(q>0){AD(T(new THREE.TorusGeometry(.118,.011,3,q>=2?18:10),0,hy+.052,-.004,Math.PI/2,0,0,.96,1.1,1),21,HEAD,.9);AD(T(new THREE.BoxGeometry(.012,.02,.2),0,hy+.158,-.006),21,HEAD,.92);
   for(const s of[-1,1])B.add(pplTube([[s*.1,hy+.02,.0],[s*.08,hy-.07,.03],[0,hy-.115,.065]],[[.004,.004],[.004,.004],[.004,.004]],3,()=>pplM(1)),'#2a2b2e',0,HEAD);}}
 /* 包包：大人＝後背包（9）／斜背包（10）／手提袋（11）／手機（14）由每個人的雜湊決定；小學生＝書包（19）；學生＝深藍側背書包；高齡者沒有 */
 if(adultish&&q>0){mark(5,()=>{AD(T(new THREE.BoxGeometry(.27,.34,.12,1,1,1),0,1.15,-.188),9,null,1);
  for(const s of[-1,1])B.add(pplTube([[s*.1,1.32,-.13],[s*.115,1.42,-.02],[s*.12,1.33,.115*tw],[s*.105,1.08,.12*tw]],[[.02,.006],[.02,.006],[.02,.006],[.02,.006]],4,()=>pplM(.8)),null,9);
  if(!coat){B.add(pplTube([[-.15,1.44,-.03],[-.06,1.32,.135*tw],[.1,1.12,.15*tw],[.2,.99,.07]],[[.014,.004],[.014,.004],[.014,.004],[.014,.004]],4,()=>pplM(.8)),null,10);
   AD(T(new THREE.BoxGeometry(.07,.2,.25,1,1,1),.235*tw,.93,.01),10,null,1);}});
  if(q>=2)mark(2.45,()=>{B.add(pplTube([[.212,.86,.03],[.215,.76,.03]],[[.008,.008],[.008,.008]],4,()=>pplM(.7)),null,11,FORE(1));AD(T(new THREE.BoxGeometry(.08,.3,.3,1,1,1),.215,.6,.02),11,FORE(1),1);});
  mark(4,()=>AD(T(new THREE.BoxGeometry(.016,.14,.072),-.205,.8,.055),14,FORE(-1),'#16171a'));}
 if(kid&&q>0)mark(5,()=>{AD(T(new THREE.BoxGeometry(.25,.3,.15,1,1,1),0,1.15,-.205),19,null,1);if(q>=2){AD(T(new THREE.CylinderGeometry(.075,.075,.25,10,1,false,0,Math.PI),0,1.3,-.205,0,0,Math.PI/2),19,null,1);
   AD(T(new THREE.BoxGeometry(.252,.2,.012),0,1.22,-.284),19,null,.8);AD(T(new THREE.BoxGeometry(.04,.03,.016),0,1.13,-.29),0,null,'#d9c070');}
  for(const s of[-1,1])B.add(pplTube([[s*.1,1.32,-.13],[s*.115,1.42,-.02],[s*.11,1.33,.12],[s*.1,1.05,.11]],[[.022,.006],[.022,.006],[.022,.006],[.022,.006]],4,()=>pplM(.6)),null,19);});
 if(stu&&q>0)mark(5,()=>{B.add(pplTube([[.15,1.44,-.03],[.06,1.32,.135],[-.1,1.12,.15],[-.2,.99,.07]],[[.016,.004],[.016,.004],[.016,.004],[.016,.004]],4,()=>pplM(1)),'#1c2232',0);
  AD(T(new THREE.BoxGeometry(.09,.26,.36,1,1,1),-.245,.94,.0),0,null,'#202838');});
 if(coat&&!eld&&q>0)mark(5,()=>{AD(T(new THREE.BoxGeometry(.075,.26,.34),-.235,.98,.02),10,null,1);B.add(pplTube([[-.15,1.43,-.04],[-.19,1.3,.0],[-.235,1.12,.02]],[[.012,.004],[.012,.004],[.012,.004]],4,()=>pplM(.8)),null,10);});
 /* 傘：骨架＋傘面（slot 20）＋握把 */
 if(umb){AD(T(new THREE.CylinderGeometry(.009,.009,.96,q>0?6:4),.168,1.72,.27),0,null,'#8a8e92');
  const can=T(new THREE.ConeGeometry(.56,.24,q>=2?16:q>=1?10:7,1,true),.12,2.18,.18,-.12,0,-.1);if(q>0){const p=can.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i)-.18,p.getX(i)-.12),k=1-.035*Math.abs(Math.cos(a*4));if(p.getY(i)<2.1){p.setX(i,.12+(p.getX(i)-.12)*k);p.setZ(i,.18+(p.getZ(i)-.18)*k);}}can.computeVertexNormals();}
  AD(can,20,null,1);
  if(q>=2)for(let k=0;k<8;k++){const a=k/8*Math.PI*2;B.add(pplTube([[.12+Math.cos(a)*.02,2.3,.18+Math.sin(a)*.02],[.12+Math.cos(a)*.54,2.06,.18+Math.sin(a)*.54]],[[.005,.005],[.004,.004]],3,()=>pplM(1)),'#9aa2a8',0);}
  if(q>0)B.add(pplTube([[.168,1.25,.27],[.168,1.19,.27],[.168,1.15,.3],[.168,1.17,.33]],[[.013,.013],[.013,.013],[.013,.013],[.012,.012]],5,()=>pplM(1)),'#4a3226',0);}
 const G=B.build();
 // 每頂點 aPP≥1（新模型；1＝身體衣服、2～5＝隨身物品，shader 才會套用膚色／遮蔽陰影／待機動作）、aP14＝1（[1.4-PED] 造型選擇）
 const n=G.attributes.position.count,PPa=new Float32Array(n).fill(eld?1.2:1);for(const[id,a,b]of MK)PPa.fill(id,a,b);G.setAttribute('aPP',new THREE.Float32BufferAttribute(PPa,1));G.setAttribute('aP14',new THREE.Float32BufferAttribute(new Float32Array(n).fill(1),1));
 if(eld)pplHunch(G,.2);   // aPP 1.2＝駝背 0.2 rad：坐在地上時上半身多往後仰這麼多，手才撐得到地
 G.computeBoundingSphere();G.userData.shared=true;G.userData.ppl=1;return G;}
// 高齡者：腰以上往前彎（繞 y .95），關節 pivot 一起轉（同 n4 的做法）
function pplHunch(G,t){const P=G.attributes.position,N=G.attributes.normal,Lm=G.attributes.aLimb,K=G.attributes.aKind,cy=.95;
 const rot=(y,z,w)=>{const a=t*w,c=Math.cos(a),s=Math.sin(a),dy=y-cy;return[cy+dy*c-z*s,dy*s+z*c];};
 for(let i=0;i<P.count;i++){const y=P.getY(i),k=K.getX(i);if(k===1&&Lm.getX(i)<1)continue;if(k===4)continue;
  const w=k===1||k===5?1:Math.min(1,Math.max(0,(y-.9)/.12));if(w<=0)continue;const[ny,nz]=rot(y,P.getZ(i),w);P.setY(i,ny);P.setZ(i,nz);
  {const a=t*w,c=Math.cos(a),s=Math.sin(a),yy=N.getY(i),zz=N.getZ(i);N.setY(i,yy*c-zz*s);N.setZ(i,yy*s+zz*c);}
  if(k===1||k===5){const[py,pz]=rot(Lm.getX(i),Lm.getY(i),1);Lm.setX(i,py);Lm.setY(i,pz);}else if(k===2){Lm.setY(i,rot(1.5,0,1)[1]);}}
 P.needsUpdate=N.needsUpdate=Lm.needsUpdate=true;}

/* ---------- 3. 著色器：每人的膚色／衣服遮蔽陰影／襯衫鞋子領帶等調色盤、穿裙的腿、站著的待機動作（接在 v23CharMat 的 onBeforeCompile 後面） ---------- */
const PPL_PAL=p14Pal('ppSkin',['#f1d4bf','#edcdb3','#e9c6aa','#e5bfa1','#e1b898','#dcb08e','#d6a885','#cf9e7a','#c79372'])+p14Pal('ppShirt',['#f2f2ee','#dfe7ef','#d9dadc','#efe9dc','#ead9d6','#f2f2ee','#cfd6dc'])+
 p14Pal('ppShoe',['#1b1b1d','#2a2420','#4a3628','#e8e6e0','#6b6e72','#1b1b1d','#d8d4cc','#2e3440'])+p14Pal('ppTie',['#22304e','#5a1e28','#2c3e34','#3a3d44','#6a5430','#7a2a3a'])+
 p14Pal('ppRando',['#a8231b','#1d1e21','#5a3826','#2a3550','#8a3a5a','#a8231b','#3a5a8a'])+p14Pal('ppUmb',['#cdd8de','#cdd8de','#1d1f24','#2a3550','#6a2a30','#cdd8de'])+
 p14Pal('ppHelm',['#f0f0ec','#f0f0ec','#f2d21e','#f0f0ec','#3a6ab0'])+p14Pal('ppScarf',['#a8322c','#3c4a6a','#c4ac80','#5c6a4c','#6b6e74','#e0dcd2','#7a5a4a']);
const PPL_VS_HEAD='attribute float aSlot,aKind;attribute vec4 aLimb;attribute float aPP;uniform float uPPt,uPPsea;\n'+PPL_PAL;
// [修 2026-12-22 主控看圖] 倒地的人換了鞋子、背包：每個人的樣子是用「縮放值」算雜湊挑的，雜湊對小數第 7 位都敏感；倒地時重組矩陣（或只是轉個方向），
//   縮放量出來差一點點 → 雜湊整個變掉，人就換樣子。改成縮放先對齊 1/2048 的格子再算（p14h 也一起換），矩陣寫入時縮放也先對齊格子（pplSnapIM），怎麼轉都是同一個人。
/* 坐在地上（被撞倒；人是清醒的）：側坐、膝蓋彎曲倒向 +x、−x 手撐在後面的地上、另一手放膝上、頭看向車子。用現有關節（髖、膝、踝、肩、肘、腕、頸）擺，
   臀部、鞋底、撐地的手貼地（y＝0）；裙襬、大衣下擺跟著大腿彎，低於地面的攤在地上。k＝0 站著 → 1 坐好（約 0.4 秒）。
   隨身物品（aPP）：手提的包立在旁邊地上、拐杖／手機躺在地上、貼身的包跟著上半身、撐傘的手照舊舉著傘。 */
const PPL_SIT={hip:.108,lean:-21,side:13,head:4,skirt:[-127,37,18],legR:[-122,34,14,69],legL:[-136,38,24,98.5],armS:[20,-13,-2,68],armF:[-46,2,-34,0]};
const PPL_VS_SIT=(()=>{const f=v=>{const t=(+v).toFixed(4);return t;},R=v=>f(v*Math.PI/180),S=PPL_SIT,v3=a=>'vec3('+a.slice(0,3).map(R).join(',')+')';return `
vec3 ppX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 ppY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
vec3 ppZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
vec3 ppLeg(vec3 p,vec3 a){return ppY(ppZ(ppX(p,a.x),-a.y),a.z);}
void ppSit(inout vec3 p,inout vec3 n,float k,float look){vec3 H=vec3(0.,.86,0.),q=p,m=n;float hu=aPP<1.5?aPP-1.:0.,ln=(${R(S.lean)}-hu)*k,sd=${R(S.side)}*k;
 if(aPP>1.5&&aPP<4.5){vec3 g=aPP<2.9?vec3(p.x+.245,p.y-(aPP-2.),p.z-.12):aPP<3.5?vec3(p.x-.5,.145-p.z-.1*p.y,p.y-.45):vec3(p.y-1.3,p.x+.225,p.z+.1);p=mix(p,g,k);p.y=max(p.y,.004);return;}
 if(aKind<.5){float w=aPP>1.5?0.:1.-smoothstep(.62,.93,p.y),a=mix(ln,${R(S.skirt[0])}*k,w),z=mix(sd,${R(-S.skirt[1])}*k,w),y=${R(S.skirt[2])}*k*w;p=ppY(ppZ(ppX(p-H,a),z),y)+H;n=ppY(ppZ(ppX(n,a),z),y);}
 else if(aKind>1.5&&aKind<2.5){vec3 N=vec3(0.,1.46,aLimb.y);p=ppX(ppY(p-N,look*k),${R(S.head)}*k-hu*k)+ppZ(ppX(N-H,ln),sd)+H;n=ppX(ppY(n,look*k),${R(S.head)}*k-hu*k);}
 else if(aLimb.x<1.2){float sg=aLimb.z>0.?1.:-1.;vec4 L=(sg>0.?vec4(${v3(S.legR)},${R(S.legR[3])}):vec4(${v3(S.legL)},${R(S.legL[3])}))*k;vec3 h=vec3(.092*sg,.86,0.);
  if(aKind>3.5){vec3 kn=vec3(.092*sg,.473,0.),an=vec3(.092*sg,.085,0.);q=ppLeg(ppX(p-kn,L.w)+kn-h,L.xyz)+h;m=ppLeg(ppX(n,L.w),L.xyz);vec3 aw=ppLeg(ppX(an-kn,L.w)+kn-h,L.xyz)+h;float w=1.-smoothstep(.07,.105,p.y);
   p=mix(q,ppY(p-an,L.z)+aw,w);n=mix(m,ppY(n,L.z),w);}   // 鞋子平放在地上
  else{p=ppLeg(p-h,L.xyz)+h;n=ppLeg(n,L.xyz);}}
 else{float sx=aLimb.z<0.?1.:-1.;vec4 A=(sx>0.?vec4(${S.armF.map(R).join(',')}):vec4(${S.armS.map(R).join(',')}))*k;vec3 S=vec3(.193*sx,aLimb.x,aLimb.y);p=ppX(p-S,-hu*k)+S;n=ppX(n,-hu*k);   // 高齡者的手臂先轉回垂直
  if(aKind>3.5){vec3 wr=vec3(.214*sx,aLimb.x-.5,aLimb.y+.006),el=vec3(.224*sx,aLimb.x*.79,aLimb.y);float w=A.w*(1.-smoothstep(.87,.9,p.y+1.38-aLimb.x));p=ppX(ppX(p-wr,w)+wr-el,A.z)+el;n=ppX(ppX(n,w),A.z);}
  p=ppZ(ppX(p-S,A.x),A.y)+ppZ(ppX(S-H,ln),sd)+H;n=ppZ(ppX(n,A.x),A.y);}
 p.y=max(p.y-${f(.86-S.hip)}*k,.004);}
`;})();
// 早段（緊接 begin_vertex，在 [1.4-PED] 造型與 v23 走路動作之前）：每人的雜湊（跟 p14h 同一公式）、圍巾一半的人才有
const PPL_VS_EARLY=`
	float ppHh=fract(sin(dot(floor(vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))*2048.+.5)/2048.,vec2(127.1,311.7)))*43758.5453);
	bool ppOn=aPP>.5&&hum;
	if(ppOn&&aSlot>21.5&&aSlot<22.5&&fract(ppHh*41.3+.17)>.55)transformed=vec3(0.,1.,0.);`;
// 後段（project_vertex 之前）：顏色、待機動作
const PPL_VS_LATE=`
	if(ppOn){
	 if(aSlot>14.5&&aSlot<15.5)vColor.xyz=ppSkin(fract(ppHh*19.7+.31))*color;
	 else if(aSlot>15.5&&aSlot<16.5)vColor.xyz=ppShirt(fract(ppHh*23.1+.53))*color;
	 else if(aSlot>16.5&&aSlot<17.5)vColor.xyz=ppShoe(fract(ppHh*31.7+.11))*color;
	 else if(aSlot>17.5&&aSlot<18.5)vColor.xyz=ppTie(fract(ppHh*37.3+.71))*color;
	 else if(aSlot>18.5&&aSlot<19.5)vColor.xyz=ppRando(fract(ppHh*43.9+.29))*color;
	 else if(aSlot>19.5&&aSlot<20.5)vColor.xyz=ppUmb(fract(ppHh*53.3+.61))*color;
	 else if(aSlot>20.5&&aSlot<21.5)vColor.xyz=ppHelm(fract(ppHh*59.1+.07))*color;
	 else if(aSlot>21.5&&aSlot<22.5)vColor.xyz=ppScarf(fract(ppHh*61.7+.43))*color;
	 else if(aSlot>1.5&&aSlot<2.5&&vSk>.5){vec3 sk=ppSkin(fract(ppHh*19.7+.31));vColor.xyz=(fract(ppHh*47.1+.23)<uPPsea?mix(sk,vec3(.025,.024,.03),.86):sk)*color;}
	 else if(aSlot>.5&&aSlot<3.5)vColor.xyz*=color;
	 else if((aSlot>5.5&&aSlot<6.5)||(aSlot>11.5&&aSlot<13.5))vColor.xyz*=color;
	 float ppD=fract(iA.w);   // 編號的小數：.25～.45＝被撞倒坐在地上（進度）
	 if(ppD>.2){vec3 p=p14T0,n=normal;if(aSlot>2.5&&aSlot<3.5&&vSk<.5)p=vec3(0.,1.,0.);
	  if(vSk>.5&&aSlot>1.5&&aSlot<2.5){if(aKind<.5)p.xz*=.7;else if(aKind<1.5){float w=smoothstep(.6,.8,p.y),x0=aLimb.z>0.?.092:-.092;p.x=mix(p.x,x0*.75+(p.x-x0)*.5,w);p.z*=1.-.5*w;}}   // 穿裙的人：骨盆、大腿根收進裙子裡（不從腰後面露出來）
	  ppSit(p,n,clamp((ppD-.25)*5.,0.,1.),iA.z);transformed=vec3(p.x,p.y*(p14k>0.?p14k:1.),p.z);p14T0=transformed;
	  mat3 m=mat3(instanceMatrix);n/=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));transformedNormal=normalMatrix*(m*n);}
	 else if(iA.y<.001){float pt=uPPt+iA.x*5.3,br=.5+.5*sin(pt*1.55),sw=sin(pt*.37)*.6+sin(pt*.23+1.7)*.4,yy=transformed.y;
	  bool arm=((aKind>.5&&aKind<1.5)||(aKind>4.5&&aKind<5.5))&&aLimb.x>1.2;
	  if(arm){float a=.03*sin(pt*.8+aLimb.z*2.)+.012*br;vec3 p=transformed-vec3(0.,aLimb.x,aLimb.y);float c=cos(a),s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+vec3(0.,aLimb.x,aLimb.y);}
	  if(aKind<.5||arm||(aKind>1.5&&aKind<2.5)){float w=smoothstep(1.,1.22,yy)*(1.-smoothstep(1.36,1.47,yy));transformed.xz*=1.+.02*br*w;transformed.y+=.006*br*smoothstep(1.22,1.44,yy);}
	  if(aKind>1.5&&aKind<2.5){float a=.035*sin(pt*.52+.8);vec3 p=transformed-vec3(0.,1.5,0.);float c=cos(a),s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+vec3(0.,1.5,0.);}
	  transformed.x+=.017*sw*smoothstep(.05,.95,yy);transformed.y-=.006*abs(sw)*smoothstep(.4,.9,yy);}}`;
function pplPatch(sh){sh.uniforms.uPPt=PPL.t;sh.uniforms.uPPsea=PPL.sea;
 sh.vertexShader=PPL_VS_HEAD+PPL_VS_SIT+sh.vertexShader.replace('attribute vec4 aLimb;','').replace('attribute float aSlot,aKind;','').replace('dot(vec2(p14L,p14Y),','dot(floor(vec2(p14L,p14Y)*2048.+.5)/2048.,').replace('#include <begin_vertex>','#include <begin_vertex>'+PPL_VS_EARLY).replace('#include <project_vertex>',PPL_VS_LATE+'\n\t#include <project_vertex>');}
{const _cm=v23CharMat;v23CharMat=function(){const had=!!V23.cmat,m=_cm.apply(this,arguments);if((had&&m.userData.ppl)||m.userData.ppl)return m;m.userData.ppl=1;const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){prev.call(this,sh,r);try{pplPatch(sh);}catch(e){pplLog(e,'patch');}};const k0=m.customProgramCacheKey;m.customProgramCacheKey=()=>(k0?k0():'')+'ppl';if(had)m.needsUpdate=true;return m;};}
// 每個角色 InstancedMesh 都要有 aPP（動物、舊模型＝0）
{const _im=v23IM;v23IM=function(geo,n){if(!geo.attributes.aPP)geo.setAttribute('aPP',new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count),1));return _im.apply(this,arguments);};}

/* ---------- 4. 接進 v23：每型（含季節、畫質）一組 近景／遠景 InstancedMesh ---------- */
// 每幀在 v23Chars 前算一次畫質與季節（PPL.tc＝這一組的快取表），v23Type 每個人只查表、不組字串
// 每個人的矩陣寫進去之前，寬、高的縮放先對齊 1/2048 的格子（差不到 0.03%，看不出來）→ shader 量回來一定落在同一格
function pplSnapIM(i,m){const e=m.elements;for(let c=0;c<8;c+=4){const l=Math.hypot(e[c],e[c+1],e[c+2]);if(l>1e-6){const k=Math.round(l*2048)/2048/l;e[c]*=k;e[c+1]*=k;e[c+2]*=k;}}m.toArray(this.instanceMatrix.array,i*16);}
function pplTC(){let q=1,sea='W';try{q=hqLevel()>=1?2:1;sea=n4Season();}catch(e){}const ck=q+sea;if(PPL.ck!==ck){PPL.ck=ck;PPL.q=q;PPL.sk=sea;PPL.tc=(PPL.tcs||(PPL.tcs={}))[ck]||(PPL.tcs[ck]={});}}
{const _t=v23Type;v23Type=function(k){if(!PPL.on||!PPL_TYPES.has(k))return _t(k);if(!PPL.tc)pplTC();let T=PPL.tc[k];if(T)return T;const q=PPL.q,sea=PPL.sk;
 const key=k+'@pp'+q+sea;T=V23C.types[key];if(T)return PPL.tc[k]=T;const N=48;
 const near=v23NR(()=>v23IM(pplGeo(k,sea,q),N)),far=v23NR(()=>v23IM(pplGeo(k,sea,0),N));near.userData.ppl=1;far.userData.ppl=1;near.setMatrixAt=far.setMatrixAt=pplSnapIM;scene.add(near,far);T=V23C.types[key]=PPL.tc[k]={near,far,N};
 V23C.types[k]=T;   // 原本的鍵也指過來（指到最新建的那組）：[PERF2] 原本的閒置預建看 V23C.types[k] 有沒有，才不會一直重建同一型
 return T;};}
PPL.on=true;
// [修 2026-12-22 交叉審查] 換季節或畫質後，原本的鍵還指著第一次建的那組 → 閒置預建以為建好了，人形改成開車時才邊開邊建。
//   預建先看「目前季節＋畫質」那組（k@pp＋畫質＋季節）：還沒建的這裡先建；都建好了才交給原本的預建（動物等）。
{const _pre=perf2V23Pre;perf2V23Pre=function(){
 if(PPL.on&&state!=='run'&&typeof V23C!=='undefined')try{pplTC();const k=PERF2_V23.find(t=>PPL_TYPES.has(t)&&!V23C.types[t+'@pp'+PPL.q+PPL.sk]);
  if(k){const t0=performance.now();v23Type(k);PERF2.v23ms=(PERF2.v23ms||0)+performance.now()-t0;gameIdle(perf2V23Pre);return;}}catch(e){pplLog(e,'prebuild');return;}
 return _pre.apply(this,arguments);};}
try{if(typeof PERF2_V23!=='undefined')for(const k of['elder','office','student'])if(!PERF2_V23.includes(k))PERF2_V23.splice(5,0,k);}catch(e){}
// 高齡者：每一級畫質都用自己的模型（n4 只在高畫質才用）
{const _p=v23Proxies;v23Proxies=function(out){if(PPL.on)V23_TMAP.elder='elder';return _p.apply(this,arguments);};}
// 角色分配：'auto'（教學關／市區行人）照每個人的編號決定型別；一般大人有一部分是上班族、學生（制服顏色固定）
function pplHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return((h>>>0)%100000)/100000;}
function pplHashK(k){let v=PPL.hk.get(k);if(v==null){v=pplHash(k);if(PPL.hk.size>2000)PPL.hk.clear();PPL.hk.set(k,v);}return v;}
const PPL_AUTO=['adult','adult','down','coat','office','student','kid','adult','office','elder'],PPL_V3=['ok1','gf1','gf2','ky1','ky2','fj3'];
// [修 2026-12-22 交叉審查] VIS3 行人（p*、教學關 ok1／gf1／gf2／ky1／ky2／fj3）：visLvPose 每幀把原物件往上抬（走路上下跳 0～5 cm、被撞倒 +20 cm）。
//   人形讀的是原物件的位置 → 浮空。這裡記下每個人被抬了多少（原物件 y － visNpcPose 的路面高度），v23 讀位置時扣回去：腳貼路面。
//   碰撞照舊（visNpcOBB 0.3 m 框，用 visNpcPose，不看這裡）。
function pplLift(npcs){if(!npcs||typeof VIS3==='undefined')return;const M=PPL.v3o||(PPL.v3o=new Map());
 for(const n of npcs){if(n.kind!=='ped'||n.hide)continue;const o=VIS3.objs[n.id];if(!o)continue;const k=o.userData.v23k||(o.userData.v23k='v3'+n.id);
  o.userData.pplLift=o.position.y-visNpcPose(n).y;M.set(k,o);}}
{const _vp=visLvPose;visLvPose=function(npcs){const r=_vp.apply(this,arguments);if(PPL.on)try{pplLift(npcs);}catch(e){pplLog(e,'lift');}return r;};}
// 被撞倒（a.down）：原本只是停住、站著浮在 20 cm 高 → 坐在地上（人是清醒的，不血腥；姿勢見 PPL_VS_SIT）。矩陣、顏色、編號都不動（同一個人），
//   只在 iA.w 的小數放進度、iA.z 放看向車子的角度。人坐下來比站著佔地方 → 往離開車子的方向挪到不碰到車（車子撞到人會馬上停下；碰撞照舊）。
function pplDownPrep(a){const K=PPL.dk||(PPL.dk=new Map());let d=K.get(a.key);if(!d||PPL.tick-d.n>1){d={k:0,n:0,dx:0,dz:0};K.set(a.key,d);if(K.size>32)K.delete(K.keys().next().value);
  const c=sim,[lf,lr,hw]=carCorners(),sp=Math.sin(c.psi),cp=Math.cos(c.psi),rx=a.x-c.x,rz=a.z-c.z,lz=rx*sp+rz*cp-(lf-lr)/2,lx=rx*cp-rz*sp,gz=Math.abs(lz)-(lf+lr)/2,gx=Math.abs(lx)-hw;   // 車子座標：前後、左右離車身多遠
  if(Math.max(gz,gx)<3){let nx,nz,g;if(gz>gx){const q=lz>0?1:-1;nx=sp*q;nz=cp*q;g=gz;}else{const q=lx>0?1:-1;nx=cp*q;nz=-sp*q;g=gx;}
   const ax=Math.cos(a.h),az=-Math.sin(a.h),fx=Math.sin(a.h),fz=Math.cos(a.h);let r=0;for(const[u,v]of[[-.62,-.45],[.62,-.45],[.45,.85],[-.3,.85]])r=Math.max(r,-(u*(ax*nx+az*nz)+v*(fx*nx+fz*nz)));   // 坐姿佔地往車子那邊伸多遠
   const m=Math.max(0,Math.min(1.2,r+.1-g));d.dx=nx*m;d.dz=nz*m;}}
 d.k=Math.min(1,d.k+Math.max(0,V23.dt||0)/.4);d.n=PPL.tick;const e=d.k*d.k*(3-2*d.k);a.ppK=e;a.x+=d.dx*e;a.z+=d.dz*e;}
function pplDownPose(){const D=PPL.downs;if(!D||!D.length)return;const seen=PPL.seen||(PPL.seen=new Set());seen.clear();let n=0;
 for(const k in V23C.types){const T=V23C.types[k];for(let j=0;j<2;j++){const im=j?T.far:T.near;if(!im||!im.count||!im.userData.ppl||seen.has(im))continue;seen.add(im);const e=im.instanceMatrix.array,A=im.geometry.attributes.iA;
  for(let i=0;i<im.count;i++){const b=i*16;for(const a of D){if(a.ppDone||Math.abs(e[b+12]-a.x)>1e-3||Math.abs(e[b+14]-a.z)>1e-3)continue;
   let y=Math.atan2(sim.x-a.x,sim.z-a.z)-a.h;y=Math.atan2(Math.sin(y),Math.cos(y));A.setZ(i,Math.max(-.9,Math.min(.9,y)));A.setW(i,Math.floor(A.getW(i)+.01)+.25+.2*a.ppK);A.needsUpdate=true;a.ppDone=1;n++;break;}}}}
 PPL.stat.down=n;}
function pplGather(out){PPL.downs=PPL.downs||[];PPL.downs.length=0;PPL.tick=(PPL.tick||0)+1;
 // 以前漏掉的教學關行人（還在畫 visPedGeo 方塊人）：一樣只讀位置、原物件縮成 0
 if(typeof VIS3!=='undefined'&&typeof VIS3_GEO!=='undefined')for(const id of PPL_V3){const o=VIS3.objs[id];if(o&&o.isMesh&&VIS3_GEO[id]&&o.geometry===VIS3_GEO[id])v23GTake(out,o,o.userData.v23k||(o.userData.v23k='v3'+id));}
 const rain=(V23.rainK||0)>.25;
 const V3=PPL.v3o;
 for(const a of out){a.skirt=undefined;a.ppDone=0;if(!a.key)continue;const h=pplHashK(a.key);
  if(V3&&a.key.charCodeAt(0)===118&&a.key.charCodeAt(1)===51){const o=V3.get(a.key);if(o&&o.parent&&o.userData.pplLift!=null){a.y-=o.userData.pplLift;if(a.down){pplDownPrep(a);PPL.downs.push(a);}}}   // 'v3…'：腳貼路面；倒地的記下來
  if(a.type==='auto'){a.type=rain?'umbrella':PPL_AUTO[(h*PPL_AUTO.length)|0];if(a.type!=='adult'&&a.type!=='down'&&a.type!=='coat'){a.c1=undefined;a.c2=undefined;}}
  else if(a.type==='adult'&&(a.c1==null||a.key.charCodeAt(0)===115&&a.key.charCodeAt(1)===116)){const r=(h*7.31)%1;if(r<.14)a.type='office';else if(r<.24)a.type='student';}
  if(a.type==='office'){const c=PPL_OFFICE[((h*13.7)%1*PPL_OFFICE.length)|0];a.c1=c[0];a.c2=c[1];}
  else if(a.type==='student'){const c=PPL_STUDENT[((h*17.3)%1*PPL_STUDENT.length)|0];a.c1=c[0];a.c2=c[1];}
  else if(a.type==='worker'){if(a.c1==null){const c=PPL_WORKER[((h*19.1)%1*PPL_WORKER.length)|0];a.c1=c[0];a.c2=c[1];}a.skirt=false;}}}
{const _g=v23Gather;v23Gather=function(){const out=_g.apply(this,arguments);if(PPL.on)try{pplGather(out);}catch(e){pplLog(e,'gather');}return out;};}
// 每幀：待機動作的時間、穿褲襪的比例（冬 85%、春秋 45%、夏 8%）
{const _c=v23Chars;v23Chars=function(){try{PPL.t.value=V23.t%600;pplTC();const s=PPL.sk;PPL.sea.value=s==='W'?.85:s==='S'?.08:.45;}catch(e){}const r=_c.apply(this,arguments);
 if(PPL.on&&PPL.downs&&PPL.downs.length)try{pplDownPose();}catch(e){pplLog(e,'down');}return r;};}

/* ---------- 5. 腳踏車騎士（[1.4-MOVE]）：同一套頭形、髮際線、臉、手、鞋；零件編號、配色槽、變體遮罩照舊 ---------- */
// [修 2026-12-22 交叉審查] 新騎士建到一半出錯：已經加進 b 的那部分先清掉（陣列長度、旗標、目前的零件編號還原），再走原本的騎士，不會疊兩個半套
function pplSnap(b){const s=[];for(const o of[b,b.b])if(o)for(const k of Object.keys(o)){if(k==='cur')continue;const v=o[k];if(Array.isArray(v))s.push([o,k,v.length,0]);else if(typeof v==='boolean')s.push([o,k,v,1]);}s.cur=b.cur;return s;}
function pplUndo(b,s){for(const[o,k,v,f]of s){if(f)o[k]=v;else o[k].length=v;}b.cur=s.cur;}
{const _r=mvRiderGeo;mvRiderGeo=function(b,q){if(!PPL.on)return _r.apply(this,arguments);const s=pplSnap(b);try{pplRider(b,q);}catch(e){pplLog(e,'rider');PPL.stat.riderUndo=(PPL.stat.riderUndo||0)+1;pplUndo(b,s);_r.apply(this,arguments);}};}
function pplRider(b,q){const K=MVL('#ffffff'),seg=q?8:5,D=MVL('#141210');
 // 零件編號：上半身、包 8，手臂 9（+x）／10（−x），頸＋頭 11——騎車時跟 0 一樣不動，被撞倒坐在地上時才分開擺（見 PPL_BK_VS）；腿照舊 4～7
 let pt=8;const T=(pts,rad,slot,mask,sg,col)=>{b.set(pt,slot,mask||0,0);b.tube(pts,rad,sg||seg,col||K);};
 // 軀幹（坐姿前傾）＋骨盆＋衣領
 T([[0,.92,-.27],[0,.94,-.265],[0,1.04,-.235],[0,1.18,-.2],[0,1.32,-.155],[0,1.43,-.118],[0,1.48,-.105],[0,1.49,-.1]],[[0,0],[.13,.1],[.158,.115],[.152,.108],[.172,.118],[.17,.11],[.08,.068],[0,0]],2,0,q?10:6);
 T([[0,.88,-.28],[0,.93,-.27],[0,1.0,-.25]],[[.1,.08],[.165,.115],[.165,.115]],3,0,q?10:6);
 if(q){b.set(8,2,0,0);b.geo(CM.T(new THREE.TorusGeometry(.074,.022,4,10),0,1.47,-.1,Math.PI/2-.35,0,0,1,.92,1),K);}
 b.set(8,7,2,0);mvBX(b,.27,.32,.12,0,1.24,-.31,K,.12,0,0);
 // 肩、手臂（肩→肘→手，握把）、手掌＋拇指
 for(const s of[1,-1]){pt=s>0?9:10;b.set(8,2,0,0);b.geo(CM.T(new THREE.SphereGeometry(.064,q?6:4,q?4:3),s*.17,1.41,-.12),K);
  T([[s*.17,1.42,-.12],[s*.2,1.26,.02]],[[.055,.055],[.048,.048]],2,0,q?8:5);T([[s*.2,1.26,.02],[s*.235,1.13,.16],[s*.262,1.06,.28]],[[.046,.046],[.04,.04],[.034,.034]],2,0,q?8:5);
  b.set(pt,6,0,0);b.geo(CM.T(new THREE.SphereGeometry(.04,q?6:4,q?4:3),s*.272,1.045,.325,0,0,0,.75,.8,1.2),K);if(q)b.geo(CM.T(new THREE.SphereGeometry(.016,5,4),s*.255,1.06,.34),K);}
 pt=11;
 // 頸、頭（下顎收窄）、臉（眼、眉、鼻、耳）
 T([[0,1.47,-.09],[0,1.56,-.055]],[[.046,.046],[.043,.043]],6,0,q?8:5);
 const R=.102,sc=[.86,1.12,1],hy=1.655,cz=-.02,hd=q?[12,9]:[7,5];
 {const g=new THREE.SphereGeometry(1,hd[0],hd[1]),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=pplHeadDef([p.getX(i),p.getY(i),p.getZ(i)]);p.setXYZ(i,u[0]*R*sc[0],hy+u[1]*R*sc[1],cz+u[2]*R*sc[2]);}g.computeVertexNormals();b.set(11,6,0,0);b.geo(g,K);}
 const surfZ=(x,y)=>{const a=x/(R*sc[0]),bb=(y-hy)/(R*sc[1]);const u=Math.sqrt(Math.max(0,1-a*a-bb*bb));return cz+pplHeadDef([a,bb,u])[2]*R*sc[2];};
 if(q){b.set(11,0,0,0);for(const s of[1,-1]){const ex=s*.034,ey=hy+.012;b.geo(CM.T(new THREE.SphereGeometry(.0115,5,3),ex,ey,surfZ(ex,ey)-.003,0,0,0,1.3,.78,.55),D);}
  b.set(11,4,0,0);for(const s of[1,-1]){const bx=s*.036,by=hy+.04;b.geo(CM.T(new THREE.BoxGeometry(.034,.0075,.01),bx,by,surfZ(bx,by)-.001,0,0,-s*.14),K);}
  b.set(11,6,0,0);b.geo(CM.T(new THREE.ConeGeometry(.016,.042,5),0,hy-.012,surfZ(0,hy-.012)+.006,Math.PI/2.15,0,0),K);for(const s of[1,-1])b.geo(CM.T(new THREE.SphereGeometry(.022,5,3),s*R*sc[0]*.97,hy-.006,cz-.004,0,0,0,.42,1,.8),K);
  b.set(11,0,0,0);b.geo(CM.T(new THREE.BoxGeometry(.03,.0065,.007),0,hy-.052,surfZ(0,hy-.052)-.001),MVL('#9a5a4c'));}
 // 頭髮（媽媽、觀光：有髮際線的短髮；媽媽多一個包頭）、學生安全帽（＋扣帶）
 {const cap=q?[12,4]:[6,2];const hg=pplHairCap([0,hy,cz],R,sc,PPL_LINE.short,cap[0],cap[1],.06,!!q);hg.deleteAttribute('color');b.set(11,4,5,0);b.geo(hg,K);}
 b.set(11,4,1,0);b.geo(CM.T(new THREE.SphereGeometry(.055,q?8:4,q?6:3),0,1.715,-.135),K);
 b.set(11,5,2,0);b.geo(CM.T(new THREE.SphereGeometry(.124,q?10:6,q?5:3,0,Math.PI*2,0,Math.PI*.5),0,1.675,-.025,-.2,0,0,1,1.02,1.12),K);
 if(q){b.geo(CM.T(new THREE.BoxGeometry(.16,.015,.06),0,1.68,.1,-.25,0,0),K);b.set(11,0,2,0);b.geo(CM.cyl([.09,1.64,.02],[.07,1.55,.05],.008,.008,4),MVL('#1d1e21'));b.geo(CM.cyl([-.09,1.64,.02],[-.07,1.55,.05],.008,.008,4),MVL('#1d1e21'));}
 // 腿：大腿（原點在髖，往下）、小腿（原點在膝，往下）＋鞋（鞋底＋鞋面）
 for(const s of[1,-1]){const th=s>0?4:6,sh=s>0?5:7;
  b.set(th,3,0,0);b.tube(q?[[s*.1,0,0],[s*.1,-.2,.003],[s*.1,-.43,0]]:[[s*.1,0,0],[s*.1,-.43,0]],q?[[.078,.082],[.072,.075],[.06,.062]]:[[.075,.08],[.06,.062]],q?8:5,K);
  b.set(sh,3,0,0);b.tube(q?[[s*.1,0,0],[s*.1,-.06,.006],[s*.1,-.2,-.004],[s*.1,-.43,0]]:[[s*.1,0,0],[s*.1,-.43,0]],q?[[.058,.06],[.058,.061],[.054,.058],[.042,.044]]:[[.056,.058],[.043,.045]],q?8:5,K);
  b.set(sh,0,0,0);if(q){b.tube([[s*.1,-.47,-.07],[s*.1,-.445,-.03],[s*.1,-.44,.06],[s*.1,-.455,.14],[s*.1,-.47,.16]],[[0,0],[.048,.044],[.049,.04],[.04,.028],[0,0]],8,MVL('#26282c'));b.tube([[s*.1,-.488,-.075],[s*.1,-.486,.16]],[[.05,.012],[.042,.01]],6,MVL('#d8d4cc'));}
  else mvBX(b,.085,.075,.23,s*.1,-.46,.05,MVL('#26282c'));}
 b.set(0,0,0,0);}

/* 騎士被撞倒：同一套坐姿（用騎士自己的模型、配色 → 同一個人），車子側倒在旁邊。
   iBk2.y＝倒下的進度（正＝車子倒向 +x、負＝倒向 −x；0＝騎車中），iBk2.zw＝騎士坐的位置（車子座標 x、z；坐在車子前後時側身，面向車子倒的那一邊）。 */
const PPL_VS_BK=(()=>{const f=v=>(+v).toFixed(4),R=v=>f(v*Math.PI/180);return `
vec3 ppX(vec3 p,float a){return vec3(p.x,mvR(p.yz,a));}
vec3 ppY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
vec3 ppZ(vec3 p,float a){return vec3(mvR(p.xy,a),p.z);}
vec3 ppLeg(vec3 p,vec3 a){return ppY(ppZ(ppX(p,a.x),-a.y),a.z);}
void ppFall(inout vec3 p,inout vec3 n){float pt=aMv.x,k=abs(iBk2.y),sd=iBk2.y>0.?1.:-1.;
 if(pt<3.5){p=ppZ(p,${R(-76)}*sd*k);n=ppZ(n,${R(-76)}*sd*k);p.y=max(p.y+.02*k,.006);return;}   // 車子（含輪子、踏板）側倒
 vec3 HP=vec3(0.,.98,-.2),o;float ln=${R(-36)}*k,si=${R(12)}*k;
 if(pt<7.5){float sg=pt<5.5?1.:-1.;bool th=pt<4.5||(pt>5.5&&pt<6.5);vec4 L=(sg>0.?vec4(${[-122,34,14,80.5].map(R).join(',')}):vec4(${[-136,38,24,119].map(R).join(',')}))*k;vec3 x0=vec3(.1*sg,0.,0.),x1=vec3(.09*sg,0.,0.),kn=vec3(0.,-.43,0.),an=vec3(.1*sg,-.405,0.);
  if(th){p=ppLeg(p-x0,L.xyz)+x1;n=ppLeg(n,L.xyz);}
  else{vec3 a=ppLeg(ppX(an,L.w)+kn-x0,L.xyz)+x1,q=ppLeg(ppX(p,L.w)+kn-x0,L.xyz)+x1;float w=1.-smoothstep(-.42,-.385,p.y);p=mix(q,ppY(p-an,L.z)+a,w);n=mix(ppLeg(ppX(n,L.w),L.xyz),ppY(n,L.z),w);}}
 else if(pt<8.5){p=ppZ(ppX(p-HP,ln),si);n=ppZ(ppX(n,ln),si);}
 else if(pt<10.5){float sx=pt<9.5?1.:-1.;vec2 A=(sx>0.?vec2(${R(-24)},${R(2)}):vec2(${R(68)},${R(-20)}))*k;vec3 S=vec3(.17*sx,1.42,-.12);p=ppZ(ppX(p-S,A.x),A.y)+ppZ(ppX(S-HP,ln),si);n=ppZ(ppX(n,A.x),A.y);}
 else{vec3 N=vec3(0.,1.49,-.09);p=ppX(p-N,${R(3)}*k)+ppZ(ppX(N-HP,ln),si);n=ppX(n,${R(3)}*k);}
 p.y=max(p.y+mix(.98,.153,k),.004);float r=abs(iBk2.w)>.5?1.5707963*sd:0.;p=ppY(p,r);n=ppY(n,r);p.xz+=iBk2.zw*k;}
`;})();
{const _p=mvBkPatch;mvBkPatch=function(sh){const r=_p.apply(this,arguments);try{const v=sh.vertexShader;const w=v.replace('bool mvBkPose(',PPL_VS_BK+'bool mvBkPose(').replace(' if(pt>.5&&pt<2.5){vec2 c=',' if(abs(iBk2.y)>.001){ppFall(p,n);return true;}\n if(pt>.5&&pt<2.5){vec2 c=');if(w.includes('{ppFall(p,n)'))sh.vertexShader=w;}catch(e){pplLog(e,'bk shader');}return r;};}
// 撞到騎車的人（事故成立那一刻）→ 記下是哪一台、車子倒向哪邊、人坐在哪裡（離開車子的方向，不跟車子重疊）
function pplRiderHit(reason){if(!PPL.on||!/腳踏車|自行車/.test(reason||'')||typeof MV==='undefined'||!MV.bk||!MV.bk.drawn)return;const c=sim;let best=null,bd=16;
 for(const e of MV.bk.drawn){if(!mvInScene(e.o))continue;const d=(e.x-c.hitX)**2+(e.z-c.hitZ)**2;if(d<bd){bd=d;best=e;}}if(!best)return;
 const h=best.h,sp=Math.sin(h),cp=Math.cos(h),rx=c.x-best.x,rz=c.z-best.z,lx=rx*cp-rz*sp,lz=rx*sp+rz*cp;   // 車子在腳踏車座標的位置
 const a=c.psi-h,[lf,lr,hw]=carCorners(),L=(lf+lr)/2,ex=Math.abs(Math.sin(a))*L+Math.abs(Math.cos(a))*hw,ez=Math.abs(Math.cos(a))*L+Math.abs(Math.sin(a))*hw;
 const gx=Math.abs(lx)-ex-.32,gz=Math.abs(lz)-ez-.9,side=lx>0?-1:1;PPL.fall={o:best.o,st:pplSt(),x:best.x,y:best.y,z:best.z,ry:best.o.rotation.y,k:0,side,off:gz>gx?[0,lz>0?-1.45:1.45]:[side*1.55,.05],n:0};}
function pplSt(){return L&&L._st;}
{const _p=pendFail;pendFail=function(reason){const pre=L&&L._st&&L._st.pend,r=_p.apply(this,arguments);try{if(!pre&&L&&L._st&&L._st.pend)pplRiderHit(reason);}catch(e){pplLog(e,'riderhit');}return r;};}
{const _f=mvBkFrame;mvBkFrame=function(dt){const F=PPL.fall,on=PPL.on&&F&&F.st===pplSt()&&F.st&&F.st.pend&&F.o.parent;
  if(F&&!on)PPL.fall=null;if(on)try{F.o.position.set(F.x,F.y,F.z);F.o.rotation.set(0,F.ry,0);}catch(e){}   // 倒下後停在原地
  const r=_f.apply(this,arguments);
  if(on)try{F.k=Math.min(1,F.k+Math.max(0,dt||0)/.4);const S=MV.bk,A=mvBikeInst().iBk2,e=(S.drawn||[]).find(q=>q.o===F.o),k=F.k*F.k*(3-2*F.k);if(e){A.setY(e.i,F.side*Math.max(.002,k));A.setZ(e.i,F.off[0]);A.setW(e.i,F.off[1]);A.needsUpdate=true;
    const sp=Math.sin(e.h),cp=Math.cos(e.h);F.px=e.x+cp*F.off[0]*k+sp*F.off[1]*k;F.pz=e.z-sp*F.off[0]*k+cp*F.off[1]*k;F.h=e.h+(Math.abs(F.off[1])>.5?F.side*Math.PI/2:0);}}catch(e){pplLog(e,'riderfall');}
  return r;};}
// 坐在地上的騎士腳下也有柔影
{const _b=mvBlobs;mvBlobs=function(){const r=_b.apply(this,arguments);const F=PPL.fall,B=P14.blob;if(F&&F.px!=null&&B&&F.k>.3)try{const n=mvBlobAdd(B,B.count,F.px,F.y,F.pz,F.h,.9,1.1,.4,false);if(n!==B.count){B.count=n;B.visible=true;B.instanceMatrix.needsUpdate=true;}}catch(e){pplLog(e,'fallblob');}return r;};}

/* ---------- 6. 測試掛勾 ---------- */
try{if(window.__dojo)window.__dojo.ppl={PPL,geo:(k,s,q)=>pplGeo(k,s||'M',q==null?2:q),tris:(k,s,q)=>pplGeo(k,s||'M',q==null?2:q).attributes.position.count/3,
 off:()=>{PPL.on=false;},on:()=>{PPL.on=true;},types:()=>Object.keys(V23C.types).filter(k=>k.includes('@pp')).map(k=>[k,V23C.types[k].near.count,V23C.types[k].far.count])};}catch(e){}
/* ===== [1.6.1-PPL] end ===== */
