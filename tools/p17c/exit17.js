/* ===== [1.7-EXIT] 新玩法 6「錯過交流道」（免費）：高速公路上要在「みなと IC」下；錯過了不能倒車、不能停路肩、不能從導流帶硬切，開到下一個出口「さくら IC」，
   拔 ETC 卡走「一般」車道，用日文跟收費員說明，照指示回頭（淡出轉場），回到みなと IC 出去。錯過本身不扣分；講評只看違規與危險動作。
   使用者 2026-12-22 核准設計（設計_錯過交流道.md）；交流道名稱虛構。收費站說法依 NEXCO 中日本／西日本官方頁面「目的のICを通り過ぎた場合」：
   錯過不能在高速公路上迴轉或倒車，開到下一個 IC；ETC 車先把卡從車機拔出，走「一般」（或「ETC／一般」；ETC 専用的出口走「ETC／サポート」）車道，精算前告訴收費員；
   照工作人員指示回到目的 IC，費用算最初入口到目的 IC；依 IC 構造可能無法處理。遊戲裡寫「通常可以這樣處理，實際以現場工作人員指示為準」。
   違規（照設計摘要的出處）：本線倒車（道路交通法 75 條之 5；普通車反則金 9,000 円、2 點＝「本線車道横断等禁止違反」：警視庁「反則行為の種別及び反則金一覧表」「交通違反の点数一覧表」）、逆走（迴轉）＝立即結束；
   高速公路路肩停車（故障等緊急情況除外）、本線停車＝違規；最後一刻從導流帶（斑馬紋）硬切、切入太近害後車煞車＝危險（不是違規，扣安全分）。
   兩種模式：一般（照常練）、故意錯過（左車道貨車一路並行，專練錯過之後怎麼辦）。
   路：主線是一般的高速公路（G19 高速公路同一套：中央分隔島、對向車道、車線境界線）；出口匝道用 [1.7-FORK] 的分支（真的開得進去，碰撞＝畫面）。
   收費站（料金所）在匝道上：三條車道（ETC 専用／ETC・一般／一般），島上有收費亭與工作人員；回程的淡出轉場代替實際迴轉（設計核准）。 */
const EX={lv:null,ui:{},objs:null,mode:'normal',err:0};
const EX_KEY='icmiss17',EX_KMH=v=>v/KMH;
function exLog(e,w){if(EX.err++<6){console.warn('[1.7-EXIT]',w,e);try{__elog(e,'exit17 '+w);}catch(_){}}}
try{EX.mode=localStorage.getItem('snowdojo.ex17mode')==='miss'?'miss':'normal';}catch(e){}
/* ---------- 交流道幾何（主線在這段是直線） ---------- */
const EX_D=30,EX_LS=220;
function exG(sA){const g={sA,sT:sA+60,sG:sA+200};g.sR=g.sG+EX_LS;g.del=s=>{const t=clamp((s-g.sG)/EX_LS,0,1);return EX_D*(1-Math.cos(Math.PI*t))/2;};
 g.sN=g.sG+EX_LS*Math.acos(1-2*3.2/EX_D)/Math.PI;   // 鼻端：分開 3.2 m
 g.sW0=g.sR+20;g.sW1=g.sW0+60;g.sI0=g.sW1;g.sI1=g.sI0+26;g.sC1=g.sI1+40;g.sE=g.sC1+90;g.dc=4.75+EX_D;
 // 收費站三條車道（d 大＝左）：L＝一般（有人）、M＝ETC・一般、R＝ETC 専用（核准圖：左邊一般、右邊 ETC）；島 A（L 右側）、B（M 右側）、C（R 右側＝牆）；收費亭在車道右側＝駕駛座那一側
 g.lane={L:g.dc+5.3,M:g.dc,R:g.dc-5.3};g.isl={A:[g.dc+1.65,g.dc+3.65],B:[g.dc-3.65,g.dc-1.65]};g.wOut=g.dc+7.75;g.wIn=g.dc-6.95;
 g.booth=s=>s;g.boothS=g.sI0+14;g.gateS=g.sI1-1.2;
 const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 g.laneIn=s=>3.0+g.del(s);g.laneOut=s=>s<g.sT?3.0+3.5*clamp((s-sA)/60,0,1):6.5+g.del(s);
 g.wallOut=s=>{let w=g.laneOut(s)+0.85;if(s>g.sW0)w+=(g.wOut-(g.dc+1.75+0.85))*(s<g.sI1?sm((s-g.sW0)/(g.sW1-g.sW0)):1-sm((s-g.sI1)/(g.sC1-g.sI1)));return w;};
 g.wallIn=s=>{if(s<g.sN)return 2.0;let w=g.laneIn(s)-0.6;if(s>g.sW0)w-=((g.dc-1.75-0.6)-g.wIn)*(s<g.sI1?sm((s-g.sW0)/(g.sW1-g.sW0)):1-sm((s-g.sI1)/(g.sC1-g.sI1)));return w;};
 return g;}
const EX_IC=[{k:'minato',jp:'みなと',ro:'Minato',sA:2200},{k:'sakura',jp:'さくら',ro:'Sakura',sA:4300}];
for(const ic of EX_IC)ic.g=exG(ic.sA);
const EX_NEXT_S=EX_IC[0].g.sN+110;
const EX_RET=EX_IC[0].sA-900;   // 回程放回的位置（みなと IC 前約 1 km）
/* ---------- 匝道分支規格（[1.7-FORK] kind 'sd'） ---------- */
function exFk(ic){const g=ic.g;return{id:ic.k,kind:'sd',s0:g.sA,s1:g.sE,step:4,breaks:[g.sN-0.002,g.sN],drawIn:2.9,dIn:g.wallIn,dOut:g.wallOut,cap:true,wall:'rail',
 holes:[[g.sI0,g.sI1,g.isl.A[0],g.isl.A[1]],[g.sI0,g.sI1,g.isl.B[0],g.isl.B[1]]],
 gore:{s0:g.sG,s1:g.sN,dA:()=>3.0,dB:g.laneIn,step:3.2,ang:0.62},
 marks(b,B){exMarks(ic,b,B);},rails(b){return exRails(ic);}};}
function exMarks(ic,b,B){const g=ic.g,y=B.y+0.006,P=(s0,s1,f,st)=>{const o=[];for(let s=s0;s<=s1+1e-6;s+=st||4){const p=posAt(Math.min(s,s1),f(Math.min(s,s1)));o.push([p.x,p.z]);}return o;};
 // 減速車道與主線之間：粗虛線（車線境界線，白 0.3 m）
 fkStrip(B.Mk,P(g.sA+8,g.sG,()=>3.0),0.15,-0.15,y,[6,6]);
 // 匝道外側線（白實線）、內側線（白實線，鼻端之後）
 fkStrip(B.Mk,P(g.sT,g.sW0,s=>g.laneOut(s)),0.08,-0.08,y);fkStrip(B.Mk,P(g.sN,g.sW0,g.laneIn),0.08,-0.08,y);
 // 收費站前：車道分隔（白實線）與路面字
 for(const d of[g.isl.A[0]-0.2,g.isl.A[1]+0.2,g.isl.B[0]-0.2,g.isl.B[1]+0.2])fkStrip(B.Mk,P(g.sW1-22,g.sI0,()=>d,2),0.075,-0.075,y);
 for(const k of['L','M','R']){const d=g.lane[k],s=g.sI0-0.4;const a=posAt(s,d-1.4),c=posAt(s,d+1.4),e=posAt(s+0.45,d+1.4),f=posAt(s+0.45,d-1.4);fkQuadF(B.Mk,[a.x,a.z],[c.x,c.z],[e.x,e.z],[f.x,f.z],y);}
 // 收費站後：回到 1 車道的外線
 fkStrip(B.Mk,P(g.sC1,g.sE-6,()=>g.dc+1.75),0.08,-0.08,y);fkStrip(B.Mk,P(g.sC1,g.sE-6,()=>g.dc-1.75),0.08,-0.08,y);}
function exRails(ic){const g=ic.g,P=(s0,s1,f)=>{const o=[];for(let s=s0;;s+=4){const q=Math.min(s,s1),p=posAt(q,f(q));o.push([p.x,p.z]);if(q>=s1)break;}return o;};
 return[P(g.sA+2,g.sW0,s=>g.wallOut(s)+0.03),P(g.sN+1.2,g.sW0,s=>g.wallIn(s)-0.03),P(g.sN+1.2,g.sW0+40,()=>BANK+0.03),
  P(g.sW0,g.sI0,s=>g.wallOut(s)+0.03),P(g.sW0,g.sI0,s=>g.wallIn(s)-0.03),P(g.sI1,g.sE,s=>g.wallOut(s)+0.03),P(g.sI1,g.sE,s=>g.wallIn(s)-0.03)];}   // 收費廣場變寬、變窄的兩側也有護欄（牆的位置＝看得到的護欄）
/* ---------- 主線左側牆的種類：鼻端之後（主線與匝道之間）＝護欄 ---------- */
function exMainKind(s,d){if(d<=0)return null;for(const ic of EX_IC){const g=ic.g;if(s>g.sN&&s<g.sW0+40)return 'rail';}return null;}
// 地形：匝道和主線之間（鼻端～收費站之後）壓平成草地
function exFlat(s,d){if(d<=3.9)return null;for(const ic of EX_IC){const g=ic.g;if(s<=g.sA-4||s>=g.sE+150)continue;const W=g.wallOut(clamp(s,g.sA,g.sE));if(s>g.sE+30)return d<W+26?-0.1+(s-g.sE-30)*0.05:null;
  if(d>40)return lerp(6,-0.1,clamp((W-14)/15,0,1));return d<W+26?-0.1:null;}return null;}
// 匝道外側的草坡（原本的地形只到 55 m；壓平之後會看到地形的邊緣）：接在 54 m 外，往外慢慢升成小山坡
function exApron(grp){let col=null,n=0;world.traverse(o=>{if(col&&n>40||!o.isMesh||o.material!==MAT.terrain||!o.geometry||!o.geometry.attributes.color)return;const A=o.geometry.attributes.position,C=o.geometry.attributes.color,g=EX_IC[0].g,p=posAt(g.sW0,55);for(let i=0;i<A.count;i+=1){if(Math.hypot(A.getX(i)-p.x,A.getZ(i)-p.z)<40){if(!col)col=[0,0,0];col[0]+=C.getX(i);col[1]+=C.getY(i);col[2]+=C.getZ(i);n++;}}});
 col=col&&n?col.map(v=>v/n):[0.5,0.6,0.4];const D=[54,66,84,112,160],H=[-0.12,0.7,3.4,7,9],R=rng(5177);
 for(const ic of EX_IC){const g=ic.g,P=[],C=[],U=[],I=[];let r=0;for(let s=g.sA+40;s<=g.sE+190;s+=15,r++){const e=Math.min(clamp((s-g.sA-40)/40,0,1),clamp((g.sE+190-s)/40,0,1)),h0=Math.min(5.3,exFlat(s,55)??5.3);D.forEach((d,k)=>{const p=posAt(s,d),h=(k?h0*(1-k/4)+H[k]+Math.sin(s*0.021+k*1.7)*0.35*k:h0-0.12)*e-(1-e)*1.6;P.push(p.x,p.y+h,p.z);const q=0.95+R()*0.1;C.push(col[0]*q,col[1]*q,col[2]*q);U.push(d/3,s/3);});
   if(r)for(let k=0;k<D.length-1;k++){const a=(r-1)*D.length+k,b=a+1,c=r*D.length+k,d2=c+1;I.push(a,c,b,b,c,d2);}}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('color',new THREE.Float32BufferAttribute(C,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  {const V=i=>[P[i*3],P[i*3+2]],a=V(I[0]),b=V(I[1]),c=V(I[2]);if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t;}}
  ge.setIndex(I);ge.computeVertexNormals();const me=new THREE.Mesh(ge,MAT.terrain);me.userData.fk17=1;me.name='exApron';grp.add(me);}}   // 地形的格子很粗（d＝18、32、55 m 各一排），匝道外再多壓一排，不然斜面會蓋過柏油
// 懸臂看板前的樹拿掉（左側護欄外 7～15 m），看板才不會被樹葉蓋住
function exClr(){const o=[];for(const ic of EX_IC){const g=ic.g;for(let s=g.sA-64;s<=g.sA+40;s+=8)o.push({s,d:g.wallOut(Math.max(s,g.sA))+6.4,r:4.6});for(let s=g.sN-72;s<=g.sN+18;s+=8)o.push({s,d:g.wallOut(s)+5.8,r:4.6});}return o;}
// 主線和匝道之間、匝道外 3 m：灌木收乾淨（只切到一半會剩飄在空中的葉子）。這段主線是直線 → 直接換算 (s,d)
function exCarveF(x,z,y){for(const ic of EX_IC){const g=ic.g;if(!g._o||g._o.pts!==pts){const p=posAt(g.sA,0),f=gFwd(p.h),l=gLeft(p.h);g._o={pts,x:p.x,z:p.z,f,l};}const o=g._o,dx=x-o.x,dz=z-o.z,s=g.sA+dx*o.f[0]+dz*o.f[1];if(s<g.sA||s>g.sE+4)continue;const d=dx*o.l[0]+dz*o.l[1];if(d>(y>1.05?BANK-0.3:BANK+0.7)&&d<g.wallOut(Math.min(s,g.sE))+3)return true;}return false;}
/* ---------- 關卡 ---------- */
const EX17=Object.assign({},ROUTE_COMMON,g19Common(),{key:EX_KEY,name:'錯過交流道怎麼辦',tag:'情境玩法 · 高速公路',cardN:'',tod:'day',g19v:80,ex17:true,fk17Go:'開上高速公路',fk17NoRev:'高速公路、匝道和收費站都不要倒車：先停住、開雙黃燈，等工作人員或救援。這裡按「回到路上」接著開。',fk17Road:exRoad,fk17Objs:()=>EX.objs?EX.objs.trucks.concat(EX.objs.cars):[],
 short:'要在「みなと IC」下，左車道一直有貨車：提早換車道。錯過了不倒車、不停路肩、不硬切，開到下一個出口，拔 ETC 卡走「一般」車道，用日文跟收費員說明。',
 segs:[{len:900},{len:300,r:-3000},{len:2300},{len:300,r:3000},{len:1700},{len:200}],
 hw:[[0,5700]],surf:()=>'dry',startS:20,startD:-LANE,startU:EX_KMH(80),finishS:99999,grade:()=>0,
 rules:[{k:'limit',s:40,v:100}],
 zones:[{s:0,name:'高速公路本線',say:''},{s:2160,name:'みなと IC 出口',say:''},{s:2700,name:'みなと IC → さくら IC',say:''},{s:4260,name:'さくら IC 出口',say:''}],   // 簡報頁的路線示意（ROUTE_COMMON 的關卡一定要有）
 scene:'高速公路（虛構路段）：任務是在「みなと IC」下。出口預告標誌 2 km → 1 km → 500 m → 出口；左車道一直有貨車，要提早換車道。錯過了也沒關係——不能倒車、不能停在路肩、不能從導流帶（斑馬紋）硬切，開到下一個出口「さくら IC」處理。白天、乾燥路面。路段經示意壓縮。',
 tips:['出口在左邊：看到「2 km」就開始找空檔換到左車道，打方向燈、看左後照鏡和死角。','進了減速車道才減速；導流帶（白色斑馬紋）不要壓過去。','錯過了：繼續開到下一個出口。高速公路上倒車、迴轉、停路肩都是違規，也非常危險。','下一個出口的收費站：拔出 ETC 卡，走「一般」或「ETC／一般」車道（ETC 專用的出口走「ETC／サポート」），停下來告訴收費員你錯過了。','通常可以這樣處理（費用算原本入口到目的 IC），實際以現場工作人員指示為準。'],
 goal:'錯過出口不扣分。違規 0、危險 0 是 A；有危險動作是 B；有違規是 C；倒車、逆走（迴轉）或撞車就結束。',
 tick(L0,st,c,dt){return exTick(L0,st,c,dt);},evaluate(st){return exEval(this,st);},
 // 看板前面 100 m 內不放路燈（燈桿會擋到牌面）；分流點附近也不放
 fk17NoLamp:EX_IC.flatMap(ic=>[[ic.sA-12,ic.g.sN+40]].concat((ic.k==='minato'?[2000,1000,500]:[1000,500]).map(o=>[ic.sA-o-70,ic.sA-o+4]))).concat([[EX_NEXT_S-100,EX_NEXT_S+4]]),
 fk17:EX_IC.map(exFk),fk17Kind:exMainKind,fk17Flat:exFlat,fk17Clr:exClr(),fk17CarveF:exCarveF,
 fk17Build(grp,lv){exBuild(grp,lv);}});
EX17.lede=EX17.short;
try{USE[EX_KEY]=['油門','煞車','方向盤'];GTOPIC[EX_KEY]='錯過交流道';}catch(e){}
IAP_FREE.add(EX_KEY);   // 免費
queueMicrotask(()=>queueMicrotask(()=>{try{fkRegLevel(EX17,6);}catch(e){exLog(e,'reg');}}));
/* ---------- 標誌、收費站、緩衝筒、匝道盡頭 ---------- */
// 看板照核准圖（日本高速公路綠底 #13703d、白框、白字；「出口 EXIT」白底綠字方塊）；地名全部虛構
const EX_JP='"Hiragino Sans","Noto Sans JP","Noto Sans TC",sans-serif';
function exSg(key,w,h,draw){return fkBoardTex(key,w,h,(g,W,H)=>{g.fillStyle='#13703d';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#fff';g.strokeStyle='#fff';g.textBaseline='middle';draw(g,W,H);});}
function exTx(g,t,x,y,px,al,wt){g.font=(wt||'700')+' '+px+'px '+EX_JP;g.textAlign=al||'center';g.fillText(t,x,y);}
function exAr(g,x,y,ang,len){g.save();g.translate(x,y);g.rotate(ang);g.lineWidth=13;g.beginPath();g.moveTo(0,len*.5);g.lineTo(0,-len*.5);g.stroke();g.beginPath();g.moveTo(-20,-len*.5+20);g.lineTo(0,-len*.5-8);g.lineTo(20,-len*.5+20);g.closePath();g.fill();g.restore();}
function exBx(g,x,y,w,h){g.fillStyle='#fff';g.fillRect(x,y,w,h);g.fillStyle='#13703d';exTx(g,'出口',x+w/2,y+h*.4,h*.52);exTx(g,'EXIT',x+w/2,y+h*.84,h*.22);g.fillStyle='#fff';}
const EX_TOWN={minato:'東港',sakura:'北浜'};
function exTexPre(ic,dist){return exSg('ex_pre_'+ic.k+'_'+dist,512,256,g=>{exTx(g,ic.jp,170,60,54);exTx(g,'IC',282,66,34,'left');exTx(g,dist,430,62,/m$/.test(dist)&&!/km/.test(dist)?40:46);g.fillRect(24,100,464,3);exTx(g,ic.jp,170,152,42);exTx(g,EX_TOWN[ic.k],170,208,40);exBx(g,348,124,130,104);});}
function exTexNext(){return exSg('ex_next',512,320,g=>{[['さくら','2'],['東港','14'],['北浜','28']].forEach(([a,b],i)=>{const y=66+i*94;exTx(g,a,60,y,56,'left');exTx(g,b,380,y,60,'right');exTx(g,'km',398,y+8,36,'left');});});}
function exTexExit(ic){return exSg('ex_exit_'+ic.k,512,256,g=>{exBx(g,24,24,160,118);exTx(g,ic.jp+' IC',340,62,48);exTx(g,ic.jp,300,150,44);exTx(g,EX_TOWN[ic.k],300,208,40);exAr(g,452,178,-.62,96);});}
function exTexNose(){return exSg('ex_nose',256,200,g=>{exTx(g,'出口',128,56,60);exTx(g,'EXIT',128,104,28);exAr(g,128,152,-.75,50);});}
function exTexLane(k){return fkBoardTex('ex_lane_'+k,256,128,(g,W,H)=>{const G='#14733f',P='#6d2d84';g.textAlign='center';g.textBaseline='middle';
 if(k==='M'){g.fillStyle=P;g.fillRect(0,0,128,128);g.fillStyle=G;g.fillRect(128,0,128,128);}else{g.fillStyle=k==='L'?G:P;g.fillRect(0,0,256,128);}g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(6,6,244,116);g.fillStyle='#fff';
 if(k==='L'){g.font='900 62px '+EX_JP;g.fillText('一般',128,54);g.font='700 24px '+EX_JP;g.fillText('係員',128,102);}
 else if(k==='R'){g.font='900 60px Arial,sans-serif';g.fillText('ETC',128,50);g.font='700 26px '+EX_JP;g.fillText('専用 20km/h',128,100);}
 else{g.fillRect(126,8,4,112);g.font='900 42px Arial,sans-serif';g.fillText('ETC',68,66);g.font='900 46px '+EX_JP;g.fillText('一般',190,66);}});}
function exTexToll(ic){return fkBoardTex('ex_toll_'+ic.k,768,120,(g,w,h)=>{g.fillStyle='#13703d';g.fillRect(0,0,w,h);fkTxt(g,ic.jp+' 料金所',w*0.5,h*0.52,72,w*0.9);});}
function exBuild(grp,lv){const M=FK.M,B=fkBuf(),POST=[0.62,0.65,0.68],CON=[0.7,0.71,0.7],ROOF=[0.86,0.87,0.87],DK=[0.23,0.25,0.27],YL=[0.93,0.76,0.02],BK=[0.13,0.13,0.13];
 for(const ic of EX_IC){const g=ic.g,sA=g.sA;
  // 出口預告：2 km、1 km、500 m（跨車道門架，牌面在左車道上方，不會被路邊的燈桿、樹擋到）
  const pre=ic.k==='minato'?[[2000,'2 km'],[1000,'1 km'],[500,'500 m']]:[[1000,'1 km'],[500,'500 m']];
  for(const[off,t]of pre)fkGantry(grp,sA-off,5.3,-4.62,6.95,exTexPre(ic,t),4.8,2.4,1.5,B);
  // 減速車道起點＋分流點：左側懸臂「出口 みなと IC ↖」（柱子在護欄外）
  exArm(grp,B,sA+34,g.wallOut(sA+34)+1.3,2.6,4.9,4.6,2.3,exTexExit(ic));
  exArm(grp,B,g.sN+12,g.wallOut(g.sN+12)+1.3,g.laneIn(g.sN+12)-1.2,g.laneIn(g.sN+12)+1.75,4.6,2.3,exTexExit(ic));
  // 鼻端：黃黑緩衝設施＋小「出口」牌（都在分隔島上＝牆裡）
  const nd=(BANK+g.wallIn(g.sN+0.01))/2;{const p=posAt(g.sN+1.15,nd),cu=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.9,2.2),exMat('drum'));cu.position.set(p.x,p.y+0.5,p.z);cu.rotation.y=p.h;grp.add(cu);}
  fkBoard(grp,exTexNose(),g.sN+2.9,(BANK+g.wallIn(g.sN+2.9))/2,1.5,1.17,2.3,{B,posts:[0]});
  // 收費站（照 [v19] 料金所的樣子）：白色雨棚＋深色底、灰柱、島（黃黑墊）、車道牌、柵欄、收費亭
  const sC=(g.sI0+g.sI1)/2,s0=g.sI0+2,dm0=(g.wOut+g.wIn)/2,cp=posAt(s0+7,dm0),cw=(g.wOut-g.wIn)/2+2.2;fkBox(B,cp.x,cp.z,cp.y+5.58,cp.y+6.13,cp.h,8.5,cw,ROOF);fkBox(B,cp.x,cp.z,cp.y+5.49,cp.y+5.6,cp.h,8.55,cw+0.05,DK);   // 車道牌在雨棚前緣：停在收費亭時牌子在鏡頭後面，不會擋住畫面
 
  for(const[k,d]of[['L',g.lane.L],['M',g.lane.M],['R',g.lane.R]]){const sp=posAt(s0-1.58,d);const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),new THREE.MeshBasicMaterial({map:exTexLane(k)}));pl.position.set(sp.x,sp.y+4.8,sp.z);pl.rotation.y=sp.h+Math.PI;grp.add(pl);
   const bk=posAt(s0-1.5,d);fkBox(B,bk.x,bk.z,bk.y+4.15,bk.y+5.45,bk.h,0.05,1.25,DK);}
  {const bp=posAt(s0-1.56,dm0),band=new THREE.Mesh(new THREE.PlaneGeometry(4.6,0.52),new THREE.MeshBasicMaterial({map:exTexToll(ic)}));band.position.set(bp.x,bp.y+5.86,bp.z);band.rotation.y=bp.h+Math.PI;grp.add(band);}
  const isl=[[g.isl.A[0],g.isl.A[1],'L'],[g.isl.B[0],g.isl.B[1],'M'],[g.wIn-2.0,g.wIn,'R'],[g.wOut,g.wOut+1.4,null]];
  for(const[d0,d1,who]of isl){const dm=(d0+d1)/2,c=posAt(sC,dm),hw=(d1-d0)/2;fkBox(B,c.x,c.z,c.y,c.y+0.86,c.h,(g.sI1-g.sI0)/2,hw,CON);
   for(let k=0;k<9;k++){const q=posAt(g.sI0+1.2+k*2.9,dm);if(who&&Math.abs(g.sI0+1.2+k*2.9-g.boothS)<2.6)continue;fkBox(B,q.x,q.z,q.y+0.86,q.y+1.04,q.h,0.7,hw+0.01,k%2?BK:YL);}
   for(const so of[s0+0.6,s0+14.5]){const q=posAt(so,dm);fkBox(B,q.x,q.z,q.y+0.8,q.y+5.6,q.h,0.18,0.18,ROOF);}
   if(!who)continue;   // 收費亭（窗在左側＝面向左邊那條車道的駕駛座）
   const bo=posAt(g.boothS,dm);fkBox(B,bo.x,bo.z,bo.y+0.86,bo.y+3.1,bo.h,1.5,hw-0.25,[0.93,0.94,0.93]);fkBox(B,bo.x,bo.z,bo.y+3.1,bo.y+3.26,bo.h,1.65,hw-0.12,[0.45,0.49,0.52]);
   const w=posAt(g.boothS,d1-0.24);fkBox(B,w.x,w.z,w.y+1.55,w.y+2.6,w.h,1.0,0.03,who==='R'?[0.35,0.38,0.42]:[0.16,0.24,0.3]);}
  // 柵欄（每條車道一支，從右側的島伸出）
  ic.gates=[];for(const k of['L','M','R']){const d=g.lane[k],dR=d-1.65,p=posAt(g.gateS,dR-0.12),piv=new THREE.Group();piv.position.set(p.x,p.y+1.05,p.z);piv.rotation.y=p.h;const arm=new THREE.Group();piv.add(arm);
   const bar=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.1,0.1),new THREE.MeshLambertMaterial({map:gameStripeTex()}));bar.position.x=1.6;arm.add(bar);grp.add(piv);ic.gates.push({k,arm,ang:0});}
  // 匝道盡頭：一般道路的護欄＋矮牆＋樹叢（牆＝分支的盡頭）
  {const e=posAt(g.sE+0.6,g.dc);fkBox(B,e.x,e.z,e.y,e.y+0.9,e.h,0.3,8,[0.74,0.74,0.72]);const t=posAt(g.sE+4,g.dc);fkBox(B,t.x,t.z,t.y,t.y+1.6,t.h,2.2,10,[0.32,0.46,0.27]);
   fkBoard(grp,fkBoardTex('ex_end',512,220,(gg,w,h)=>{gg.fillStyle='#1f5fb8';gg.fillRect(0,0,w,h);gg.strokeStyle='#fff';gg.lineWidth=8;gg.strokeRect(6,6,w-12,h-12);fkTxt(gg,'← 市街　　港 →',w*0.5,h*0.5,64,w*0.9);}),g.sE-1,g.dc+3.5,3.0,1.3,2.2,{B});}
 }
 // 次の出口 さくら 2km（みなと出口之後）
 fkBoard(grp,exTexNext(),EX_NEXT_S,6.3,3.4,2.12,2.9,{B,posts:[-1.2,1.2]});
 const me=new THREE.Mesh(fkGeo(B,true),M.vc);me.userData.fk17=1;grp.add(me);try{exApron(grp);}catch(e){exLog(e,'apron');}
 // 清場的額外區域：收費站整塊
 for(const ic of EX_IC){const g=ic.g,c=posAt((g.sW0+g.sE)/2,g.dc);FK.clr.push({x:c.x,z:c.z,r:(g.sE-g.sW0)/2+6,s:(g.sW0+g.sE)/2});}}
// 懸臂看板：柱子在 dP（護欄外）、橫梁伸到 dE、牌面中心 dC
function exArm(grp,B,s,dP,dE,dC,w,h,tex){const G=[0.62,0.65,0.68],p=posAt(s,dP),m=posAt(s,(dP+dE)/2),c=posAt(s,dC),f=gFwd(p.h);fkBox(B,p.x,p.z,p.y,p.y+7.35,p.h,0.17,0.17,G);fkBox(B,m.x,m.z,m.y+6.85,m.y+7.25,m.h,0.18,(dP-dE)/2,G);
 fkBox(B,c.x+f[0]*0.13,c.z+f[1]*0.13,c.y+5.7-h/2-0.08,c.y+5.7+h/2+0.08,c.h,0.09,w/2+0.08,G);const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));pl.position.set(c.x,c.y+5.7,c.z);pl.rotation.y=c.h+Math.PI;grp.add(pl);}
const EX_MATS={};
function exMat(k){if(EX_MATS[k])return EX_MATS[k];let m;if(k==='drum'){m=new THREE.MeshLambertMaterial({map:canvasTex(128,64,(g,w,h)=>{g.fillStyle='#f2c200';g.fillRect(0,0,w,h);g.fillStyle='#151515';for(let i=-2;i<9;i++){g.beginPath();g.moveTo(i*22,h);g.lineTo(i*22+11,h);g.lineTo(i*22+27,0);g.lineTo(i*22+16,0);g.closePath();g.fill();}})});}m.userData.shared=true;return EX_MATS[k]=m;}
/* ---------- 車流：左車道的貨車隊、右車道超車的車 ---------- */
function exPool(){if(EX.objs)return EX.objs;const O={trucks:[],cars:[]};gameNoRand(()=>{
  for(let i=0;i<6;i++){const g=new THREE.Group();g.userData.dims={len:8.8,wid:2.48,front:4.4,rear:4.4,height:3.5,tailX:1.0,tailY:1.2};g.userData.visBig=true;g.rotation.order='YXZ';
   try{bgUpgrade(g,i%2?'t4':'t10',false,null);}catch(e){exLog(e,'truck');const b=new THREE.Mesh(new THREE.BoxGeometry(2.45,3.3,8.6),new THREE.MeshLambertMaterial({color:0xdfe2e4}));b.position.y=1.75;g.add(b);}
   g.visible=false;scene.add(g);O.trucks.push(g);}
  const types=['prius','sienta','yaris'],cols=[0x2a4f8f,0xb9bec4,0x8a1f24];for(let i=0;i<3;i++){const o=newCar(cols[i],false,types[i]);o.visible=false;o.rotation.order='YXZ';scene.add(o);O.cars.push(o);}});
 return EX.objs=O;}
function exHideAll(){if(!EX.objs)return;for(const o of EX.objs.trucks)o.visible=false;for(const o of EX.objs.cars)o.visible=false;}
// st.ex.np＝[{t:'truck'|'car',i,s,d,v}]
function exNpcInit(st){const E=st.ex,miss=E.mode==='miss',np=[];const gap=miss?27:46,n=miss?5:3,s0=st.s0+40;
 for(let i=0;i<n;i++)np.push({t:'truck',i,s:s0+i*gap,d:LANE,v:EX_KMH(80),pace:miss});
 E.np=np;E.carT=6;E.carI=0;}
function exNpcTick(st,c,dt){const E=st.ex,O=exPool(),g1=EX_IC[0].g;
 // 貨車隊（故意錯過：在みなと出口前後陪著玩家並行）
 const lane=c.d>0.2?'L':'R';
 for(const q of E.np){if(q.off)continue;let v=q.v;
  if(q.pace&&c.s<g1.sN+40&&!E.ret){const span0=E.np[0].s-8,span1=E.np.filter(x=>x.pace)[E.np.filter(x=>x.pace).length-1].s+8;const mid=(span0+span1)/2;
   const want=c.u+(c.s-mid)*0.25;v=clamp(want,EX_KMH(55),EX_KMH(105));}
  else if(q.pace)v=q.s>c.s?EX_KMH(92):EX_KMH(72);   // 錯過之後：前面的加速、後面的放慢，身邊會空出來（不然一路並行到下一個出口也換不進去）
  // 同車道前面的 NPC：保持距離
  {let ah=null,ad=1e9;for(const o2 of E.np){if(o2===q||o2.off||Math.abs(o2.d-q.d)>1)continue;const dd=o2.s-q.s;if(dd>0&&dd<ad){ad=dd;ah=o2;}}if(ah&&ad<60){const gap=ad-9.2;v=Math.min(v,ah.v+(gap-16)*0.35);}}
  // 前面是玩家（同車道）就減速，不撞上
  if(q.t==='truck'||q.t==='car'){const ahead=c.s-q.s,same=Math.abs(c.d-q.d)<2.6;if(same&&ahead>0&&ahead<45){const gap=ahead-4.4-carCorners()[1];v=Math.min(v,Math.max(0,c.u+(gap-14)*0.4));if(gap<6)v=Math.min(v,c.u*0.8);}}
  q.v+=clamp(v-q.v,-6*dt,2.5*dt);q.s+=q.v*dt;
  if(q.s-c.s>420||c.s-q.s>260)q.off=true;}
 // 右車道超車的車（玩家在左車道時，偶爾從後面上來）
 E.carT-=dt;if(E.carT<=0&&lane==='L'&&!E.ret&&c.speed>EX_KMH(50)){E.carT=9+((E.carI*7)%5);const i=E.carI%3;E.carI++;const s=c.s-110;if(s>5&&!E.np.some(q=>q.t==='car'&&q.i===i&&!q.off))E.np.push({t:'car',i,s,d:-LANE,v:EX_KMH(108)});}
 // 位置與碰撞
 for(const o of O.trucks)o.visible=false;for(const o of O.cars)o.visible=false;
 for(const q of E.np){if(q.off)continue;const o=q.t==='truck'?O.trucks[q.i]:O.cars[q.i];if(!o)continue;const p=posAt(clamp(q.s,0,totalLen-1),q.d);o.visible=true;o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.h,0);
  const w=o.userData.wheels;if(w)for(const wh of w)if(wh.children[0])wh.children[0].rotation.x+=q.v/0.33*dt;
  if(state==='run'&&!guide.quiet&&!st.pend){const D=o.userData.dims,Bo=q.t==='truck'?mkOBB(p.x,p.z,p.h,4.3,1.2):carOBB(o,p.x,p.z,p.h);const dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>400)continue;
   const hi=bodyImpulse(Bo,q.t==='truck'?9000:1300,Math.sin(p.h)*q.v,Math.cos(p.h)*q.v,0.15);if(hi&&hi.vn>0.05){c.hitVn=Math.max(c.hitVn,hi.vn);c.hitKind='car';c.hitX=hi.px;c.hitZ=hi.pz;c.hitY=c.y+0.6;void D;
    gameRecEv('fail','撞車');pendFail(q.t==='truck'?'和貨車擦撞':'和超車的車擦撞',['換車道前看後照鏡、轉頭確認死角，打方向燈 3 秒以上再慢慢換。','來不及換車道就算了：錯過出口開到下一個就好，不要硬切。']);return;}}}}
/* ---------- 狀態機 ---------- */
function exStInit(lv,c){return{mode:EX.mode,ph:'go',ic:0,ret:false,miss:0,missT:null,leftS:null,leftOk:false,gore:{},dang:[],viol:[],etc:true,lane:null,talk:null,talkOk:null,talkPick:null,etcWrong:false,
 sayI:{},rev:0,shT:0,stopT:0,extraKm:0,retT:null,missAt:null,done:false,cutT:0,lastLane:c.d>0.2?'L':'R',dlg:0,fare:null,np:[],ach:false};}
function exSay(st,key,jp,zh,kw,sec){const E=st.ex;if(E.sayI[key])return;E.sayI[key]=1;if(guide.quiet)return;const est=fkSayJa(jp.replace(/<[^>]+>/g,''));fkSub({jp,zh,kw,top:true,sec:sec||Math.max(6,est+3),tag:'導航語音（日文）'});}
function exDang(st,k,txt,say){const E=st.ex;if(E.dang.some(x=>x.k===k))return;E.dang.push({k,txt,t:stats.t});coach(say,'warn',3.6,5);gameRecEv('warn','危險：'+txt);}
function exViol(st,k,txt,say){const E=st.ex;if(E.viol.some(x=>x.k===k))return;E.viol.push({k,txt,t:stats.t});gameViol('ex_'+k,txt,say);}
function exTick(lv,st,c,dt){if(guide.quiet||FK.frz)return null;if(!st.ex){st.ex=exStInit(lv,c);st.s0=c.s;exNpcInit(st);exUiSync(st);exSay(st,'start','この先、<em>みなとIC</em>で高速道路を降ります。','前方在みなと IC 下高速公路。',['みなと IC','下高速公路'],5);
  if(st.ex.mode==='miss')setTimeout(()=>{if(state==='run'&&L===lv)coach('故意錯過練習：這次讓みなと IC 錯過（左邊貨車一路並行），練錯過之後怎麼做','info',5,4);},5500);}
 const E=st.ex;if(E.done)return{done:true};
 const W=fkWhere(),kmh=c.speed*KMH,ic=EX_IC[E.ic],g=ic.g;
 exNpcTick(st,c,dt);if(st.pend||state!=='run')return null;
 // ---- 倒車：本線＝立即結束（75 條之 5 禁止的是「本線車道」）；匝道、收費站＝警告。逆走（迴轉）＝立即結束
 if(c.gear==='R'&&c.u<-0.4){E.rev+=dt;if(E.rev>0.4){if(!(W.b&&W.out)){exFailRev(st);return null;}if(stats.t-(E.revT??-9)>5){E.revT=stats.t;E.revN=(E.revN||0)+1;coach(c.s>g.sW0-10?'不要倒車，等工作人員':'匝道上不要倒車：後面可能有車，往前開到收費站','warn',3.2,5);}}}else E.rev=Math.max(0,E.rev-dt);
 {const dp=Math.abs(wrapA(c.psi-c.roadH));if(dp>1.25&&Math.abs(c.beta)<0.6&&c.speed>0.8){exFailWrong(st);return null;}}
 // ---- 換到左車道的時機（只算第一次經過 2 km 牌之後、出口前）
 const onMain=!W.b||!W.out,lane=c.d>0.2?'L':(c.d<-0.2?'R':E.lastLane);
 if(!E.ret&&E.ic===0&&E.leftS==null&&lane==='L'&&c.s>EX_IC[0].sA-2100&&c.s<g.sG)E.leftS=EX_IC[0].sA-c.s;
 // ---- 切入太近：換到左車道那一刻，後面同車道的車 < 14 m
 if(lane!==E.lastLane&&onMain){for(const q of E.np){if(q.off)continue;const tl=q.d>0?'L':'R';if(tl!==lane)continue;const back=c.s-q.s-carCorners()[1]-4.4;if(back>-2&&back<14&&q.v>c.u-1){exDang(st,'cut','切入太近，後車要煞車','切入太近！後面的車要煞車：換車道前看後照鏡，空檔不夠就不要切');break;}}E.lastLane=lane;}
 // ---- 導流帶
 if(W.gore&&c.speed>2){const k=W.gore.id;if(!E.gore[k]){E.gore[k]=1;exDang(st,'gore','從導流帶（斑馬紋）硬切','壓到導流帶了！最後一刻硬切很危險：來不及就讓它錯過，開到下一個出口');}}
 // ---- 停車：路肩（d>3.0）或本線
 if(onMain&&c.s<g.sW0){const mouth=c.s>g.sA&&c.s<g.sN,sh=!mouth&&c.d+carCorners()[2]>3.1;   // 牆在 3.85，車子中心到不了 3.0 以外 → 看左側輪胎有沒有壓過路肩線（3.0 m）
  if(kmh<5&&sh){E.shT+=dt;if(E.shT>2)exViol(st,'shoulder','在高速公路路肩停車','高速公路不能停路肩（故障等緊急情況除外）！錯過出口就繼續開到下一個出口');}else E.shT=0;
  if(kmh<10&&!sh&&Math.abs(c.d)<=3.0&&c.t>4){E.stopT+=dt;if(E.stopT>3)exViol(st,'stop','在本線停車／龜速','高速公路本線不能停車！跟著車流繼續開');}else E.stopT=0;}
 // ---- 導航語音：出口預告（過了看板再唸：導航卡在畫面上方，不能蓋住看板）
 if(!E.ret||true){const sA=g.sA;
  if(E.ic===0&&!E.ret){if(c.s>sA-1990)exSay(st,'p2','およそ<em>2キロ</em>先、<em>左方向</em>、<em>みなと出口</em>です。','約 2 公里後，左側みなと出口。',['2 km','左側','出口']);}
  if(c.s>sA-990)exSay(st,(E.ret?'r':'')+'p1'+E.ic,(E.ic===0?'およそ<em>1キロ</em>先、<em>左方向</em>、<em>みなと出口</em>です。':'およそ<em>1キロ</em>先、<em>左方向</em>、<em>さくら出口</em>です。'),'約 1 公里後，左側出口（'+ic.jp+'）。',['1 km','左側','出口']);
  if(c.s>sA-490)exSay(st,(E.ret?'r':'')+'p5'+E.ic,'まもなく<em>左方向</em>、'+ic.jp+'出口です。<em>左側の車線</em>を走行してください。','快到了：左側'+ic.jp+'出口，請走左車道。',['500 m','左車道']);}
 // ---- 出口判定：過了鼻端
 if(c.s>g.sN+2&&!E.passed){E.passed=true;
  if(W.b&&W.b.id===ic.k&&W.out){E.ph='ramp';exSay(st,'ramp'+E.ic+(E.ret?'r':''),ic.jp+'出口です。この先、<em>料金所</em>です。',ic.jp+' 出口。前方收費站。',['收費站']);
   if(E.ic===0&&E.mode==='miss'&&!E.ret)E.missModeExit=true;}
  else exMissed(st,lv);}
 // ---- 匝道上、收費站
 if(E.ph==='ramp'&&W.b){exToll(st,lv,c,dt,W);}
 if(E.ph==='ramp'&&!W.b&&c.s>g.sW0){/* 不會發生：匝道有牆 */}
 // さくら前：提醒拔 ETC 卡
 if(E.ic===1&&!E.ret&&c.s>g.sA-500&&E.etc&&!E.etcSaid){E.etcSaid=1;coach('快到さくら IC：ETC 卡要拔出來。開車中請同車的人拔，或進「一般」車道停下再拔（按右上「ETC 卡」）','warn',5,4);exUiSync(st);}
 exUiFrame(st);
 return null;}
function exMissed(st,lv){const E=st.ex,ic=EX_IC[E.ic];E.miss++;E.missAt=E.missAt??stats.t;
 if(E.miss>=4){fail('一直沒有下交流道',['錯過出口沒關係，但要在下一個出口下去：看到出口預告就提早換到左車道，從減速車道出去。']);return;}
 if(E.ic===0&&!E.ret){E.ic=1;E.passed=false;E.ph='go';
  exSay(st,'miss','ルートを外れました。<em>次の出口</em>、<em>さくらIC</em>で降ります。','偏離路線：改在下一個出口さくら IC 下。',['下一個出口','さくら IC']);
  coach('錯過了沒關係：開到下一個出口。不能倒車、不能停路肩、不能從導流帶硬切','warn',5.5,5);exNoShow(true);
  try{n1Release();}catch(e){}
  exUiSync(st);return;}
 // さくら也錯過、或回程又錯過みなと：淡出，放回這個出口前 900 m（簡化）
 E.extraKm+=E.ic===1?3.6:3.6;const back=ic.sA-900;E.passed=false;
 fkReroute({t:'ルートを外れました',s:'新しいルートを探索します',note:i18nT('又錯過了：照導航開到下一個出口再繞回（簡化：直接接到'+ic.jp+' IC 前 1 km）'),sec:2.4,draw:(gg,w,h)=>exMap(gg,w,h,E.ic),back:{s:back,d:LANE,u:EX_KMH(80)},
  onPlace:()=>{for(const q of E.np)q.off=true;E.sayI={};E.sayI.start=1;E.sayI.p2=1;}});}
function exFailRev(st){const E=st.ex;E.failK='rev';fail('高速公路上倒車',['高速公路本線上倒車、迴轉都是違規（道路交通法 75 條之 5；普通車反則金 9,000 円、2 點），也非常危險：後車時速 80 以上，根本來不及停。','錯過出口不扣分：繼續開到下一個出口，到收費站告訴工作人員就好。']);}
function exFailWrong(st){const E=st.ex;E.failK='wrong';fail('逆走（在高速公路上迴轉）',['在高速公路上迴轉、逆向行駛是嚴重違規，也是重大事故的原因。','錯過出口：開到下一個出口，在收費站告訴工作人員，照指示回頭。']);}
// 卡住後「回到路上」：在匝道、收費站就放回那條車道的中間（鼻端之後才算匝道）
function exRoadD(g,s,ln){const a=g.laneIn(s)+1.75;if(s<=g.sW0+20||s>=g.sC1)return a;const t=ln?g.lane[ln]:g.dc;return s<g.sW1?lerp(g.dc,t,(s-g.sW0-20)/(g.sW1-g.sW0-20)):s<=g.sI1?t:lerp(t,g.dc,(s-g.sI1)/(g.sC1-g.sI1));}
function exRoad(b,s,d){const ic=EX_IC.find(x=>x.k===b.id);if(!ic)return null;const g=ic.g;if(s+6<g.sN+1)return null;s=clamp(s,g.sN+4,g.sE-12);const ln=d>g.isl.A[1]?'L':d>g.isl.B[1]?'M':'R',L0=s>g.sW0+20&&s<g.sC1?ln:null,q=exRoadD(g,s,L0);return{s,d:q,dpsi:Math.atan2(exRoadD(g,s+1,L0)-q,1)};}
/* ---------- 收費站：ETC 卡、車道、柵欄、對話 ---------- */
function exToll(st,lv,c,dt,W){const E=st.ex,ic=EX_IC[E.ic],g=ic.g;if(c.s<g.sW1-30)return;
 // 在哪條車道（島之間）
 const k=c.d>g.isl.A[1]?'L':c.d>g.isl.B[1]?'M':'R';if(c.s>g.sI0-2&&c.s<g.sI1&&!E.lane)E.lane=k;const ln=E.lane||k;
 const gate=ic.gates&&ic.gates.find(x=>x.k===ln);const etcWorks=(ln==='R'||ln==='M')&&E.etc;const staffed=ln==='L'||(ln==='M'&&!E.etc);
 if(!E.tollSaid&&c.s>g.sW1-25){E.tollSaid=1;if(E.ic===1&&!E.ret)coach(E.etc?'ETC 卡還插著：走左邊的「一般」車道，停下來再拔卡，告訴收費員':'走左邊的「一般」車道（綠色），停在收費亭旁','warn',4,4);
  else if(E.ret)coach('回到みなと IC：さくら已經幫你處理過，一樣走「一般」車道停下來精算','info',4,4);}
 // ETC：時速 20 以下，柵欄打開
 if(etcWorks&&!E.ph2){if(c.s>g.gateS-14&&exKmh(c)>21)exViol(st,'etc20','ETC 車道超過時速 20','ETC 車道要時速 20 以下');if(c.s>g.gateS-10){E.ph2='open';}}
 // 卡拔掉卻走 ETC 專用：柵欄不開 → 停住等工作人員
 if(ln==='R'&&!E.etc&&!E.ph2){if(c.s>g.gateS-9&&exKmh(c)<1){E.waitT=(E.waitT||0)+dt;if(!E.etcWrong){E.etcWrong=true;coach('ETC 卡拔掉了，ETC 專用車道的柵欄不會開：不要倒車，等工作人員過來','warn',4.5,5);}if(E.waitT>2.2)exTalkOpen(st,lv);}}
 // 一般（有人的）車道：停在收費亭旁 → 對話
 if(staffed&&!E.ph2&&!E.talk){if(E.ic===1&&!E.ret&&E.etc&&c.s>g.boothS-4&&c.s<g.gateS-0.5&&exKmh(c)<1.2){if(!E.pull){E.pull=1;coach('停好了：現在拔 ETC 卡（按右上「ETC 卡」），再跟收費員說','warn',5,6);exUiSync(st);}}
  else if(c.s>g.boothS-4&&c.s<g.gateS-0.5&&exKmh(c)<1.2){E.boothT=(E.boothT||0)+dt;if(E.boothT>0.6)exTalkOpen(st,lv);}}
 // 柵欄動畫＋硬闖
 if(gate){const want=E.ph2==='open'?1:0;gate.ang=clamp(gate.ang+(want?1:-1)*dt*1.8,0,1);gate.arm.rotation.z=gate.ang*Math.PI/2*0.96;}
 if(c.s>g.gateS+0.3&&!E.gatePassed){E.gatePassed=true;if(!gate||gate.ang<0.6){exViol(st,'bar','柵欄沒開還往前開','柵欄沒開就停住！不要倒車、不要硬闖，等工作人員');E.ph2='open';}}
 // 通過柵欄：みなと＝結束；さくら（錯過後）＝要先跟工作人員講好
 if(c.s>g.gateS+6&&!E.done){if(E.ic===0){E.done=true;E.ok=true;}
  else if(E.ic===1&&!E.ret){E.done=true;E.ok=false;E.etcThrough=true;}}}
function exKmh(c){return c.speed*KMH;}
const EX_TALK={
 sakura:{q:'跟收費員怎麼說？',staff0:'こんにちは。',o:[
  {jp:'みなとICで降りる予定でしたが、通り過ぎてしまいました。',zh:'本來要在みなと IC 下，不小心開過頭了。',ok:1,r:'わかりました。ETCカードをお預かりします。係員の案内で、反対方向からみなとICへ戻ってください。料金は最初の入口からみなとICまでです。',rz:'了解。ETC 卡交給我。請照工作人員的引導，從對向回到みなと IC。費用算最初入口到みなと IC。'},
  {jp:'ETCカードがありません。',zh:'我沒有 ETC 卡。',ok:0,r:'カードはお持ちですよね？どうされましたか？',rz:'你有卡吧？怎麼了嗎？',hint:'卡是你自己拔出來的：直接說「錯過了」，工作人員才知道要幫你回頭。'},
  {jp:'（何も言わずにお金を払う）',zh:'（什麼都不說，直接付錢）',ok:0,r:'さくらICまでの料金になります。',rz:'這樣會收到さくら IC 的費用。',hint:'不說的話，就是付到さくら IC 的錢，回程還要再付一次。說「通り過ぎてしまいました」就好。'}]},
 minato:{q:'跟收費員怎麼說？',staff0:'こんにちは。',o:[
  {jp:'さくらICで案内を受けて、戻ってきました。',zh:'在さくら IC 有工作人員引導，繞回來了。',ok:1,r:'はい、確認しました。最初の入口からみなとICまでの料金です。お気をつけて。',rz:'好的，確認了。費用是最初入口到みなと IC。路上小心。'},
  {jp:'（黙って待つ）',zh:'（不說話，等著）',ok:0,r:'どちらから来られましたか？',rz:'請問你從哪裡上來的？',hint:'主動說明「在さくら IC 繞回來」，工作人員比較快處理。'}]}};
function exTalkOpen(st,lv){const E=st.ex;if(E.talk)return;const ic=EX_IC[E.ic];const key=E.ret||E.ic===0?'minato':'sakura';if(key==='sakura')E.sakLane=E.lane;void ic;E.talk={key,step:0,picked:null};fkHold(true);exNoShow(false);fkSubHide();if(EX.ui.chip)EX.ui.chip.hidden=true;
 // 正常模式在みなと走一般車道（卡還插著）：直接精算
 if(key==='minato'&&!E.ret){E.talk.simple=true;}
 exTalkUi(st,lv);}
function exTalkUi(st,lv,quiet){const E=st.ex,T=E.talk,D=EX_TALK[T.key];let el=$('exTalk');
 if(!el){el=gameEl('div','ex-talk',null,$('hud'));el.id='exTalk';el.setAttribute('role','dialog');el.setAttribute('aria-label','收費站對話');}
 el.hidden=false;let h='<div class="ex-tq">'+(T.simple?'收費員':D.q)+'</div>';
 if(T.simple){h+='<div class="ex-st"><small>收費員</small><b data-noi18n lang="ja">ETCカードをお預かりします。…はい、ありがとうございました。</b><span>ETC 卡交給我。⋯好了，謝謝。</span></div><button type="button" class="btn primary ex-go">繼續</button>';}
 else if(T.picked==null){h+='<div class="ex-st"><small>收費員</small><b data-noi18n lang="ja">'+D.staff0+'</b></div>';D.o.forEach((o,i)=>{h+='<button type="button" class="ex-op" data-i="'+i+'"><b data-noi18n lang="ja">'+o.jp+'</b><span>'+o.zh+'</span></button>';});}
 else{const o=D.o[T.picked];h+='<div class="ex-me'+(o.ok?' ok':' ng')+'"><b data-noi18n lang="ja">'+o.jp+'</b></div><div class="ex-st"><small>收費員</small><b data-noi18n lang="ja">'+o.r+'</b><span>'+o.rz+'</span></div>'+(o.hint?'<p class="ex-hint">'+o.hint+'</p>':'')+
  (o.ok?'<button type="button" class="btn primary ex-go">'+(T.key==='sakura'?'照指示回頭':'繼續往前')+'</button>':'<button type="button" class="btn ex-back">換一句說</button>');}
 el.innerHTML=h;
 el.querySelectorAll('.ex-op').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();const i=+b.dataset.i,o=D.o[i];T.picked=i;if(E.talkPick==null)E.talkPick=i;if(E.talkOk==null)E.talkOk=!!o.ok;else if(o.ok&&E.talkOk===false)E.talkFix=true;
  try{fkSayJa(o.r,{noPon:true});}catch(_){}exTalkUi(st,lv);}));
 const bk=el.querySelector('.ex-back');if(bk)bk.addEventListener('click',ev=>{ev.stopPropagation();T.picked=null;exTalkUi(st,lv);});
 const go=el.querySelector('.ex-go');if(go){go.addEventListener('click',ev=>{ev.stopPropagation();exTalkDone(st,lv);});setTimeout(()=>{try{go.focus({preventScroll:true});}catch(_){}},30);}
 if(T.picked==null&&!T.simple&&!quiet)try{fkSayJa(D.staff0,{noPon:true});}catch(_){}}
function exTalkDone(st,lv){const E=st.ex,T=E.talk;const el=$('exTalk');if(el)el.hidden=true;fkHold(false);
 if(T.key==='sakura'){E.talk=null;E.ret=true;E.ic=0;E.passed=false;E.ph='go';E.ph2=null;E.lane=null;E.gatePassed=false;E.tollSaid=0;E.boothT=0;E.waitT=0;E.extraKm=4.2;E.retT=stats.t;
  fkReroute({t:'係員の案内で戻ります',s:'反対方向から みなとIC へ',note:i18nT('照工作人員指示：沿三角錐從迴轉路到對向，回到みなと IC（簡化：淡出後接到みなと IC 前約 1 km）。通常可以這樣處理，實際以現場工作人員指示為準。'),sec:3.2,
   draw:(g,w,h)=>exMap(g,w,h,-1),back:{s:EX_RET,d:LANE,u:EX_KMH(80)},onPlace:()=>{for(const q of E.np)q.off=true;E.np.push({t:'truck',i:0,s:EX_RET+90,d:LANE,v:EX_KMH(80)});E.sayI={start:1,p2:1};E.missSaidNo=true;exNoShow(false);
    try{n1Release();}catch(e){}},
   done:()=>{coach('回程：みなと IC 約 1 km。這次提早換到左車道，從減速車道出去','info',4.5,4);exSay(st,'ret','この先、<em>みなと出口</em>です。<em>左側の車線</em>を走行してください。','前方みなと出口，請靠左。',['みなと','左車道']);}});
  return;}
 // みなと：精算完成 → 柵欄打開
 E.talk=null;E.ph2='open';E.fare=true;coach('柵欄打開了：慢慢通過','info',2.4,4);}
// 繞回示意小地圖：主線（上下兩條）、みなと、さくら、玩家位置／繞回的路
function exMap(g,w,h,which){g.fillStyle='#e8edf3';g.fillRect(0,0,w,h);const y1=h*0.38,y2=h*0.5,x0=w*0.06,x1=w*0.94,xm=w*0.32,xs=w*0.72;
 g.strokeStyle='#9aa6b4';g.lineWidth=10;g.beginPath();g.moveTo(x0,y1);g.lineTo(x1,y1);g.moveTo(x0,y2);g.lineTo(x1,y2);g.stroke();
 g.fillStyle='#53606e';g.font='600 18px '+GSIGN_FONT;g.textAlign='center';g.fillText('みなと IC',xm,h*0.85);g.fillText('さくら IC',xs,h*0.85);
 for(const x of[xm,xs]){g.strokeStyle='#9aa6b4';g.lineWidth=7;g.beginPath();g.moveTo(x-20,y1);g.quadraticCurveTo(x,y1-40,x+24,y1-70);g.stroke();}
 g.strokeStyle='#1f6fe0';g.lineWidth=6;g.lineCap='round';g.beginPath();
 if(which===-1){g.moveTo(xs-30,y1);g.quadraticCurveTo(xs,y1-30,xs+20,y1-60);g.moveTo(xs+20,y1-60);g.quadraticCurveTo(xs+60,y1-20,xs+40,y2);g.lineTo(xm+10,y2);g.quadraticCurveTo(xm-20,y2+30,xm-50,y2+60);}
 else{const x=which===1?xs:xm;g.moveTo(x-60,y1);g.lineTo(x+120,y1);g.moveTo(x+120,y1);g.lineTo(Math.min(x1,x+170),y1);}
 g.stroke();g.fillStyle='#e0302a';g.beginPath();g.arc(which===-1?xs+20:(which===1?xs+40:xm+40),which===-1?y1-60:y1,9,0,7);g.fill();}
// 車內導航畫面：下一個動作＝要下的出口（錯過後改成さくら；回程改回みなと）
{const _nb=n1Build0;n1Build0=function(lv,C){const r=_nb(lv,C);try{if(lv&&lv.ex17){const st=lv._st,E=st&&st.ex,ic=E&&!E.ret&&E.ic===1?EX_IC[1]:EX_IC[0];C.M=[{s:ic.g.sG,k:'exit',to:[ic.jp,ic.ro]},{s:ic.g.sE,k:'dest',to:[ic.jp+' IC',ic.ro+' IC']}];C.fin=ic.g.sE;}}catch(e){exLog(e,'n1');}return r;};}
/* ---------- HUD：ETC 卡按鈕、「錯過了：這些都不行」卡 ---------- */
function exUiInit(){if(EX.ui.etc)return;const hud=$('hud');const b=gameEl('button','ex-etc',null,hud);b.type='button';b.id='exEtc';b.hidden=true;b.addEventListener('click',e=>{e.stopPropagation();exEtcToggle();});EX.ui.etc=b;
 const n=gameEl('div','ex-no',null,hud);n.id='exNo';n.hidden=true;n.innerHTML='<span class="x">✕ 倒車</span><span class="x">✕ 停路肩</span><span class="x">✕ 硬切導流帶</span><span class="o">✓ 下一個出口</span>';EX.ui.no=n;
 const ch=gameEl('div','ex-chip fk-stk',null,hud);ch.id='exChip';ch.hidden=true;ch.dataset.ord=3;ch.innerHTML='<span>ETC 卡先拔出 → 走「一般」車道</span>';EX.ui.chip=ch;
 const st=document.createElement('style');st.textContent='.ex-etc{position:fixed;z-index:31;right:12px;top:150px;pointer-events:auto;font:700 13px/1.1 "Noto Sans TC",sans-serif;color:#fff;background:rgba(106,47,168,.92);border:1.5px solid rgba(255,255,255,.8);border-radius:12px;padding:8px 12px;box-shadow:0 2px 8px rgba(0,0,0,.3)}.ex-etc[hidden]{display:none}.ex-etc.out{background:rgba(40,46,56,.9)}.ex-etc.pulse{animation:exPulse 1s infinite}@keyframes exPulse{50%{box-shadow:0 0 0 6px rgba(255,210,0,.6)}}'+
  '.ex-no{position:fixed;z-index:31;left:12px;right:12px;bottom:24px;margin:0 auto;max-width:460px;display:grid;grid-template-columns:auto auto 1fr auto;gap:6px;pointer-events:none}.ex-no[hidden]{display:none}.ex-no span{font-size:12.5px;font-weight:700;color:#fff;padding:8px 7px;border-radius:9px;text-align:center;white-space:nowrap}.ex-no .x{background:rgba(96,22,24,.9);border:1px solid rgba(230,90,90,.75)}.ex-no .o{background:rgba(20,86,54,.92);border:1px solid rgba(90,210,140,.8)}#app.touch-mode .ex-no{bottom:calc(env(safe-area-inset-bottom,0px) + 134px)}'+
  '.ex-chip{position:fixed;z-index:31;left:12px;top:210px;pointer-events:none}.ex-chip[hidden]{display:none}.ex-chip span{display:inline-block;background:#ffd200;color:#171717;font-weight:800;font-size:14px;border-radius:9px;padding:6px 11px;box-shadow:0 2px 8px rgba(0,0,0,.3)}'+
  '.ex-talk{position:fixed;z-index:40;left:10px;right:10px;bottom:max(16px,env(safe-area-inset-bottom,0px));margin:0 auto;max-width:520px;max-height:72vh;overflow:auto;border-radius:18px;background:rgba(12,18,28,.95);border:1px solid rgba(255,255,255,.22);color:#fff;padding:12px 12px 14px;pointer-events:auto;box-shadow:0 8px 24px rgba(0,0,0,.5)}.ex-talk[hidden]{display:none}'+
  '.ex-tq{font-weight:800;font-size:16px;margin-bottom:8px}.ex-op{display:block;width:100%;text-align:left;margin:7px 0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.22);color:#fff;font:inherit;cursor:pointer}.ex-op b{display:block;font-size:15px}.ex-op span{display:block;font-size:12.5px;opacity:.8;margin-top:3px}'+
  '.ex-st{margin:8px 0;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15)}.ex-st small{display:block;font-size:11.5px;opacity:.7}.ex-st b{display:block;font-size:15px;margin-top:2px}.ex-st span{display:block;font-size:12.5px;opacity:.8;margin-top:3px}'+
  '.ex-me{padding:9px 11px;border-radius:12px;margin:6px 0}.ex-me.ok{background:rgba(30,120,70,.45);border:1.5px solid rgba(120,230,160,.7)}.ex-me.ng{background:rgba(150,40,40,.4);border:1.5px solid rgba(255,130,130,.7)}.ex-hint{font-size:13px;color:#ffd84a;margin:6px 2px}.ex-talk .btn{width:100%;margin-top:6px}'+
  '@media (orientation:landscape){#app.touch-mode .ex-no{bottom:calc(env(safe-area-inset-bottom,0px) + 10px);max-width:400px}.ex-etc{top:110px}.fk-sub.top,#app.touch-mode .fk-sub.top{top:64px;left:auto;right:12px;width:340px}.ex-chip{top:64px}.ex-talk{max-height:88vh;left:auto;right:12px;width:min(52vw,480px)}}';
 document.head.appendChild(st);}
function exEtcToggle(){const lv=L,st=lv&&lv._st;if(!st||!st.ex||state!=='run')return;const E=st.ex;if(E.talk)return;E.etc=!E.etc;if(!E.etc&&E.etcOutAt==null)E.etcOutAt={s:sim.s,ic:E.ic,ret:E.ret};gameSfx('tap');
 coach(E.etc?'ETC 卡插回去了':'ETC 卡拔出來了：走「一般」或「ETC／一般」車道，停在收費亭旁','info',2.6,4);exUiSync(st);}
function exUiSync(st){exUiInit();const E=st&&st.ex,b=EX.ui.etc;if(!b)return;const on=!!(E&&L&&L.ex17&&state==='run');b.hidden=!on;if(!on)return;b.textContent=E.etc?'ETC 卡：插著（點一下拔出）':'ETC 卡：已拔出';b.classList.toggle('out',!E.etc);b.classList.toggle('pulse',E.etc&&E.ic===1&&!E.ret);
 try{const cand=[...document.querySelectorAll('#hud *')].filter(x=>x.offsetParent&&/^(R|D|B)$/.test((x.textContent||'').trim()));let bt=0;for(const x of cand){const rc=x.getBoundingClientRect();if(rc.top<innerHeight*.4&&rc.left>innerWidth*.45)bt=Math.max(bt,rc.bottom);}if(bt)b.style.top=(bt+10)+'px';}catch(e){}}
function exNoShow(on){exUiInit();const n=EX.ui.no;if(!n)return;n.hidden=!on;clearTimeout(EX.noT);if(on)EX.noT=setTimeout(()=>{n.hidden=true;},9000);}
function exUiFrame(st){const E=st.ex,c=EX.ui.chip;if(!c)return;const g=EX_IC[1].g,on=E.ic===1&&!E.ret&&sim.s>g.sA-520&&!E.talk&&!E.ph2&&!E.done;if(c.hidden===on){c.hidden=!on;if(on)try{fkTopLayout();}catch(e){}}}
function exUiHide(){if(EX.ui.etc)EX.ui.etc.hidden=true;if(EX.ui.no)EX.ui.no.hidden=true;if(EX.ui.chip)EX.ui.chip.hidden=true;const t=$('exTalk');if(t)t.hidden=true;}
{const _sh=show;show=function(id){const r=_sh.apply(this,arguments);if(id!=='hud')exUiHide();else if(L&&L.ex17){exUiSync(L._st);const E=L._st&&L._st.ex;if(E&&E.talk)exTalkUi(L._st,L,true);}return r;};}   // 對話中暫停、切 App 回來：對話框放回來（物理還停著，不放回來就卡死）
{const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];exUiHide();exHideAll();const r=_sr.apply(this,arguments);if(lv&&lv.ex17){try{trafficHide();}catch(e){}exPool();exUiSync(lv._st);}return r;};}
{const _om=openMenu;openMenu=function(){exUiHide();exHideAll();return _om.apply(this,arguments);};}
{const _ob=openBrief;openBrief=function(i){exHideAll();const r=_ob.apply(this,arguments);try{exBrief(LEVELS[i]);}catch(e){exLog(e,'brief');}return r;};}
/* ---------- 簡報頁：模式、出口標誌、這些都不行／正確做法 ---------- */
function exBrief(lv){let el=$('exBrief');if(!lv||!lv.ex17){if(el)el.hidden=true;return;}
 if(!el){el=document.createElement('section');el.className='panel ex-brief';el.id='exBrief';const sc=$('brScene');sc.parentNode.insertBefore(el,sc.nextSibling);
  const st=document.createElement('style');st.textContent='.ex-brief .ex-sign{display:block;width:100%;max-width:360px;margin:2px auto 4px;border-radius:10px}.ex-brief .ex-cap{text-align:center;font-size:12px;opacity:.7}.ex-brief .seg{margin:8px 0 4px}.ex-brief .ex-bx{margin-top:10px;border-radius:12px;padding:9px 12px}.ex-brief .ex-bad{background:rgba(160,40,40,.14);border:1px solid rgba(220,90,90,.5)}.ex-brief .ex-good{background:rgba(30,130,80,.14);border:1px solid rgba(90,200,140,.5)}.ex-brief .ex-bx h3{font-size:14px;margin:0 0 4px}.ex-brief .ex-bx li{font-size:13.5px;margin:3px 0}';document.head.appendChild(st);}
 el.hidden=false;const sg=exTexPre(EX_IC[0],'2 km').image;let url='';try{url=sg.toDataURL();}catch(e){}
 el.innerHTML='<h2>任務</h2>'+(url?'<img class="ex-sign" alt="" aria-hidden="true" src="'+url+'">':'')+'<p class="ex-cap">虛構交流道名，標誌簡化</p>'+
  '<p>在「みなと IC」下高速公路。左車道一直有貨車：要提早換車道。</p>'+
  '<h2 style="margin-top:10px">模式</h2><div class="seg" id="exMode"><button data-v="normal">一般</button><button data-v="miss">故意錯過（練習）</button></div><p class="fine" id="exModeN"></p>'+
  '<div class="ex-bx ex-bad"><h3>錯過了：這些都不行</h3><ul><li>✕ 倒車回去（違規：反則金 9,000 円、2 點）</li><li>✕ 停在路肩（高速公路禁止停車，除非故障緊急）</li><li>✕ 從導流帶（斑馬紋）最後一刻硬切</li><li>✕ 在收費站自己迴轉</li></ul></div>'+
  '<div class="ex-bx ex-good"><h3>正確做法</h3><ul><li>✓ 開到下一個出口下去</li><li>✓ ETC 卡拔出，走「一般」「ETC／一般」車道（ETC 專用的出口走「ETC／サポート」）</li><li>✓ 告訴收費員開過頭了 → 照指示回頭</li><li>✓ 只收原本到目的地的費用（依現場判斷）</li></ul></div>';
 const seg=$('exMode'),sync=()=>{seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===EX.mode)));$('exModeN').textContent=EX.mode==='miss'?'左車道的貨車會一路並行，這次讓みなと IC 錯過，專練錯過之後怎麼辦。':'照常練：找空檔換車道，在みなと IC 下。';};
 seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;EX.mode=b.dataset.v==='miss'?'miss':'normal';try{localStorage.setItem('snowdojo.ex17mode',EX.mode);}catch(_){}sync();gameSfx('tap');});sync();}
/* ---------- 講評 ---------- */
function exEval(lv,st){const E=st.ex||{},V=E.viol||[],Dg=E.dang||[],nv=V.length+((GRU.v||[]).filter(v=>!/^ex_/.test(v.k)).length),nd=Dg.length;
 const missFlow=E.ret||E.miss>0,ok=!!E.ok;let grade=nv>0?'C':nd>0?'B':'A';if(E.etcThrough)grade='C';
 const title=E.etcThrough?'ETC 卡沒拔，直接從さくら出去了':missFlow?(grade==='A'?'冷靜繞回！':'繞回みなと IC 了'):(grade==='A'?'一次就下對了':'下了みなと IC');
 const lines=[],chk=[];
 const ls=E.leftS;chk.push([ls!=null&&ls>=1000,ls==null?'出口前沒有換到左車道':('出口前 '+(ls>=1000?(ls/1000).toFixed(1)+' km':Math.round(ls)+' m')+' 換到左車道'),ls!=null&&ls>=1000?'':(E.mode==='miss'?'（故意錯過模式不扣分）':'看到 2 km 牌就開始找空檔，被貨車擋住就減速從它後面切進去')]);
 if(missFlow){chk.push([!V.some(v=>v.k==='stop'||v.k==='shoulder')&&!E.revN,'錯過後沒有倒車、沒有停車',E.revN?'在匝道或收費站倒車了：不要倒，等工作人員來處理':'']);
  chk.push([!Dg.some(d=>d.k==='gore')&&!V.some(v=>v.k==='shoulder'),'沒有停路肩、沒有硬切導流帶','']);
  chk.push([E.etcOutAt!=null&&!E.etcThrough&&E.sakLane!=='R'&&!E.etcWrong,'さくら IC：拔卡走「一般」車道',E.etcThrough?'卡沒拔就走 ETC 車道：會收到さくら的錢，也沒辦法請工作人員協助':E.etcWrong?'卡拔了卻走 ETC 專用：柵欄不會開，要走「一般」':'']);
  chk.push([E.talkOk===true,'用日文跟收費員說明',E.talkOk===false?'第一次選的說法不清楚：直接說「通り過ぎてしまいました」':'']);
  chk.push([ok&&E.ret,'照指示回到 みなと IC 出去','']);}
 else{chk.push([!Dg.some(d=>d.k==='gore'),'沒有壓導流帶','']);chk.push([!V.some(v=>v.k==='etc20'||v.k==='bar'),'收費站：慢慢通過','']);}
 if(E.missModeExit)lines.push('故意錯過模式中你還是下了みなと IC：可以，下次試試讓它錯過，練錯過之後怎麼做。');
 for(const v of V)lines.push('違規：'+v.txt+'。');for(const d of Dg)lines.push('危險：'+d.txt+'。');
 if(missFlow)lines.push('錯過出口不是違規；倒車、在路肩停車才是。高速公路上倒車：普通車反則金 9,000 円、2 點，也非常危險。');
 lines.push('通常可以這樣處理（費用算原本入口到目的 IC），依 IC 構造可能無法處理，實際以現場工作人員指示為準。');
 const extraT=E.retT!=null&&E.missAt!=null?Math.max(0,E.retT-E.missAt)+90:0;
 const ach=missFlow&&grade==='A'&&!E.etcThrough;if(ach){try{const k='snowdojo.ach17',a=JSON.parse(localStorage.getItem(k)||'[]');if(!a.includes('calm'))a.push('calm');localStorage.setItem(k,JSON.stringify(a));}catch(e){}}
 st.exRes={chk,ach,missFlow,grade};
 return{grade,title,stats:[['違規',String(nv)],['多繞',missFlow?'+'+(E.extraKm||4.2).toFixed(1)+' km':'0 km'],['多花',missFlow?'+'+Math.round(extraT/60)+' 分鐘':'0 分鐘'],['通行費',E.etcThrough?'到さくら':'原區間']],lines};}
// 結果頁：檢查清單＋記住＋成就
{const _fi=finish;finish=function(res){const r=_fi.apply(this,arguments);try{const lv=LEVELS[levelIdx];let el=$('exRes');if(!(lv&&lv.ex17&&lv._st&&lv._st.exRes&&res.grade!=='X')){if(el)el.hidden=true;return r;}
  const R=lv._st.exRes;if(!el){el=document.createElement('section');el.className='panel ex-res';el.id='exRes';const ul=$('rsLines');ul.parentNode.insertBefore(el,ul);
   const st=document.createElement('style');st.textContent='.ex-res ul{list-style:none;padding:0;margin:0}.ex-res li{display:flex;gap:8px;padding:7px 2px;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px}.ex-res li i{font-style:normal;font-weight:800;width:18px}.ex-res li.ok i{color:#46d07f}.ex-res li.ng i{color:#ffcc33}.ex-res li small{display:block;opacity:.72;font-size:12px}.ex-res .ex-mem{margin-top:10px;border-radius:12px;padding:9px 12px;background:rgba(255,200,0,.1);border:1px solid rgba(255,200,0,.45);font-size:13.5px}.ex-res .ex-ach{margin-top:8px;border-radius:12px;padding:8px 12px;background:rgba(40,160,90,.16);border:1px solid rgba(80,200,130,.55);font-size:13.5px}';document.head.appendChild(st);}
  el.hidden=false;el.innerHTML='<h2>這次</h2><ul>'+R.chk.map(c=>'<li class="'+(c[0]?'ok':'ng')+'"><i>'+(c[0]?'✓':'✕')+'</i><div>'+c[1]+(c[2]?'<small>'+c[2]+'</small>':'')+'</div></li>').join('')+'</ul>'+
   '<div class="ex-mem"><b>記住</b>：錯過出口不是違規；倒車、在路肩停車才是。</div>'+(R.ach?'<div class="ex-ach">成就解鎖：「冷靜繞回」（錯過後 0 違規回到目的地）</div>':'');fkResKeep(el,res);}catch(e){exLog(e,'res');}return r;};}
/* ---------- 英文 ---------- */
try{i18n17o('EXIT',{
 '錯過交流道怎麼辦':'Missed your exit?','情境玩法 · 高速公路':'Situations · Expressway','錯過交流道':'Missed exit',
 '要在「みなと IC」下，左車道一直有貨車：提早換車道。錯過了不倒車、不停路肩、不硬切，開到下一個出口，拔 ETC 卡走「一般」車道，用日文跟收費員說明。':'Exit at Minato IC, with trucks filling the left lane: change lanes early. If you miss it, don’t reverse, stop on the shoulder or cut across. Drive to the next exit, take the ETC card out, use the “一般” (general) lane and explain to the toll collector in Japanese.',
 '高速公路（虛構路段）：任務是在「みなと IC」下。出口預告標誌 2 km → 1 km → 500 m → 出口；左車道一直有貨車，要提早換車道。錯過了也沒關係——不能倒車、不能停在路肩、不能從導流帶（斑馬紋）硬切，開到下一個出口「さくら IC」處理。白天、乾燥路面。路段經示意壓縮。':'Expressway (fictional section): your job is to leave at Minato IC. Exit signs count down 2 km → 1 km → 500 m → exit, and the left lane is full of trucks, so change lanes early. Missing it is fine — just don’t reverse, stop on the shoulder or cut across the zebra-striped gore. Carry on to the next exit, Sakura IC, and sort it out there. Daytime, dry road. The section is compressed.',
 '出口在左邊：看到「2 km」就開始找空檔換到左車道，打方向燈、看左後照鏡和死角。':'The exit is on the left: at the “2 km” sign start looking for a gap in the left lane. Signal, check the left mirror and blind spot.',
 '進了減速車道才減速；導流帶（白色斑馬紋）不要壓過去。':'Only slow down once you are in the deceleration lane; don’t drive over the zebra-striped gore.',
 '錯過了：繼續開到下一個出口。高速公路上倒車、迴轉、停路肩都是違規，也非常危險。':'Missed it: keep going to the next exit. Reversing, U-turns and stopping on the shoulder are all illegal on an expressway, and very dangerous.',
 '下一個出口的收費站：拔出 ETC 卡，走「一般」或「ETC／一般」車道（ETC 專用的出口走「ETC／サポート」），停下來告訴收費員你錯過了。':'At the next toll plaza: take the ETC card out, use the “一般” or “ETC/一般” lane (“ETC/サポート” at ETC-only exits), stop and tell the collector you missed your exit.',
 '通常可以這樣處理（費用算原本入口到目的 IC），實際以現場工作人員指示為準。':'This is usually how it works (you pay from your entry to your intended IC), but always follow the staff on site.',
 '錯過出口不扣分。違規 0、危險 0 是 A；有危險動作是 B；有違規是 C；倒車、逆走（迴轉）或撞車就結束。':'Missing the exit costs nothing. No violations and no dangerous moves is an A; a dangerous move is a B; a violation is a C; reversing, driving the wrong way (U-turn) or crashing ends the run.',
 '故意錯過練習：這次讓みなと IC 錯過（左邊貨車一路並行），練錯過之後怎麼做':'Missed-exit drill: let Minato IC go by this time (the trucks on your left stay alongside) and practise what to do next',
 '換車道前看後照鏡、轉頭確認死角，打方向燈 3 秒以上再慢慢換。':'Before changing lanes check the mirror and turn your head for the blind spot; signal for 3+ seconds, then move over gently.',
 '來不及換車道就算了：錯過出口開到下一個就好，不要硬切。':'If there’s no time to change lanes, let it go: take the next exit instead of cutting in.',
 '和貨車擦撞':'Sideswiped a truck','和超車的車擦撞':'Sideswiped an overtaking car',
 '切入太近，後車要煞車':'Cut in too close; the car behind had to brake','切入太近！後面的車要煞車：換車道前看後照鏡，空檔不夠就不要切':'Too close! The car behind has to brake. Check the mirror first; if the gap isn’t big enough, don’t cut in',
 '從導流帶（斑馬紋）硬切':'Cut across the zebra-striped gore','壓到導流帶了！最後一刻硬切很危險：來不及就讓它錯過，開到下一個出口':'You crossed the gore! A last-second cut is dangerous: if you’re too late, let it go and take the next exit',
 '在高速公路路肩停車':'Stopped on the expressway shoulder','高速公路不能停路肩（故障等緊急情況除外）！錯過出口就繼續開到下一個出口':'No stopping on the expressway shoulder (except breakdowns and emergencies)! If you missed the exit, carry on to the next one',
 '在本線停車／龜速':'Stopped or crawled on the main carriageway','高速公路本線不能停車！跟著車流繼續開':'No stopping on the expressway! Keep moving with the traffic',
 '快到さくら IC：ETC 卡要拔出來。開車中請同車的人拔，或進「一般」車道停下再拔（按右上「ETC 卡」）':'Sakura IC is coming up and the ETC card has to come out. Ask a passenger to remove it, or stop in the “一般” lane and take it out there (tap “ETC card” at the top right)',
 '錯過了沒關係：開到下一個出口。不能倒車、不能停路肩、不能從導流帶硬切':'Missed it? That’s OK: take the next exit. No reversing, no stopping on the shoulder, no cutting across the gore',
 '又錯過了：照導航開到下一個出口再繞回（簡化：直接接到{0} IC 前 1 km）':'Missed again: follow the navigation to the next exit and come back (simplified: you rejoin 1 km before {0} IC)',
 '高速公路上倒車':'Reversed on the expressway','高速公路本線上倒車、迴轉都是違規（道路交通法 75 條之 5；普通車反則金 9,000 円、2 點），也非常危險：後車時速 80 以上，根本來不及停。':'Reversing or making a U-turn on an expressway is illegal (Road Traffic Act art. 75-5; ¥9,000 fine and 2 points for a car) and very dangerous: traffic behind is doing 80+ km/h and can’t stop in time.',
 '錯過出口不扣分：繼續開到下一個出口，到收費站告訴工作人員就好。':'Missing the exit costs nothing: carry on to the next exit and tell the staff at the toll plaza.',
 '逆走（在高速公路上迴轉）':'Wrong way (U-turn on the expressway)','在高速公路上迴轉、逆向行駛是嚴重違規，也是重大事故的原因。':'Turning around or driving the wrong way on an expressway is a serious offence and a major cause of fatal crashes.',
 '錯過出口：開到下一個出口，在收費站告訴工作人員，照指示回頭。':'Missed exit: go to the next exit, tell the staff at the toll plaza and follow their instructions to turn back.',
 'ETC 卡還插著：走左邊的「一般」車道，停下來再拔卡，告訴收費員':'The ETC card is still in: use the “一般” lane on the left, stop, take the card out and tell the collector',
 '走左邊的「一般」車道（綠色），停在收費亭旁':'Use the green “一般” lane on the left and stop beside the booth',
 '回到みなと IC：さくら已經幫你處理過，一樣走「一般」車道停下來精算':'Back at Minato IC: Sakura has already sorted it out for you. Use the “一般” lane again and stop to settle the fare',
 'ETC 車道超過時速 20':'Over 20 km/h in the ETC lane','ETC 車道要時速 20 以下':'Keep to 20 km/h or less in the ETC lane',
 'ETC 卡拔掉了，ETC 專用車道的柵欄不會開：不要倒車，等工作人員過來':'The ETC card is out, so the ETC-only barrier won’t open. Don’t reverse; wait for the staff',
 '柵欄沒開還往前開':'Drove on with the barrier closed','柵欄沒開就停住！不要倒車、不要硬闖，等工作人員':'If the barrier stays shut, stop! Don’t reverse or force through; wait for the staff',
 '跟收費員怎麼說？':'What do you say to the toll collector?','收費員':'Toll collector','收費站對話':'Toll booth conversation',
 '本來要在みなと IC 下，不小心開過頭了。':'I meant to leave at Minato IC but went past it by mistake.',
 '了解。ETC 卡交給我。請照工作人員的引導，從對向回到みなと IC。費用算最初入口到みなと IC。':'I see. I’ll take your ETC card. Follow the staff and go back to Minato IC from the other direction. You’ll pay from your entry to Minato IC.',
 '我沒有 ETC 卡。':'I don’t have an ETC card.','你有卡吧？怎麼了嗎？':'You do have a card, don’t you? What’s the matter?',
 '卡是你自己拔出來的：直接說「錯過了」，工作人員才知道要幫你回頭。':'You took the card out yourself: just say you missed your exit, so the staff know to help you turn back.',
 '（什麼都不說，直接付錢）':'(Say nothing and just pay)','這樣會收到さくら IC 的費用。':'Then you’ll be charged to Sakura IC.',
 '不說的話，就是付到さくら IC 的錢，回程還要再付一次。說「通り過ぎてしまいました」就好。':'If you say nothing you pay to Sakura IC and again on the way back. Just say “通り過ぎてしまいました” (I went past it).',
 '在さくら IC 有工作人員引導，繞回來了。':'Staff at Sakura IC guided me back.','好的，確認了。費用是最初入口到みなと IC。路上小心。':'Yes, confirmed. The fare is from your entry to Minato IC. Drive safely.',
 '（不說話，等著）':'(Wait silently)','請問你從哪裡上來的？':'Where did you get on?','主動說明「在さくら IC 繞回來」，工作人員比較快處理。':'Explain that you came back via Sakura IC and the staff can sort it out faster.',
 'ETC 卡交給我。⋯好了，謝謝。':'I’ll take your ETC card… All done, thank you.','繼續往前':'Continue','照指示回頭':'Turn back as directed','換一句說':'Say something else',
 '照工作人員指示：沿三角錐從迴轉路到對向，回到みなと IC（簡化：淡出後接到みなと IC 前約 1 km）。通常可以這樣處理，實際以現場工作人員指示為準。':'Following the staff: through the coned turnaround to the other side and back to Minato IC (simplified: after the fade you rejoin about 1 km before Minato IC). This is usually how it works; always follow the staff on site.',
 '回程：みなと IC 約 1 km。這次提早換到左車道，從減速車道出去':'On the way back: Minato IC in about 1 km. Move to the left lane early this time and leave via the deceleration lane',
 '柵欄打開了：慢慢通過':'The barrier is up: drive through slowly',
 '✕ 倒車':'✕ Reverse','✕ 停路肩':'✕ Stop on shoulder','✕ 硬切導流帶':'✕ Cut across gore','✓ 下一個出口':'✓ Next exit','ETC 卡先拔出 → 走「一般」車道':'ETC card out first → use the “一般” lane',
 'ETC 卡：插著（點一下拔出）':'ETC card: in (tap to remove)','ETC 卡：已拔出':'ETC card: removed','ETC 卡插回去了':'ETC card back in',
 'ETC 卡拔出來了：走「一般」或「ETC／一般」車道，停在收費亭旁':'ETC card out: use the “一般” or “ETC/一般” lane and stop beside the booth',
 '任務':'Task','虛構交流道名，標誌簡化':'Fictional interchange name; sign simplified','模式':'Mode','一般':'Normal','故意錯過（練習）':'Miss it on purpose (drill)',
 '在「みなと IC」下高速公路。左車道一直有貨車：要提早換車道。':'Leave the expressway at “みなと IC”. Trucks keep filling the left lane, so change lanes early.',
 '左車道的貨車會一路並行，這次讓みなと IC 錯過，專練錯過之後怎麼辦。':'The trucks in the left lane stay alongside you; let Minato IC go by and practise what to do after missing it.',
 '照常練：找空檔換車道，在みなと IC 下。':'Normal drill: find a gap, change lanes and leave at Minato IC.',
 '錯過了：這些都不行':'Missed it: none of these','✕ 倒車回去（違規：反則金 9,000 円、2 點）':'✕ Reversing back (illegal: ¥9,000 fine, 2 points)','✕ 停在路肩（高速公路禁止停車，除非故障緊急）':'✕ Stopping on the shoulder (no stopping on expressways except breakdowns/emergencies)',
 '✕ 從導流帶（斑馬紋）最後一刻硬切':'✕ A last-second cut across the zebra gore','✕ 在收費站自己迴轉':'✕ Turning around by yourself at the toll plaza',
 '正確做法':'Do this instead','✓ 開到下一個出口下去':'✓ Leave at the next exit','✓ ETC 卡拔出，走「一般」「ETC／一般」車道（ETC 專用的出口走「ETC／サポート」）':'✓ Take the ETC card out and use the “一般” or “ETC/一般” lane (at ETC-only exits, “ETC/サポート”)',
 '✓ 告訴收費員開過頭了 → 照指示回頭':'✓ Tell the collector you went past → turn back as directed','✓ 只收原本到目的地的費用（依現場判斷）':'✓ Usually you only pay to your intended exit (staff decide on site)',
 '開上高速公路':'Onto the expressway',
 'ETC 卡沒拔，直接從さくら出去了':'Left at Sakura with the ETC card still in','冷靜繞回！':'Calmly back on route!','繞回みなと IC 了':'Back to Minato IC','一次就下對了':'Exited right first time','下了みなと IC':'Left at Minato IC',
 '出口前沒有換到左車道':'Didn’t get into the left lane before the exit','出口前 {0} 換到左車道':'Moved to the left lane {0} before the exit',
 '（故意錯過模式不扣分）':'(No penalty in the missed-exit drill)','看到 2 km 牌就開始找空檔，被貨車擋住就減速從它後面切進去':'Start looking for a gap at the 2 km sign; if a truck blocks you, slow down and slot in behind it',
 '錯過後沒有倒車、沒有停車':'No reversing or stopping after the miss','沒有停路肩、沒有硬切導流帶':'No shoulder stop, no cut across the gore',
 'さくら IC：拔卡走「一般」車道':'Sakura IC: card out, “一般” lane','卡沒拔就走 ETC 車道：會收到さくら的錢，也沒辦法請工作人員協助':'Card still in, ETC lane: you’re charged to Sakura and can’t get the staff to help',
 '卡拔了卻走 ETC 專用：柵欄不會開，要走「一般」':'Card out but in the ETC-only lane: the barrier won’t open; use “一般”',
 '用日文跟收費員說明':'Explained to the collector in Japanese','第一次選的說法不清楚：直接說「通り過ぎてしまいました」':'Your first choice wasn’t clear: just say “通り過ぎてしまいました”',
 '照指示回到 みなと IC 出去':'Returned to Minato IC as directed and left','沒有壓導流帶':'Kept off the gore','收費站：慢慢通過':'Toll plaza: drove through slowly',
 '故意錯過模式中你還是下了みなと IC：可以，下次試試讓它錯過，練錯過之後怎麼做。':'In the missed-exit drill you still left at Minato IC. Fine — next time let it go by and practise what comes after.',
 '違規：{0}。':'Violation: {0}.','危險：{0}。':'Dangerous: {0}.',
 '錯過出口不是違規；倒車、在路肩停車才是。高速公路上倒車：普通車反則金 9,000 円、2 點，也非常危險。':'Missing an exit isn’t a violation; reversing or stopping on the shoulder is. Reversing on an expressway: ¥9,000 fine and 2 points for a car, and very dangerous.',
 '通常可以這樣處理（費用算原本入口到目的 IC），依 IC 構造可能無法處理，實際以現場工作人員指示為準。':'This is usually how it works (you pay from your entry to your intended IC). Some interchanges can’t do it; always follow the staff on site.',
 '違規':'Violations','多繞':'Detour','多花':'Extra time','通行費':'Toll','原區間':'Original route','到さくら':'To Sakura','+{0} 分鐘':'+{0} min','{0} 分鐘':'{0} min','+{0} km':'+{0} km',
 '這次':'This run','記住':'Remember','：錯過出口不是違規；倒車、在路肩停車才是。':': missing an exit isn’t a violation; reversing or stopping on the shoulder is.',
 '成就解鎖：「冷靜繞回」（錯過後 0 違規回到目的地）':'Achievement unlocked: “Calm comeback” (back to your exit with zero violations after missing it)',
 '高速公路本線':'Expressway','みなと IC 出口':'Minato IC exit','みなと IC → さくら IC':'Minato IC → Sakura IC','さくら IC 出口':'Sakura IC exit',
 '在匝道或收費站倒車了：不要倒，等工作人員來處理':'You reversed on the ramp or at the toll plaza: don’t; wait for the staff','不要倒車，等工作人員':'Don’t reverse; wait for the staff','匝道上不要倒車：後面可能有車，往前開到收費站':'Don’t reverse on the ramp: there may be cars behind. Drive on to the toll plaza',
 '停好了：現在拔 ETC 卡（按右上「ETC 卡」），再跟收費員說':'Stopped: now take the ETC card out (tap “ETC card” at the top right), then talk to the collector',
 '高速公路、匝道和收費站都不要倒車：先停住、開雙黃燈，等工作人員或救援。這裡按「回到路上」接著開。':'Don’t reverse on the expressway, the ramp or at the toll plaza: stop, put the hazard lights on and wait for staff or recovery. Here, tap “Back on the road” to carry on.',
 '照常練':'Normal drill','一直沒有下交流道':'Never left the expressway','錯過出口沒關係，但要在下一個出口下去：看到出口預告就提早換到左車道，從減速車道出去。':'Missing an exit is fine, but take the next one: move to the left lane early at the exit signs and leave via the deceleration lane.'});}catch(e){}
// 導航字幕的翻譯（短字可能別處已經有，已有的不蓋掉）
try{const A={'前方在みなと IC 下高速公路。':'Leave the expressway at Minato IC ahead.','みなと IC':'Minato IC','さくら IC':'Sakura IC','みなと':'Minato','下高速公路':'Leave here',
 '約 2 公里後，左側みなと出口。':'In about 2 km, Minato exit on the left.','約 1 公里後，左側出口（みなと）。':'In about 1 km, exit on the left (Minato).','約 1 公里後，左側出口（さくら）。':'In about 1 km, exit on the left (Sakura).',
 '快到了：左側みなと出口，請走左車道。':'Coming up: Minato exit on the left. Use the left lane.','快到了：左側さくら出口，請走左車道。':'Coming up: Sakura exit on the left. Use the left lane.',
 'みなと 出口。前方收費站。':'Minato exit. Toll plaza ahead.','さくら 出口。前方收費站。':'Sakura exit. Toll plaza ahead.','偏離路線：改在下一個出口さくら IC 下。':'Off route: leave at the next exit, Sakura IC.','前方みなと出口，請靠左。':'Minato exit ahead: keep left.','撞車':'Crash','危險：{0}':'Dangerous: {0}',
 '左側':'Left side','出口':'Exit','左車道':'Left lane','收費站':'Toll plaza','下一個出口':'Next exit','2 km':'2 km','1 km':'1 km','500 m':'500 m'};for(const k in A)if(I18N_EN[k]==null)I18N_EN[k]=A[k];}catch(e){}
try{Object.assign(window.__dojo,{ex17:{EX,EX17,EX_IC,exG,exTick,exEval,exPool,exTalkOpen,exTalkDone,exEtcToggle,EX_TALK,EX_RET,exMissed}});}catch(e){}
/* ===== [1.7-EXIT] end ===== */
