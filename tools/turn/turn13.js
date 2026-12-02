/* ===== [1.3-TURN] 直角路口看得出來、開過頭不再是假的（使用者 iPhone 實測：「沖繩那種90度轉彎路口，很不明顯，而且街景在轉彎處過頭就非常假」）=====
   原因（盤點：沖繩 420 右轉、市區 400 右轉／584 左轉、交通規則 518 右轉／682 左轉；停車加油、交通規則的起點出口不算）：
     ① 路口前沒有任何日本道路會有的預告：沒有方向牌（案内標識）、沒有警戒標識、路面沒有「◇」和斑馬線；
        原本直走的支路（gameRulesBuild 的 90 m 柏油）接著中央虛線一路往前，看起來像主線繼續直走，右轉的路反而只是一塊灰色。
     ② 追車視角（預設）沒有轉彎箭頭；車內導航的擋風玻璃 HUD 只在車內＋直拿時出現；教練只在 60 m 前講一次。
     ③ 路口四周沒有東西：路線的房子在路口前後 30～40 m 內不放（避開路口），支路兩邊是草地，90 m 的柏油板直接結束在草地上，
        路上來車從柏油板盡頭憑空出現；開過頭看到的是一片平地到天邊。
   做法：
   A. 路口前的日本實際設施（所有畫質；1 個合併網格＋1 張程式畫的圖集，形狀與顏色照「道路標識、区画線及び道路標示に関する命令」）：
      ・案内標識「方面及び方向の予告」（108 の 2 類型：藍底白字、路口形狀圖、各方向地名＋羅馬字、100m）：路口前約 100 m 左側路邊，
        板 2.4×1.8 m、下緣 2.0 m、兩根鍍鋅鋼管；背面灰色。
      ・沖繩（郊外、路口被椰子樹擋住）：警戒標識 201-A「十形道路交差点あり」（黃底黑邊黑色符號菱形，一邊 60 cm）＋補助標識 501「この先50m」
        （白底黑字黑框 60×25 cm），補助標識下緣 1.8 m；路口遠側兩角的紅白視線誘導柱（高 1.0 m，各 3 根）。
      ・路面（道路標示）：路口前的斑馬線（白線寬 45 cm、間隔 45 cm、長 4 m）、「◇」（207 横断歩道又は自転車横断帯あり，長 5 m 寬 1.5 m，斑馬線前 30 m、50 m）。
      ・不加：停止線與「止まれ」（這些路口沒有號誌、不是一時停止，日本只在號誌或一時停止處畫停止線）；202「屈曲あり」（那是沒有岔路的直角彎；這裡都是十字路口）。
   B. 路口四周的街廓（高畫質以上；標準畫質不建）：
      ・直走支路、對面支路兩邊的人行道＋路緣石；直走支路延長到 220 m（中央虛線照原本的間距），盡頭一排房子擋住視線；對面支路盡頭也一排。
      ・四個方向（直走、對面、轉進去、來的方向）兩側各一排房子，正面離道路中心 8 m 以上（人行道寬 4 m）：
        有 [1.3-STREET2] 的關卡（沖繩、市區）用它的房子套件畫進同一個 300 m 區塊（不多 draw call，外觀跟路上其他房子一致）；
        其他（交通規則關）用這段自己的簡單樓房（同一張圖集，1 個網格）。
      ・放之前查佔用：場景裡現有的東西（含 STREET2 還沒建成網格的房子頂點）、路線其他路段 9 m 內、支路與路面都不放。
   C. 提示：追車視角（或車內橫拿）時，右上「下一個路口」卡（轉彎箭頭＋距離＋往哪裡，距離 220 m 內出現，開始轉彎就收）；
      路口前約 100 m 教練提示一次（原本 60 m 那句照舊）。車內直拿已有導航 HUD，不重複顯示。
   碰撞（不能有幽靈物件）：
      ・路口裡沒有牆（gameInX），直直開過頭在 |d|>10 m 才判「衝出路面」，判定後還會滑一段 → 這段新增的實體（房子、紅白柱、標誌柱）
        凡是「|d|≤30 m 而且沒有牆擋」的全部登記碰撞盒（跟 N5 同一套 OBB、同一個每 10 m 分桶），
        只在畫得出來時有效：標誌類＝所有畫質；STREET2 房子＝STREET2 區塊在場景裡而且那塊有畫；自己的樓房＝hqLevel()>=1。
      ・N5 換關掃描時這段的網格先藏起來（碰撞盒另外提供），避免重複。
   效能：標準畫質 +1 draw call（標誌＋路面）；高畫質以上 +1～2（人行道／延長路面；交通規則關多 1 個樓房網格）；房子進 STREET2 區塊不加 call。
   亂數：建造用自己的 rng（以關卡＋路口位置為種子），建 THREE 物件時把 Math.random 換成自己的序列，不吃遊戲的亂數。 */
const TN={world:null,lv:null,J:[],sgn:null,hqm:null,boxes:[],bk:new Map(),stats:null,tex:null,mat:null,el:null,said:{},lastNx:'',occ:null,dbg:[]};
const TN_U=rng(91313);
function tnNR(f){const m=Math.random;Math.random=TN_U;try{return f();}finally{Math.random=m;}}
// 各路口的方向牌地名：S＝直走、T＝轉進去的方向、O＝對面（地名示意，[中/日, 英]）
const TN_DEST={okinawa:{420:{S:['浦添','Urasoe'],T:['那覇IC','Naha IC'],O:['那覇港','Naha Port']}},
 city:{400:{S:['市役所','City Hall'],T:['駅前','Station'],O:['港','Port']},584:{S:['運動公園','Sports Park'],T:['旧市街','Old Town'],O:['駅','Station']}},
 rules:{518:{S:['市街','Downtown'],T:['国道','Natl. Route'],O:['公園','Park']},682:{S:['病院','Hospital'],T:['郊外','Suburbs'],O:['市役所','City Hall']}}};
const TN_DEF={S:['市街','Downtown'],T:['国道','Natl. Route'],O:['公園','Park']};
const TN_SAY={R:'約 100 m 後的路口右轉：看左邊藍色方向牌，提早減速',L:'約 100 m 後的路口左轉：看左邊藍色方向牌，提早減速、注意左後方'};
try{Object.assign(I18N_EN,{[TN_SAY.R]:'Turn right at the junction in about 100 m: check the blue direction sign on the left and slow down early',
 [TN_SAY.L]:'Turn left at the junction in about 100 m: check the blue direction sign on the left, slow down early and watch the left rear',
 '下一個路口':'Next junction'});}catch(e){}
/* ---------- 圖集（1024²）：方向牌 ×2、201-A、補助標識、◇、紅白、白、灰、背面、樓房立面 ---------- */
const TN_A={G:[[0,0,512,384],[512,0,1024,384]],DIA:[0,384,256,640],SUB:[256,384,512,491],RH:[512,384,640,640],RW:[640,384,704,640],WH:[708,388,764,444],
 POLE:[772,388,828,444],BACK:[836,388,892,444],FAC:[0,640,256,896],FACS:[256,640,512,896],ROOF:[900,388,956,444]};
function tnUV(r){return[r[0]/1024,1-r[3]/1024,r[2]/1024,1-r[1]/1024];}
function tnDrawGuide(g,x0,y0,D,dist){const W=512,H=384,F=GSIGN_FONT;g.save();g.translate(x0,y0);
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
 g.fillStyle='#ffffff';rr(2,2,W-4,H-4,22);g.fill();g.fillStyle='#0f4c9c';rr(9,9,W-18,H-18,17);g.fill();
 const cx=256,cy=196,t=30;g.fillStyle='#ffffff';g.fillRect(cx-t/2,cy,t,H-30-cy);g.fillRect(cx-t/2,112,t,cy-112);g.fillRect(96,cy-t/2,320,t);
 const head=(x,y,dx,dy)=>{const px=-dy,py=dx;g.beginPath();g.moveTo(x+dx*34,y+dy*34);g.lineTo(x+px*32,y+py*32);g.lineTo(x-px*32,y-py*32);g.closePath();g.fill();};
 head(cx,112,0,-1);head(96,cy,-1,0);head(416,cy,1,0);
 const txt=(s,x,y,sz,mw,wt)=>{g.textAlign='center';g.textBaseline='middle';let f=sz;g.font=(wt||'700')+' '+f+'px '+F;while(g.measureText(s).width>mw&&f>12){f-=2;g.font=(wt||'700')+' '+f+'px '+F;}g.fillText(s,x,y);};
 g.fillStyle='#ffffff';const L=D.L,Rt=D.Rt;txt(D.S[0],cx,40,46,300);txt(D.S[1],cx,76,22,300,'600');
 txt(L[0],104,256,42,176);txt(L[1],104,292,20,176,'600');txt(Rt[0],408,256,42,176);txt(Rt[1],408,292,20,176,'600');
 g.font='700 34px "Barlow Condensed","Arial Narrow",Arial,sans-serif';g.textAlign='right';g.textBaseline='alphabetic';g.fillText(dist+'m',W-30,H-30);g.restore();}
function tnAtlas(lv){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.clearRect(0,0,1024,1024);
 TN.J.forEach((J,i)=>{if(i>1)return;const d=J.dest,turnR=J.dir>0;tnDrawGuide(g,TN_A.G[i][0],TN_A.G[i][1],{S:d.S,L:turnR?d.O:d.T,Rt:turnR?d.T:d.O},100);});
 // 201-A 十形道路交差点あり：黃底、內側黑框線、黑色十字
 {const[x0,y0]=TN_A.DIA;g.save();g.translate(x0+128,y0+128);g.rotate(Math.PI/4);const s=1/Math.SQRT2;
  g.fillStyle='#151515';g.fillRect(-90*1.0,-90,180,180);g.fillStyle='#ffd100';g.fillRect(-86,-86,172,172);g.fillStyle='#151515';g.fillRect(-78,-78,156,156);g.fillStyle='#ffd100';g.fillRect(-73,-73,146,146);g.restore();
  g.fillStyle='#151515';g.fillRect(x0+128-13,y0+40,26,176);g.fillRect(x0+48,y0+128-13,160,26);void s;}
 // 補助標識 501「この先50m」：白底、黑框、黑字
 {const[x0,y0,x1,y1]=TN_A.SUB;g.fillStyle='#ffffff';g.fillRect(x0,y0,x1-x0,y1-y0);g.strokeStyle='#151515';g.lineWidth=6;g.strokeRect(x0+7,y0+7,x1-x0-14,y1-y0-14);
  g.fillStyle='#151515';g.textAlign='center';g.textBaseline='middle';let fs=50;g.font='700 '+fs+'px '+GSIGN_FONT;while(g.measureText('この先50m').width>(x1-x0)-44&&fs>20){fs-=2;g.font='700 '+fs+'px '+GSIGN_FONT;}g.fillText('この先50m',(x0+x1)/2,(y0+y1)/2+2);}
 // ◇（道路標示 207）：透明底、白色菱形外框
 {const[x0,y0,x1,y1]=TN_A.RH,cx=(x0+x1)/2,cy=(y0+y1)/2,hw=(x1-x0)/2-4,hh=(y1-y0)/2-4;g.strokeStyle='#f4f4f2';g.lineWidth=17;g.lineJoin='miter';
  g.beginPath();g.moveTo(cx,cy-hh+12);g.lineTo(cx+hw-9,cy);g.lineTo(cx,cy+hh-12);g.lineTo(cx-hw+9,cy);g.closePath();g.stroke();}
 // 紅白（視線誘導柱）5 段
 {const[x0,y0,x1,y1]=TN_A.RW;for(let i=0;i<5;i++){g.fillStyle=i%2?'#f4f4f2':'#d0262c';g.fillRect(x0,y0+i*(y1-y0)/5,x1-x0,(y1-y0)/5);}}
 const solid=(r,c)=>{g.fillStyle=c;g.fillRect(r[0]-4,r[1]-4,r[2]-r[0]+8,r[3]-r[1]+8);};solid(TN_A.WH,'#ffffff');solid(TN_A.POLE,'#a9adb0');solid(TN_A.BACK,'#7c8186');solid(TN_A.ROOF,'#8d9194');
 // 樓房立面（一格＝一層一開間）：外牆白、鋁窗、窗台；FACS＝一樓店面（玻璃、雨遮）
 {const[x0,y0]=TN_A.FAC;g.fillStyle='#f2f1ec';g.fillRect(x0,y0,256,256);g.fillStyle='#d9d7cf';g.fillRect(x0,y0+236,256,20);
  g.fillStyle='#bfc4c6';g.fillRect(x0+46,y0+60,164,128);g.fillStyle='#41505c';g.fillRect(x0+54,y0+68,72,112);g.fillRect(x0+130,y0+68,72,112);
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x0+58,y0+72,30,104);g.fillRect(x0+134,y0+72,30,104);g.fillStyle='#c9cbc6';g.fillRect(x0+40,y0+188,176,10);}
 {const[x0,y0]=TN_A.FACS;g.fillStyle='#e8e6df';g.fillRect(x0,y0,256,256);g.fillStyle='#3d4a54';g.fillRect(x0+18,y0+86,220,170);g.fillStyle='#8f9aa1';for(let x=18;x<240;x+=55)g.fillRect(x0+x,y0+86,6,170);
  g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x0+28,y0+96,40,150);g.fillStyle='#2f6f8f';g.fillRect(x0,y0+52,256,30);g.fillStyle='#f2f2ee';for(let x=0;x<256;x+=32)g.fillRect(x0+x,y0+52,16,30);}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.generateMipmaps=true;return t;}
/* ---------- 合併網格 ---------- */
function tnBuf(){return{P:[],N:[],U:[],C:[]};}
function tnQuad(B,a,b,c,d,n,uv,col){const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
 const flip=cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0,V=[[a,uv[0],uv[1]],[b,uv[2],uv[1]],[c,uv[2],uv[3]],[d,uv[0],uv[3]]],ord=flip?[0,2,1,0,3,2]:[0,1,2,0,2,3],k=col||[1,1,1];
 for(const i of ord){const v=V[i];B.P.push(v[0][0],v[0][1],v[0][2]);B.N.push(n[0],n[1],n[2]);B.U.push(v[1],v[2]);B.C.push(k[0],k[1],k[2]);}}
function tnCyl(B,x,z,y0,y1,r,seg,uv,col){for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),cm=Math.cos((a0+a1)/2),sm=Math.sin((a0+a1)/2);
  tnQuad(B,[x+c0*r,y0,z+s0*r],[x+c1*r,y0,z+s1*r],[x+c1*r,y1,z+s1*r],[x+c0*r,y1,z+s0*r],[cm,0,sm],[uv[0],uv[1],uv[2],uv[3]],col);}
 tnQuad(B,[x-r,y1,z-r],[x+r,y1,z-r],[x+r,y1,z+r],[x-r,y1,z+r],[0,1,0],tnUV(TN_A.POLE),col);}
function tnGeo(B){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(B.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(B.C,3));g.computeBoundingSphere();g.computeBoundingBox();return g;}
/* ---------- 路口資料：本地座標 xi（原本行進方向）、la（左） ---------- */
function tnJunctions(lv){const out=[];if(!lv||lv.quiz||lv.pad||lv.endless||!GRU.spots)return out;
 for(const sp of GRU.spots){if(sp.k!=='rturn'&&sp.k!=='lturn')continue;if(!sp.R||sp.R>30)continue;const T=sp.s,h=pts[Math.min(Math.round(T),pts.length-1)].h,B=posAt(T,0);
  const D=(TN_DEST[lv.key]||{})[T]||TN_DEF,dir=sp.k==='rturn'?1:-1;out.push({s:T,R:sp.R,len:sp.len||14,k:sp.k,dir,side:dir,h,B,y:B.y,dest:D,
   P(xi,la){return gAt(B,h,xi,la);},W(dxi,dla){const f=gFwd(h),l=gLeft(h);return[f[0]*dxi+l[0]*dla,f[1]*dxi+l[1]*dla];}});}
 return out;}
/* ---------- 佔用格（2 m）：場景現有的東西、STREET2 還在緩衝裡的房子、路線其他路段 ---------- */
function tnOcc(J0){const C=2,occ=new Set(),K=(x,z)=>Math.floor(x/C)+','+Math.floor(z/C),R2=270*270;
 const near=(x,z)=>{for(const J of J0){const c=J.P(J.R,0);if((x-c.x)**2+(z-c.z)**2<R2)return true;}return false;};
 const mark=(x0,z0,x1,z1)=>{if(x1-x0>60||z1-z0>60)return;for(let x=Math.floor(x0/C);x<=Math.floor(x1/C);x++)for(let z=Math.floor(z0/C);z<=Math.floor(z1/C);z++)occ.add(x+','+z);};
 const M=new THREE.Matrix4(),bb=new THREE.Box3(),v=new THREE.Vector3(),yref=J0[0].y;
 const skip=new Set([car,typeof VCK!=='undefined'?VCK.grp:null,typeof sky!=='undefined'?sky:null,TN.sgn,TN.hqm].filter(Boolean));
 const walk=o=>{if(skip.has(o)||(o.userData&&o.userData.dims))return;if((o.isMesh||o.isInstancedMesh)&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.position&&o.material!==MAT.terrain){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
   if(o.isInstancedMesh){for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);if(M.elements[0]===0&&M.elements[5]===0&&M.elements[10]===0)continue;M.premultiply(o.matrixWorld);bb.copy(g.boundingBox).applyMatrix4(M);
     if(bb.max.y-bb.min.y<0.8||bb.max.y<yref+0.6)continue;const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;if(!near(cx,cz))continue;
     const r=Math.min(3,Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2);if(Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)<8)mark(cx-Math.min(r,1.6),cz-Math.min(r,1.6),cx+Math.min(r,1.6),cz+Math.min(r,1.6));else mark(bb.min.x,bb.min.z,bb.max.x,bb.max.z);}}
   else{bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);const w=bb.max.x-bb.min.x,dp=bb.max.z-bb.min.z;
    if(Math.max(w,dp)<40){if(bb.max.y-bb.min.y>=0.8&&bb.max.y>yref+0.6&&near((bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2))mark(bb.min.x,bb.min.z,bb.max.x,bb.max.z);}
    else{const P=g.attributes.position;if(P.count<400000){o.updateMatrixWorld(true);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.y<yref+1.0||!near(v.x,v.z))continue;const k=K(v.x,v.z);occ.add(k);}}}}}
  for(const ch of o.children)walk(ch);};
 scene.updateMatrixWorld(true);if(world)walk(world);
 try{if(S2.on&&S2.ch)for(const c of S2.ch.values()){const P=c.B.P;for(let i=0;i<P.length;i+=3){if(P[i+1]<yref+1.0)continue;if(!near(P[i],P[i+2]))continue;occ.add(K(P[i],P[i+2]));}}}catch(e){}
 TN.occ={occ,K,C};return TN.occ;}
function tnFree(x0,z0,x1,z1){const O=TN.occ;if(!O)return true;for(let x=Math.floor(x0/O.C);x<=Math.floor(x1/O.C);x++)for(let z=Math.floor(z0/O.C);z<=Math.floor(z1/O.C);z++)if(O.occ.has(x+','+z))return false;return true;}
function tnMark(x0,z0,x1,z1){const O=TN.occ;if(!O)return;for(let x=Math.floor(x0/O.C);x<=Math.floor(x1/O.C);x++)for(let z=Math.floor(z0/O.C);z<=Math.floor(z1/O.C);z++)O.occ.add(x+','+z);}
// 路線其他路段（離這個路口 60 m 以外的路點）9 m 內不放；路口附近的路點：離路中心 7.5 m 內不放
function tnClear(J,x,z){for(let i=0;i<pts.length;i+=2){const p=pts[i],dd=(p.x-x)**2+(p.z-z)**2;if(Math.abs(p.s-J.s)>60+J.len){if(dd<9*9)return false;}else if(dd<7.5*7.5)return false;}return true;}
/* ---------- 碰撞盒 ---------- */
function tnReach30(s,d){if(s<-3||s>totalLen+3||Math.abs(d)>30)return false;let w=wallAt(s,d);if(w&&WA.kind==='snow'&&WA.p<0.45)w=false;return !w;}
function tnBox(J,cx,cz,fx,fz,hl,hw,h,src,ck){const lx=fz,lz=-fx;let ok=false,s0=1e9,s1=-1e9;const hint=clamp(Math.round(J.s),0,pts.length-1);
 for(const[a,b]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){const x=cx+fx*hl*a+lx*hw*b,z=cz+fz*hl*a+lz*hw*b,l=locate(x,z,hint);s0=Math.min(s0,l.s);s1=Math.max(s1,l.s);if(tnReach30(l.s,l.d))ok=true;}
 if(!ok)return null;const B=mkOBB(cx,cz,Math.atan2(fx,fz),Math.max(hl,.06),Math.max(hw,.06));B.kind=Math.max(hl,hw)<=.6?'pole':'big';B.r=Math.hypot(hl,hw);B.s0=s0;B.s1=s1;B.h=h;B.tn=src;B.ck=ck;TN.boxes.push(B);return B;}
function tnBoxOn(B){if(TN.world!==world||!world)return false;if(B.tn==='all')return !!(TN.sgn&&TN.sgn.parent===world&&TN.sgn.visible);
 if(B.tn==='own')return !!(TN.hqm&&TN.hqm.parent===world&&TN.hqm.visible);
 if(B.tn==='s2'){if(!S2.grp||S2.grp.parent!==world||S2.world!==world||!S2.grp.visible)return false;for(const m of S2.meshes)if(m.userData.s2&&m.userData.s2.s0===B.ck*S2.CH)return m.visible;return false;}return false;}
/* ---------- A. 標誌、柱、路面標示（所有畫質） ---------- */
function tnSigns(lv,S){const Wv=TN_A,up=1;
 TN.J.forEach((J,ji)=>{const f=gFwd(J.h),l=gLeft(J.h),y=J.y,n=[-f[0],0,-f[1]],nb=[f[0],0,f[1]];
  const plate=(xi,la,w,h,yb,uv)=>{const C=J.P(xi,la),a=[C.x+l[0]*w/2,y+yb,C.z+l[1]*w/2],b=[C.x-l[0]*w/2,y+yb,C.z-l[1]*w/2],c=[b[0],y+yb+h,b[2]],d=[a[0],y+yb+h,a[2]];
   tnQuad(S,a,b,c,d,n,uv);const o=.025,A=[a[0]+f[0]*o,a[1],a[2]+f[1]*o],Bq=[b[0]+f[0]*o,b[1],b[2]+f[1]*o];tnQuad(S,Bq,A,[A[0],c[1],A[2]],[Bq[0],c[1],Bq[2]],nb,tnUV(Wv.BACK));};
  const post=(xi,la,h,r,src)=>{const C=J.P(xi,la);tnCyl(S,C.x,C.z,y-0.3,y+h,r,8,tnUV(Wv.POLE));if(src)tnBox(J,C.x,C.z,f[0],f[1],r,r,h,'all');return C;};
  // 方向牌：路口中心前約 100 m，左側 la＝5.6（路緣外）；位置被佔用就往前後找
  if(ji<2){let gx=J.R-100;for(const dx of[0,-4,4,-8,8,-12]){const a=J.P(J.R-100+dx,4.8),b=J.P(J.R-100+dx,6.4);if(tnFree(Math.min(a.x,b.x)-.4,Math.min(a.z,b.z)-.4,Math.max(a.x,b.x)+.4,Math.max(a.z,b.z)+.4)){gx=J.R-100+dx;break;}}
   const C=J.P(gx,5.6),gp=locate(C.x,C.z,clamp(Math.round(J.s+gx),0,pts.length-1));const xi=gx,la=5.6;
   for(const o of[-.8,.8]){post(xi+.06,la+o,3.85,.05,true);}void gp;plate(xi,la,2.4,1.8,2.0,tnUV(Wv.G[ji]));J.guide={xi,la};TN.dbg.push(['guide',Math.round(J.s+xi),la]);}
  // 沖繩：201-A＋補助「この先50m」（交差点中心前 50 m），遠側兩角紅白視線誘導柱
  if(lv.key==='okinawa'||lv._reg23==='okinawa'){const xi=J.R-50,la=4.9;post(xi+.04,la,2.98,.03,true);plate(xi,la,.85,.85,2.1,tnUV(Wv.DIA));plate(xi,la,.6,.25,1.8,tnUV(Wv.SUB));TN.dbg.push(['w201A',Math.round(J.s+xi),la]);
   for(const sd of[1,-1])for(const q of[5.0,6.6,8.2]){const C=J.P(J.R+4.75,sd*q);tnCyl(S,C.x,C.z,y-0.2,y+1.0,.06,8,tnUV(Wv.RW));tnBox(J,C.x,C.z,f[0],f[1],.06,.06,1.0,'all');}}
  // 路面：斑馬線（路口前）、◇（斑馬線前 30、50 m，左車道）
  const yy=y+.062,x1=Math.min(J.R-4.7,.3),x0=x1-4;
  for(let la=-3.6;la<3.6-0.2;la+=0.9){const a=J.P(x0,la),b=J.P(x1,la),c=J.P(x1,la+.45),d=J.P(x0,la+.45);tnQuad(S,[a.x,yy,a.z],[b.x,yy,b.z],[c.x,yy,c.z],[d.x,yy,d.z],[0,1,0],tnUV(Wv.WH));}
  for(const back of[30,50]){const xc=x0-back,a=J.P(xc-2.5,LANE+.75),b=J.P(xc+2.5,LANE+.75),c=J.P(xc+2.5,LANE-.75),d=J.P(xc-2.5,LANE-.75);
   const ya=posAt(J.s+xc,LANE).y+.062;tnQuad(S,[a.x,ya,a.z],[b.x,ya,b.z],[c.x,ya,c.z],[d.x,ya,d.z],[0,1,0],tnUV(Wv.RH));}});}
/* ---------- B. 街廓（高畫質以上） ---------- */
function tnStreets(lv,G){const s2=!!(S2.on&&S2.ch),oki=lv.key==='okinawa'||lv._reg23==='okinawa',ASP=[.376,.396,.42],SW=[.74,.74,.72],CURB=[.62,.62,.6];let nB=0,nS2=0;
 for(const J of TN.J){const R=rng((J.s*7919+lv.key.length*131)|0),y=J.y,f=gFwd(J.h),l=gLeft(J.h);
  const flat=(xa,la0,xb,la1,yy,col)=>{const a=J.P(xa,la0),b=J.P(xb,la0),c=J.P(xb,la1),d=J.P(xa,la1);tnQuad(G,[a.x,yy,a.z],[b.x,yy,b.z],[c.x,yy,c.z],[d.x,yy,d.z],[0,1,0],tnUV(TN_A.WH),col);};
  const flatS=(la0,xa,la1,xb,yy,col)=>flat(xa,la0,xb,la1,yy,col);
  // 直走支路延長（原本 90 m → 220 m）＋中央虛線
  const xs0=J.R+4.2+90,xs1=J.R+222;let xe=xs0;for(let x=xs0;x<xs1;x+=4){const p=J.P(x+4,0);if(!tnClear(J,p.x,p.z))break;xe=x+4;}
  if(xe>xs0){flat(xs0-.3,-3.85,xe,3.85,y+.045,ASP);for(let x=J.R+5+Math.ceil((xs0-J.R-5)/6)*6;x+3<xe;x+=6)flat(x,-.075,x+3,.075,y+.052,[.94,.95,.96]);}
  const stubEnd=Math.max(J.R+94,xe);
  // 人行道＋路緣石：直走支路兩側、對面支路兩側
  const walk=(t0,t1,along)=>{for(const sd of[1,-1]){for(let t=t0;t<t1;t+=6){const ta=t,tb=Math.min(t+6,t1);let q0,q1;if(along==='S'){q0=J.P(J.R,J.side*ta);q1=J.P(J.R,J.side*tb);}else{q0=J.P(J.R+ta,0);q1=J.P(J.R+tb,0);}
    const mid=along==='S'?J.P(J.R+sd*5.8,J.side*(ta+tb)/2):J.P(J.R+(ta+tb)/2,sd*5.8);if(!tnClear(J,mid.x,mid.z)&&along!=='S'&&t>20)continue;
    if(along==='S'){flatS(J.side*ta,J.R+sd*3.9,J.side*tb,J.R+sd*7.9,y+.14,SW);const a=J.P(J.R+sd*3.9,J.side*ta),b=J.P(J.R+sd*3.9,J.side*tb);tnQuad(G,[a.x,y,a.z],[b.x,y,b.z],[b.x,y+.14,b.z],[a.x,y+.14,a.z],[-l[0]*0+f[0]*-sd,0,f[1]*-sd],tnUV(TN_A.WH),CURB);}
    else{flat(ta,sd*3.9,tb,sd*7.9,y+.14,SW);const a=J.P(ta,sd*3.9),b=J.P(tb,sd*3.9);tnQuad(G,[a.x,y,a.z],[b.x,y,b.z],[b.x,y+.14,b.z],[a.x,y+.14,a.z],[-l[0]*sd,0,-l[1]*sd],tnUV(TN_A.WH),CURB);}}}};
  walk(4.6,stubEnd-J.R,'X');walk(4.6,60,'S');
  // 支路兩側的地面（原本這裡是路線地形以外：沖繩是 6 m 下面的大地面，從路口直看像斷崖／天邊）＋外緣往下的裙邊
  const GR=oki?[.42,.46,.33]:[.6,.6,.57],SK=[.36,.38,.3],yl=y+.012,skirt=(a,b)=>{const n=[b.z-a.z,0,-(b.x-a.x)],L2=Math.hypot(n[0],n[2])||1;tnQuad(G,[a.x,y-7,a.z],[b.x,y-7,b.z],[b.x,yl,b.z],[a.x,yl,a.z],[n[0]/L2,0,n[2]/L2],tnUV(TN_A.WH),SK);};
  for(const sd of[1,-1]){flat(J.R+4.6,sd*7.9,stubEnd+22,sd*32,yl,GR);skirt(J.P(J.R+4.6,sd*32),J.P(stubEnd+22,sd*32));
   flatS(J.side*4.6,J.R+sd*7.9,J.side*76,J.R+sd*32,yl,GR);skirt(J.P(J.R+sd*32,J.side*4.6),J.P(J.R+sd*32,J.side*76));}
  flat(J.R+4.6+90,-7.9,stubEnd+22,7.9,y+.03,GR);skirt(J.P(stubEnd+22,-32),J.P(stubEnd+22,32));flat(J.R-32,J.side*60.5,J.R+32,J.side*76,yl,GR);skirt(J.P(J.R-32,J.side*76),J.P(J.R+32,J.side*76));
  // 房子：四個方向兩側各一排
  const arms=[{u:[1,0],t0:7.8,t1:stubEnd-J.R+2},{u:[0,J.side],t0:7.8,t1:62},{u:[0,-J.side],t0:7.8,t1:38},{u:[-1,0],t0:7.8,t1:36}];
  const place=(cxi,cla,uxi,ula,w,dp,front,fl,kindOv)=>{const nxi=-ula,nla=uxi;   // 房子的 X 沿著道路（u），Z 朝道路
   const P0=J.P(cxi,cla),zl=J.W(-front[0],-front[1]),xl=[zl[1],-zl[0]],hw=w/2,hd=dp/2,cs=[[1,1],[1,-1],[-1,1],[-1,-1],[0,0]];
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[a,b]of cs){const x=P0.x+xl[0]*hw*a+zl[0]*hd*b,z=P0.z+xl[1]*hw*a+zl[1]*hd*b;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);if(!tnClear(J,x,z))return false;}
   if(!tnFree(x0-.4,z0-.4,x1+.4,z1+.4))return false;void nxi;void nla;
   const yb=y;const T=a=>[P0.x+a[0]*xl[0]+a[2]*zl[0],yb+a[1],P0.z+a[0]*xl[1]+a[2]*zl[1]];
   let kind=kindOv;if(!kind){const r=R();kind=oki?(r<.42?'oki':r<.8?'flat':'shop'):(r<.4?'jp':r<.72?'apart':'shop');}
   const flr=kind==='oki'?1:fl;
   if(s2){s2House(s2Chunk(J.s),T,s2Rng({x:P0.x,z:P0.z}),kind,w,dp,flr,{yard:0,oki});nS2++;}else{tnBlock(G,T,R,w,dp,Math.max(2,flr),kind==='shop');nB++;}
   {const e=1.4,q=(a,b)=>T([a,0,b]),c=[q(-hw-e,-hd-3),q(hw+e,-hd-3),q(hw+e,hd+1.2),q(-hw-e,hd+1.2)];for(const v of c)v[1]=y+.012;tnQuad(G,c[0],c[1],c[2],c[3],[0,1,0],tnUV(TN_A.WH),oki?[.66,.64,.58]:[.62,.62,.6]);}
   tnMark(x0,z0,x1,z1);const hb=tnBox(J,P0.x,P0.z,xl[0],xl[1],hw-.05,hd-.05,flr*2.9,s2?'s2':'own',Math.floor(J.s/S2.CH));TN.dbg.push(['house',kind,+P0.x.toFixed(1),+P0.z.toFixed(1),w|0,dp|0,hb?1:0]);return true;};
  for(const A of arms)for(const sd of[1,-1]){const nl=[-A.u[1]*sd,A.u[0]*sd];let t=A.t0;
   while(t<A.t1-6){const w=7+R()*5,dp=8+R()*4,fr=8.1+R()*1.2,fl=2+(R()<.4?1:0);const tc=t+w/2;if(tc+w/2>A.t1){break;}
    const cxi=J.R+A.u[0]*tc+nl[0]*(fr+dp/2),cla=A.u[1]*tc+nl[1]*(fr+dp/2);
    if(place(cxi,cla,A.u[0],A.u[1],w,dp,nl,fl))t+=w+.8+R()*2.2;else t+=2.5;}}
  // 盡頭：直走支路、對面支路各一排擋住視線
  for(let o=-14;o<=14;o+=9.5)place(stubEnd+6+5,o,0,1,9,10,[1,0],3);
  for(let o=-10;o<=10;o+=9.5)place(J.R+o,J.side*(62+6),1,0,9,10,[0,J.side],2);}
 TN.stats=Object.assign(TN.stats||{},{houses:nB,s2houses:nS2});}
// 自己的簡單樓房（沒有 STREET2 的關卡）：牆＝圖集立面一格一層一開間，平屋頂＋女兒牆
function tnBlock(G,T,R,w,dp,fl,shop){const fh=2.9,H=fl*fh+.5,hw=w/2,hd=dp/2,tints=[[1,1,1],[.95,.93,.88],[.86,.88,.9],[.93,.9,.84],[.8,.78,.74]],tc=tints[Math.floor(R()*tints.length)];
 const face=(ax,az,bx,bz,nx,nz,len)=>{const nb=Math.max(1,Math.round(len/3.2));for(let f2=0;f2<fl;f2++)for(let i=0;i<nb;i++){const t0=i/nb,t1=(i+1)/nb,y0=f2*fh,y1=y0+fh;
   const p=(t,yy)=>T([ax+(bx-ax)*t,yy,az+(bz-az)*t]);const uv=tnUV(shop&&f2===0?TN_A.FACS:TN_A.FAC),q=T([nx,0,nz]),o=T([0,0,0]),n=[q[0]-o[0],0,q[2]-o[2]];
   tnQuad(G,p(t0,y0),p(t1,y0),p(t1,y1),p(t0,y1),n,uv,tc);}
  const o=T([0,0,0]),q=T([nx,0,nz]),n=[q[0]-o[0],0,q[2]-o[2]];tnQuad(G,T([ax,fl*fh,az]),T([bx,fl*fh,bz]),T([bx,H,bz]),T([ax,H,az]),n,tnUV(TN_A.WH),[tc[0]*.92,tc[1]*.92,tc[2]*.92]);
  tnQuad(G,T([ax,-1.2,az]),T([bx,-1.2,bz]),T([bx,0,bz]),T([ax,0,az]),n,tnUV(TN_A.WH),[.55,.55,.53]);};
 face(-hw,hd,hw,hd,0,1,w);face(hw,-hd,-hw,-hd,0,-1,w);face(hw,hd,hw,-hd,1,0,dp);face(-hw,-hd,-hw,hd,-1,0,dp);
 tnQuad(G,T([-hw,H-.3,-hd]),T([hw,H-.3,-hd]),T([hw,H-.3,hd]),T([-hw,H-.3,hd]),[0,1,0],tnUV(TN_A.ROOF),[1,1,1]);}
/* ---------- 建關 ---------- */
function tnClearAll(){for(const k of['sgn','hqm']){const m=TN[k];if(m){if(m.parent)m.parent.remove(m);m.geometry.dispose();}TN[k]=null;}TN.boxes.length=0;TN.bk.clear();TN.J=[];TN.stats=null;TN.occ=null;TN.dbg.length=0;TN.world=null;}
function tnMat(){if(TN.mat)return TN.mat;TN.mat=new THREE.MeshLambertMaterial({map:TN.tex,vertexColors:true,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});TN.mat.userData.shared=true;return TN.mat;}
function tnBuild(lv){tnClearAll();TN.lv=lv;if(!lv||!world||!pts||pts.length<20)return;TN.J=tnJunctions(lv);if(!TN.J.length)return;const t0=performance.now();TN.world=world;TN.said={};
 tnNR(()=>{if(TN.tex)TN.tex.dispose();TN.tex=tnAtlas(lv);if(TN.mat){TN.mat.map=TN.tex;TN.mat.needsUpdate=true;}const mat=tnMat();tnOcc(TN.J);
  const S=tnBuf();tnSigns(lv,S);if(S.P.length){const m=new THREE.Mesh(tnGeo(S),mat);m.userData.tn=1;m.userData.g8=true;m.receiveShadow=true;m.renderOrder=1;world.add(m);TN.sgn=m;}
  if(hqLevel()>=1){const G=tnBuf();tnStreets(lv,G);if(G.P.length){const m=new THREE.Mesh(tnGeo(G),mat);m.userData.tn=1;m.userData.g8=true;m.receiveShadow=true;world.add(m);TN.hqm=m;}}});
 for(const B of TN.boxes){for(let k=Math.floor((B.s0-2)/10);k<=Math.floor((B.s1+2)/10);k++){let a=TN.bk.get(k);if(!a)TN.bk.set(k,a=[]);a.push(B);}}
 TN.stats=Object.assign(TN.stats||{},{J:TN.J.length,boxes:TN.boxes.length,tris:Math.round(((TN.sgn?TN.sgn.geometry.attributes.position.count:0)+(TN.hqm?TN.hqm.geometry.attributes.position.count:0))/3),ms:+(performance.now()-t0).toFixed(1),lvl:hqLevel()});}
/* ---------- 每幀：顯示、提示卡、教練 ---------- */
function tnFrame(){if(TN.world!==world){if(TN.el)TN.el.hidden=true;return;}if(TN.hqm){const v=hqLevel()>=1;if(TN.hqm.visible!==v)TN.hqm.visible=v;}tnHud();}
function tnNext(){const s=sim.s;for(const J of TN.J)if(s<J.s+1.5&&J.s-s<=220)return J;return null;}
function tnHudEl(){if(TN.el)return TN.el;const e=document.createElement('div');e.id='tnTurn';e.className='tn-turn';e.hidden=true;e.setAttribute('aria-hidden','true');
 e.innerHTML='<svg viewBox="0 0 40 40" width="34" height="34"><path class="tn-a" d="" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path class="tn-h" d="" fill="#fff"/></svg><div class="tn-tx"><b class="tn-d"></b><span class="tn-n"></span></div>';
 (document.getElementById('hud')||document.body).appendChild(e);const st=document.createElement('style');
 st.textContent='.tn-turn{position:fixed;z-index:30;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:12px;background:rgba(12,40,92,.86);border:1.5px solid rgba(255,255,255,.85);color:#fff;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.3);font-family:"Barlow Condensed","Noto Sans TC",sans-serif;line-height:1.05}.tn-turn[hidden]{display:none}.tn-tx{display:flex;flex-direction:column}.tn-d{font-size:22px;font-weight:700}.tn-n{font-size:12px;font-weight:600;opacity:.95;max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
 document.head.appendChild(st);TN.el=e;return e;}
function tnHudPos(e){const ref=document.getElementById('tGear');let top=118,right=12;try{const sa=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0;void sa;
  const cand=[...document.querySelectorAll('#hud *')].filter(x=>x.offsetParent&&/^(R|D|B)$/.test((x.textContent||'').trim()));if(cand.length){let b=0,r=0;for(const x of cand){const rc=x.getBoundingClientRect();if(rc.top<innerHeight*.4&&rc.left>innerWidth*.45){b=Math.max(b,rc.bottom);r=Math.max(r,rc.right);}}if(b){top=b+8;right=Math.max(8,innerWidth-r);}}}catch(e2){}void ref;
 e.style.top=top+'px';e.style.right=right+'px';}
function tnHud(){const J=(state==='run'&&L&&TN.J.length&&!(typeof GR!=='undefined'&&GR.on)&&!guide.demo)?tnNext():null;let show=!!J;
 try{if(show&&typeof N1V!=='undefined'&&N1V.hudOn&&VIEW.cockpit)show=false;}catch(e){}
 if(J&&state==='run'&&!guide.demo&&!guide.quiet&&!TN.said[J.s]&&sim.s>J.s-118&&sim.s<J.s-70){const t=J.dir>0?TN_SAY.R:TN_SAY.L;coach(t,'info',3.2,2);if(coachText===t)TN.said[J.s]=1;}   // 別的提示正在顯示時，這一區間內下一幀再試
 if(!show){if(TN.el&&!TN.el.hidden)TN.el.hidden=true;TN.lastNx='';return;}
 const e=tnHudEl(),en=typeof n1EN==='function'&&n1EN(),dist=Math.max(0,Math.round((J.s-sim.s)/10)*10),nm=en?J.dest.T[1]:J.dest.T[0],key=J.s+'|'+dist+'|'+en;
 if(key!==TN.lastNx){TN.lastNx=key;const r=J.dir>0;e.querySelector('.tn-a').setAttribute('d',r?'M13 36 V18 H28':'M27 36 V18 H12');e.querySelector('.tn-h').setAttribute('d',r?'M27 10 L37 18 L27 26 Z':'M13 10 L3 18 L13 26 Z');
  e.querySelector('.tn-d').textContent=dist<10?(en?'Now':'現在'):dist+' m';e.querySelector('.tn-n').textContent=(en?(r?'Turn right':'Turn left'):(r?'右轉':'左轉'))+' · '+nm;tnHudPos(e);}
 if(e.hidden){e.hidden=false;tnHudPos(e);}}
/* ---------- 掛勾 ---------- */
queueMicrotask(()=>queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{tnBuild(lv);}catch(e){__elog(e,'1.3 turn');console.error(e);try{tnClearAll();}catch(e2){}}return r;};
 const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{tnFrame();}catch(e){if(!TN.err){TN.err=1;__elog(e,'1.3 turn frame');}}return r;};}));
{const _sr=startRun;startRun=function(){TN.said={};TN.lastNx='';return _sr.apply(this,arguments);};}
{const _sb=n5StatBuild;n5StatBuild=function(){const a=TN.sgn,b=TN.hqm,va=a&&a.visible,vb=b&&b.visible;if(a)a.visible=false;if(b)b.visible=false;try{return _sb.apply(this,arguments);}finally{if(a)a.visible=va;if(b)b.visible=vb;}};}
{const _sn=n5StatNear;n5StatNear=function(cb){_sn.apply(this,arguments);if(!TN.bk.size||TN.world!==world)return;const k0=Math.floor((sim.s-7)/10),k1=Math.floor((sim.s+7)/10),c=sim;
  for(let k=k0;k<=k1;k++){const a=TN.bk.get(k);if(!a)continue;for(const B of a){if(B._f===N5.fid)continue;B._f=N5.fid;if(!tnBoxOn(B))continue;const dx=B.x-c.x,dz=B.z-c.z,r=B.r+3;if(dx*dx+dz*dz>r*r)continue;cb(B);}}};}
try{Object.assign(window.__dojo||{},{TN,tnBuild,tnBoxOn});}catch(e){}
/* ===== [1.3-TURN] end ===== */
