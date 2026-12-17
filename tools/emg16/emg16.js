/* ===== [1.6-EMG] 讓緊急車輛、裝雪鏈、事故處理（使用者 2026-12-17 核准：全部照建議） =====
   ① 緊急車輛重做：救護車（白色高頂、紅條紋、紅燈條、「救急」）、消防車（紅色、白條、梯子、「消防」）、新增警車（上白下黑、「警察」）。
      只有一般文字，沒有真實機關徽章；車牌是一般白牌（不用租車「わ」）。靜態零件依材質合併（每台約 10 個 draw call），燈條左右交替閃；
      高畫質以上多一層紅色光暈（Sprite）。碰撞框＝userData.dims＝模型外形。新材質在簡報頁預熱（[1.4.1-WARM] 的 WARM_LIST）。
   ② 三種出現方式（照道路交通法第 40 條）：後方接近（rear）、前方路口（inter：路口附近不要進路口，停止線前靠左停）、對向接近（onc）。
      無限路每趟 0～1 次（原本的事件換成三種之一）；京都・嵐山、箱根（key 'hakone'，另一個代理在做，先留接點）各固定 1 次。
      車流讓行沿用原本的車流邏輯（v23 trafficTick 的「G23.amb 前方 160 m 內的對向車減速靠左」、v24 跟車防護的 'amb' 項目）；
      對向接近時用一個代理項目（_proxy）放在救護車前方，讓同一套邏輯處理它前面的對向車。救護車走 d＝−0.6（中線附近），
      跟靠左讓行的對向車（d −2.6）、車道中央的玩家（d 1.5）都不重疊。
      判定：路口外「靠左（d ≥ 1.75）＋時速 20 以下」＝讓行；路口：救護車接近時開進路口、或停在路口裡＝違規（違規代碼沿用 amb23）。
   ③ 雪鏈：山路大雪（mtnsnow）s 250 左側開一個「チェーン着脱場」（用 [1.5-SNOWGAP] 的店家開口：雪牆斷開、停車場剷平、碰撞照看得到的雪）。
      「この先 チェーン規制」電光看板 → 開進着脱場停好 → 7 步點卡片（驅動輪跟著選的車）→ 放行；沒裝就開進規制區＝違規、不給 A；
      裝好後超過時速 30 教練提醒、結果頁列出。示範（教練開）不做這段。
   ④ 事故處理練習（點卡片排順序）：一般道路（免費）、高速公路（完整版）；入口在交通規則大補帖「事故處理流程」章、和撞車後的結果頁按鈕。
      結果頁說明 NOC（營業損失）。查證：道交法 40／72 條、國交省チェーン規制、NEXCO 事故處理、租車補償條款（不寫公司名稱）。
   測試 tools/suites/temg16.js；測試掛勾 window.__dojo.emg16。 */
const EMG={err:0,routes:['kyoto','hakone'],ui:null,ch:null,crashed:false,lines:[],CH:250,mats:null,tex:null,warm:null,stat:{built:0}};
function emgLog(e,w){if(EMG.err++<6){console.warn('[1.6-EMG]',w,e);try{__elog(e,'emg16 '+w);}catch(_){}}}
const EMG_VN={amb:'救護車',fire:'消防車',pol:'警車'};

/* ---------- ① 車輛模型 ---------- */
function emgMats(){if(EMG.mats)return EMG.mats;const L=(c,o)=>{const m=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));m.userData.shared=true;return m;},B=(c,o)=>{const m=new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));m.userData.shared=true;return m;};
 const M={white:L(0xf2f2ef),red:L(0xd0201a),fire:L(0xc4161a),black:L(0x141619),glass:L(0x1d2731),metal:L(0x9aa0a6),tire:L(0x1a1b1d),dark:L(0x2a2d31),barBase:L(0x5c0f0b),tail:L(0x8e1510),
  lit:B(0xe8120c),head:B(0xfff1c8),amber:B(0xffa21a)};
 const t=emgAtlas();M.decal=L(0xffffff,{map:t,transparent:true,alphaTest:.35,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});M.decal.userData.shared=true;
 const halo=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,90,70,1)');r.addColorStop(.35,'rgba(255,40,20,.55)');r.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
 M.halo=new THREE.SpriteMaterial({map:halo,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});M.halo.userData.shared=true;
 return EMG.mats=M;}
// 貼花圖集 512×256：每格 128×64（文字、車牌）。uv 用格子編號
const EMG_CELL={kyu:[0,0],shobo:[1,0],keisatsu:[2,0],plate:[3,0],kyuR:[0,1],k119:[1,1],police:[2,1]};
function emgAtlas(){if(EMG.tex)return EMG.tex;EMG.tex=canvasTex(512,256,(g)=>{g.clearRect(0,0,512,256);const F='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';
  const cell=(k,fn)=>{const[x,y]=EMG_CELL[k];g.save();g.translate(x*128,y*128);g.beginPath();g.rect(0,0,128,128);g.clip();fn();g.restore();};
  const word=(t,col,sz,y)=>{g.fillStyle=col;g.font='900 '+sz+'px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,y||64);};
  cell('kyu',()=>word('救急','#d0201a',52));
  cell('shobo',()=>word('消防','#ffffff',52));
  cell('keisatsu',()=>word('警察','#141619',52));
  cell('plate',()=>{g.fillStyle='#f6f6f0';g.fillRect(4,30,120,64);g.strokeStyle='#1d6b3a';g.lineWidth=4;g.strokeRect(6,32,116,60);g.fillStyle='#1d6b3a';g.font='700 15px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText('練馬 800',64,46);g.font='800 30px '+F;g.fillText('さ 11-9',66,74);});
  cell('kyuR',()=>{g.translate(128,0);g.scale(-1,1);word('救急','#d0201a',52);});
  cell('k119',()=>word('119','#d0201a',50));
  cell('police',()=>{g.fillStyle='#141619';g.font='800 34px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText('POLICE',64,64);});});
 return EMG.tex;}
// 零件清單 → 依材質合併
function emgP(list,mat,geo,x,y,z,ry){if(ry)geo.rotateY(ry);geo.translate(x||0,y||0,z||0);list.push([mat,geo]);return geo;}
function emgBox(list,mat,w,h,d,x,y,z){return emgP(list,mat,new THREE.BoxGeometry(w,h,d),x,y,z);}
// 側面輪廓（z 往前、y 往上）往 x 方向擠出寬度 w，置中
function emgProf(list,mat,pts,w,x0){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);sh.closePath();
 const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:2});g.rotateY(-Math.PI/2);g.translate((x0||0)+w/2,0,0);list.push([mat,g]);return g;}
// 貼花：格子 cell、寬 w 高 h，放在 (x,y,z)，朝向 face（'L' +x、'R' −x、'F' +z、'B' −z）
function emgDecal(list,cell,w,h,x,y,z,face,frac){const g=new THREE.PlaneGeometry(w,h),[cx,cy]=EMG_CELL[cell],f=frac||[0,0,1,1],uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,(cx*128+(f[0]+(f[2]-f[0])*u)*128)/512,1-(cy*128+(1-(f[1]+(f[3]-f[1])*v))*128)/256);}
 const ry=face==='L'?Math.PI/2:face==='R'?-Math.PI/2:face==='B'?Math.PI:0;return emgP(list,emgMats().decal,g,x,y,z,ry);}
function emgMerge(list){const by=new Map();for(const[m,g]of list){let a=by.get(m);if(!a)by.set(m,a=[]);a.push(g.index?g.toNonIndexed():g);}
 const out=[];for(const[m,gs]of by){let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const g of gs){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array.subarray(0,c*2),o*2);o+=c;g.dispose();}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.computeBoundingSphere();
  const me=new THREE.Mesh(G,m);me.castShadow=m!==emgMats().decal&&!(m.isMeshBasicMaterial);out.push(me);}return out;}
function emgWheels(list,xs,zs,r,w){for(const z of zs)for(const sx of[-1,1]){const t=new THREE.CylinderGeometry(r,r,w,14);t.rotateZ(Math.PI/2);emgP(list,emgMats().tire,t,sx*xs,r,z);
  const h=new THREE.CylinderGeometry(r*.55,r*.55,w+.02,10);h.rotateZ(Math.PI/2);emgP(list,emgMats().metal,h,sx*xs,r,z);}}
// 燈條：底座＋左右兩組亮燈（交替閃），亮燈另成兩個 mesh；光暈 Sprite（高畫質以上才顯示）
function emgBar(grp,base,list,w,y,z,extraA,extraB){const M=emgMats();emgBox(base,M.barBase,w,.13,.3,0,y,z);
 const A=[],Bq=[];emgBox(A,M.lit,w*.46,.14,.31,-w*.26,y+.005,z);emgBox(Bq,M.lit,w*.46,.14,.31,w*.26,y+.005,z);for(const f of extraA||[])f(A);for(const f of extraB||[])f(Bq);
 const la=emgMerge(A)[0],lb=emgMerge(Bq)[0];grp.add(la,lb);const ha=new THREE.Sprite(M.halo),hb=new THREE.Sprite(M.halo);ha.scale.set(1.1,1.1,1);hb.scale.set(1.1,1.1,1);ha.position.set(-w*.26,y+.05,z+.1);hb.position.set(w*.26,y+.05,z+.1);
 la.add(ha);lb.add(hb);ha.position.sub(la.position);hb.position.sub(lb.position);grp.userData.litA=la;grp.userData.litB=lb;grp.userData.halos=[ha,hb];}
/* 車身用遊戲本身的參數化車殼（buildCarGen：側面斷面＋車頂斷面 loft、門縫、車窗、燈、後照鏡；高畫質加 hqParts 零件），
   跟玩家租的車同一套做法；標準畫質用 lod 版（斷面較少）。緊急車輛的配件（燈條底座、條紋、梯子、器材櫃…）寫在 details 裡，
   會閃的燈另外兩個 mesh（左右交替）。原點在車身長度中點（碰撞框置中）。 */
function emgSideX(S,hs,belt,y,z){const yb=belt(z),SH=S.sh,t=[[yb-.008,SH[0]],[yb-.035,SH[1]],...S.SIDE.filter(q=>q[0]<yb-.04)];let f=t[t.length-1][1];
 if(y>=t[0][0])f=t[0][1];else for(let i=0;i<t.length-1;i++)if(y>=t[i+1][0]){const k=(y-t[i+1][0])/(t[i][0]-t[i+1][0]);f=lerp(t[i+1][1],t[i][1],k);break;}return f*hs(z);}
function emgArchY(S,z){let y=0;for(const zc of[S.axF,S.axR]){const d=z-zc,R=(S.arR||S.rW*1.23)+.015;if(Math.abs(d)<R)y=Math.max(y,S.rW+Math.sqrt(R*R-d*d));}return y;}
// 車身側面的貼皮（條紋、雙色）：沿 z 每 dz 一格、y 分 ny 列，照車身斷面往外 off
function emgStrip(c,buf,y0,y1,z0,z1,off,col,dz,ny){const {S,hs,belt}=c;dz=dz||.08;ny=ny||2;
 for(const sx of[1,-1])for(let z=z0;z<z1-1e-6;z+=dz){const za=z,zb=Math.min(z1,z+dz);
  for(let j=0;j<ny;j++){const ya=lerp(y0,y1,j/ny),yb=lerp(y0,y1,(j+1)/ny);const A=Math.max(ya,emgArchY(S,za)+.01),B=Math.max(ya,emgArchY(S,zb)+.01);if(A>=yb||B>=yb)continue;
   const P=(y,z)=>[sx*(emgSideX(S,hs,belt,y,z)+off),y,z];buf.quad(P(A,za),P(A,zb),P(yb,za),P(yb,zb),col,[sx,0,0]);}}}
// 圓角方塊（斷面 loft）：器材櫃、冷氣機、踏階
function emgRBox(buf,x0,x1,y0,y1,z0,z1,r,col){const n=4,ring=(z,k)=>{const o=[],cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2*k,hy=(y1-y0)/2*k,rr=Math.min(r,hx,hy);
  const C=[[cx+hx-rr,cy+hy-rr,0],[cx-hx+rr,cy+hy-rr,Math.PI/2],[cx-hx+rr,cy-hy+rr,Math.PI],[cx+hx-rr,cy-hy+rr,Math.PI*1.5]];
  for(const[qx,qy,a0]of C)for(let i=0;i<=n;i++){const a=a0+i/n*Math.PI/2;o.push([qx+Math.cos(a)*rr,qy+Math.sin(a)*rr,z,col,0]);}return o;};
 const e=Math.min(r,(z1-z0)/2);CM.loft([ring(z0,.001),ring(z0,.94),ring(z0+e*.35,.985),ring(z0+e,1),ring(z1-e,1),ring(z1-e*.35,.985),ring(z1,.94),ring(z1,.001)],true,[buf]);}
const EMG_SPECS={
 // 高規格救急車（原創比例）：長 5.65、寬 1.89、高 2.52；高頂車廂、圓潤車頭
 amb16:{wid:1.89,ht:2.52,ZF:2.52,ZR:-3.13,axF:1.55,axR:-1.78,rW:.35,arR:.42,trk:.83,tw:.215,H0:.94,
  cF:[.34,.14],cR:[.16,.07],sh:[.965,.985],top:[.45,.78,.9],xbF:.935,
  sill:z=>.44+.03*CM.ss(-2.85,-3.13,z)+.03*CM.ss(2.3,2.52,z),yF:.2,
  belt:z=>z>2.0?1.13-.09*Math.pow((z-2.0)/.52,1.2):1.13,
  warp:(y,z)=>{let d=0;if(z>2.05){const t=CM.ss(2.05,2.52,z);d-=t*(.1*Math.pow(CM.cl((y-.88)/.25,0,1),1.3)+.045*CM.cl((.45-y)/.13,0,1));}
   if(z<-2.9){const t=CM.ss(-2.9,-3.13,z);d+=t*(.02*CM.cl((.55-y)/.2,0,1));}return d;},
  SIDE:[[1.05,.998],[.85,1],[.65,1],[.52,.99]],cladY:()=>0,cladCol:'PAINT',cy:.95,darkF:.4,darkR:.5,
  doorZ:[2.0,1.02,-.08],rail:null,zx:[],
  zRf:1.52,zRr:-3.0,
  yRoof:z=>{if(z>=1.52){const t=CM.cl((2.05-z)/.53,0,1);return 1.19+(2.02-1.19)*(1-Math.pow(1-t,1.25));}
   if(z>=1.0){const u=(1.52-z)/.52;return 2.02+.48*Math.sin(u*Math.PI/2);}if(z>=-3.0)return 2.5;const t=CM.cl((z+3.12)/.12,0,1);return 1.22+(2.5-1.22)*(1-Math.pow(1-t,3));},
  gz:[-3.12,-3.105,-3.07,-3.0,-2.0,-1.0,0,1.0,1.14,1.28,1.42,1.52,1.7,1.88,2.05],
  xr:z=>.875-.03*CM.ss(-2.7,-3.1,z)-.05*CM.ss(1.3,2.05,z),
  bands:[[.92,1.02,'b'],[1.02,2.05,'g'],[-1.05,-.25,'g']],gTop:.42,
  wsW:.885,blW:.78,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'PAINT',
  mir:1.9,mirY:.03,plF:.45,plR:.62,tailY:.82,tailX:.83,hoodZ:2.2,hoodTilt:.25,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd,faceZ,crY}=c,RED=CM.lin(0xc8161b),GRY=CM.lin(0xc9cdd2),BLK=C.BLK;
   CARX.grille(c,()=>.5,.66,.9,3,CM.lin(0x15171a));
   ribbon(body,1,.8,1.02,onEnd(.58,.15),.003,BLK);ribbon(headB,1,.82,1.0,onEnd(.6,.13),.007,C.WHT);                 // 大燈組
   patch(body,1,K(-.92),K(.92),.32,.55,.004,C.DARK,1);                                                                   // 前保桿
   emgStrip(c,body,.97,1.1,-2.98,2.2,.004,RED,.2,1);emgStrip(c,body,.88,.915,-2.98,2.22,.004,RED,.2,1);               // 紅色反光條
   ribbon(body,1,.97,1.04,onEnd(.62,.32),.008,RED);ribbon(body,-1,.97,1.1,onEnd(0,.16),.008,RED);
   ribbon(body,-1,.6,1.0,onEnd(.7,.06),.003,BLK);ribbon(lampB,-1,.62,.98,onEnd(.72,.05),.007,C.WHT);                  // 後燈（直立）
   patch(body,-1,K(-.006),K(.006),.5,2.38,.006,BLK,4);for(const s of[1,-1])patch(body,-1,K(s*.08),K(s*.2),1.05,1.1,.008,GRY,1);   // 後門縫、門把
   patch(glassB,-1,K(-.72),K(-.06),1.35,2.05,.006,C.GLS,4);patch(glassB,-1,K(.06),K(.72),1.35,2.05,.006,C.GLS,4);      // 後門窗
   body.geo(CM.box([0,.42,-3.12],[0,.42,-3.3],1.2,.06),CM.lin(0x2a2d31));   // 後踏階
   emgRBox(body,-.55,.55,2.5,2.66,-2.15,-1.1,.05,CM.paint(.93));for(let i=0;i<5;i++)body.geo(CM.box([-.4,2.665,-1.98+i*.2],[.4,2.665,-1.93+i*.2],.8,.012),CM.lin(0x7c8288));   // 車頂冷氣
   body.geo(CM.box([0,2.52,.95],[0,2.52,1.33],1.3,.05),CM.lin(0x24272b));                                              // 燈條底座（前）
   for(const s of[1,-1]){body.geo(CM.box([s*.62,2.52,-2.92],[s*.62,2.52,-3.06],.34,.04),CM.lin(0x24272b));             // 後燈底座
    body.geo(CM.box([s*.93,2.28,1.12],[s*.93,2.28,.92],.05,.14),CM.lin(0x24272b));body.geo(CM.box([s*.93,2.28,-2.78],[s*.93,2.28,-2.98],.05,.14),CM.lin(0x24272b));}}},   // 側面警示燈底座
 // 警車（原創轎車）：長 4.86、寬 1.80、高 1.46；上白下黑
 pol16:{wid:1.8,ht:1.46,ZF:2.43,ZR:-2.43,axF:1.43,axR:-1.4,rW:.335,arR:.4,trk:.775,tw:.205,H0:.895,
  cF:[.52,.22],cR:[.36,.16],sh:[.93,.955],top:[.4,.72,.86],xbF:.87,
  sill:z=>.33+.04*CM.ss(-2.1,-2.43,z)+.03*CM.ss(2.05,2.43,z),yF:.17,
  belt:z=>z>1.05?.93-.17*Math.pow((z-1.05)/1.38,1.35):z<-1.5?.955+.015*CM.ss(-1.5,-2.35,z):.93+.025*CM.ss(1.05,-1.5,z),
  warp:(y,z)=>{let d=0;if(z>1.7){const t=CM.ss(1.7,2.43,z);d-=t*(.16*Math.pow(CM.cl((y-.45)/.3,0,1),1.4)+.06*CM.cl((.32-y)/.12,0,1));}
   if(z<-2.0){const t=CM.ss(-2.0,-2.43,z);d+=t*(.1*CM.cl((.5-y)/.22,0,1)+.05*Math.pow(CM.cl((y-.75)/.22,0,1),1.3));}return d;},
  SIDE:[[.86,.985],[.74,1],[.6,.998],[.48,.985],[.4,.965]],cladY:()=>.38,cladCol:'BLK',cy:.6,darkF:.4,darkR:.42,
  doorZ:[1.02,-.06,-1.05],rail:null,zx:[-2.2,-2.0,1.8,2.0],
  zRf:.2,zRr:-.85,
  yRoof:z=>{if(z>=.2){const t=CM.cl((1.05-z)/.85,0,1);return .95+(1.45-.95)*(1-Math.pow(1-t,1.4));}if(z>=-.85){const u=(.2-z)/1.05;return 1.45+.012*Math.sin(Math.PI*u)-.012*u;}
   const t=CM.cl((z+1.58)/.73,0,1);return .99+(1.438-.99)*(1-Math.pow(1-t,1.6));},
  gz:[-1.58,-1.555,-1.51,-1.44,-1.34,-1.2,-1.05,-.85,-.5,-.2,.05,.2,.35,.5,.65,.8,.95,1.05],
  xr:z=>.66-.07*CM.ss(-.85,-1.58,z)+.02*CM.ss(.2,1.05,z),
  bands:[[-.1,-.02,'b'],[-1.4,-1.12,'b'],[-1.12,.95,'g']],wsW:.885,blW:.885,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
  mir:.92,mirY:-.01,plF:.4,plR:.66,tailY:.86,tailX:.7,hoodZ:1.65,hoodTilt:.1,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd,faceZ}=c,BK=CM.lin(0x111316);
   emgStrip(c,body,.37,.64,-2.1,2.1,.006,BK,.07,3);for(let i=0;i<4;i++){const y0=.37+i*.0675,y1=y0+.0675;ribbon(body,1,y0,y1,onEnd(0,.34),.006,BK);ribbon(body,-1,y0,y1,onEnd(0,.34),.006,BK);}   // 下半部黑色
   patch(glassB,1,...sym(y=>lerp(.42,.36,(y-.42)/.2)),.42,.62,.008,CM.lin(0x15171a),3);                                  // 前格柵
   for(let i=0;i<3;i++)patch(glassB,1,...sym(()=>.38),.45+i*.055,.462+i*.055,.012,C.CHR,1);
   ribbon(body,1,.64,.72,onEnd(.5,.26),.004,BK);ribbon(headB,1,.655,.705,onEnd(.52,.24),.008,C.WHT);                  // 大燈
   ribbon(body,-1,.76,.86,onEnd(.42,.2),.004,BK);ribbon(lampB,-1,.775,.845,onEnd(.44,.18),.008,C.WHT);                 // 尾燈
   patch(body,-1,K(-.2),K(.2),.56,.74,.004,BK,2);
   {const y=c.crY(0,-.3);body.geo(CM.box([0,y+.02,-.12],[0,y+.02,-.48],1.24,.06),CM.lin(0x24272b));for(const s of[1,-1])body.geo(CM.box([s*.5,y-.01,-.2],[s*.5,y+.01,-.4],.08,.05),CM.lin(0x24272b));}}},   // 燈條底座
 // 消防ポンプ車（原創）：雙排駕駛艙（參數化車殼）＋後段器材櫃（details 裡）；長 6.65、寬 2.0、高 2.7
 fire16:{wid:2.0,ht:2.6,ZF:3.3,ZR:.72,axF:2.42,axR:-2.05,rW:.45,arR:.53,trk:.83,tw:.27,H0:.99,
  cF:[.16,.07],cR:[.03,.02],sh:[.975,.99],top:[.45,.78,.9],xbF:.955,
  sill:z=>.6+.05*CM.ss(3.05,3.3,z),yF:.42,
  belt:z=>z>3.08?1.42-.05*CM.ss(3.08,3.3,z):1.42,
  warp:(y,z)=>{let d=0;if(z>3.0){const t=CM.ss(3.0,3.3,z);d-=t*(.05*CM.cl((y-1.25)/.3,0,1)+.035*CM.cl((.85-y)/.2,0,1));}return d;},
  SIDE:[[1.3,.998],[1.0,1],[.82,1],[.68,.99]],cladY:()=>0,cladCol:'PAINT',cy:1.3,darkF:.72,darkR:.7,
  doorZ:[3.02,2.05,1.02],rail:null,zx:[],
  zRf:2.98,zRr:.8,
  yRoof:z=>{if(z>=2.98){const t=CM.cl((3.24-z)/.26,0,1);return 1.47+(2.5-1.47)*(1-Math.pow(1-t,1.15));}if(z>=.8)return 2.53+.01*Math.sin(Math.PI*(2.98-z)/2.18);const t=CM.cl((z-.72)/.08,0,1);return 1.5+(2.53-1.5)*t;},
  gz:[.72,.725,.735,.75,.77,.8,1.02,1.5,2.0,2.5,2.85,2.98,3.04,3.1,3.16,3.24],
  xr:z=>.95-.035*CM.ss(2.9,3.24,z),
  bands:[[1.98,2.1,'b'],[2.1,3.0,'g'],[1.08,1.98,'g']],gTop:.12,wsW:.9,blW:-1,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'PAINT',
  mir:2.95,mirY:.1,plF:.52,plR:.9,tailY:.95,tailX:.85,hoodZ:3.1,hoodTilt:0,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd}=c,W=CM.lin(0xf2f2f0),SIL=CM.lin(0xb9bfc5),SILD=CM.lin(0x8a9097),BK=CM.lin(0x1d2023),P=CM.paint(1);
   CARX.grille(c,()=>.62,.72,1.12,4,CM.lin(0x15171a));patch(body,1,K(-.98),K(.98),.45,.68,.004,SIL,1);              // 格柵、銀色前保桿
   ribbon(body,1,1.16,1.3,onEnd(.62,.1),.003,BK);ribbon(headB,1,1.18,1.28,onEnd(.64,.08),.007,C.WHT);
   emgStrip(c,body,.92,1.02,.75,3.05,.004,W,.1,1);ribbon(body,1,.92,1.02,onEnd(.66,.3),.004,W);                        // 白色腰線（駕駛艙）
   body.geo(CM.box([0,2.55,2.6],[0,2.55,2.95],1.5,.05),BK);                                                            // 燈條底座
   // 後段器材櫃：圓角、紅色；下緣白線；三格捲門（銀色、橫紋）；下面黑色底盤與後輪擋泥板
   emgRBox(body,-.99,.99,1.0,2.25,-3.3,.7,.06,P);
   for(const sx of[1,-1]){const x=sx*1.0;
    body.quad([x,.9,-3.28],[x,.9,.68],[x,1.0,-3.28],[x,1.0,.68],W,[sx,0,0]);
    for(const[z0,z1]of[[-3.15,-1.95],[-1.85,-.65],[-.55,.55]]){body.quad([x+sx*.004,1.1,z0],[x+sx*.004,1.1,z1],[x+sx*.004,2.12,z0],[x+sx*.004,2.12,z1],SIL,[sx,0,0]);
     for(let y=1.14;y<2.1;y+=.07)body.quad([x+sx*.008,y,z0+.02],[x+sx*.008,y,z1-.02],[x+sx*.008,y+.012,z0+.02],[x+sx*.008,y+.012,z1-.02],SILD,[sx,0,0]);
     body.geo(CM.box([x+sx*.02,1.16,(z0+z1)/2-.12],[x+sx*.02,1.16,(z0+z1)/2+.12],.03,.03),BK);}
    body.quad([x*.99,.62,-3.25],[x*.99,.62,-2.62],[x*.99,1.0,-3.25],[x*.99,1.0,-2.62],BK,[sx,0,0]);body.quad([x*.99,.62,-1.48],[x*.99,.62,.7],[x*.99,1.0,-1.48],[x*.99,1.0,.7],BK,[sx,0,0]);
    CM.tube([[x*1.03,.8,-1.35],[x*1.04,.79,-.85],[x*1.04,.79,-.35]],[[.075,.075],[.075,.075],[.075,.075]],10,()=>BK,body);    // 吸水管
    for(const z of[-1.35,-.35])body.geo(CM.cyl([x*1.03,.8,z-.04],[x*1.03,.8,z+.04],.09,.09,10),SIL);
    body.geo(CM.box([x*1.01,.66,-.1],[x*1.01,.66,.55],.12,.04),SIL);}                                                    // 側踏階
   body.quad([-.99,.62,-3.3],[.99,.62,-3.3],[-.99,1.0,-3.3],[.99,1.0,-3.3],BK,[0,0,-1]);
   for(const s of[1,-1]){body.geo(CM.box([s*.78,1.25,-3.3],[s*.78,1.25,-3.34],.18,.32),CM.lin(0x3a0d0b));lampB.geo(CM.T(new THREE.BoxGeometry(.14,.28,.02),s*.78,1.25,-3.345),C.WHT);}
   patch(body,-1,K(-.9),K(.9),.4,.55,.004,BK,1);
   // 車頂：梯子、水帶捲盤、銀色欄杆
   for(const sx of[1,-1]){body.geo(CM.box([sx*.42,2.36,-3.1],[sx*.42,2.36,.55],.06,.06),SIL);for(const z of[-2.8,-1.2,.3])body.geo(CM.box([sx*.42,2.26,z],[sx*.42,2.33,z],.05,.05),SILD);
    body.geo(CM.box([sx*.93,2.33,-3.2],[sx*.93,2.33,.6],.04,.04),SIL);for(const z of[-3.1,-1.9,-.7,.5])body.geo(CM.box([sx*.93,2.25,z],[sx*.93,2.32,z],.035,.035),SIL);}
   for(let i=0;i<12;i++)body.geo(CM.cyl([-.42,2.36,-3.0+i*.3],[.42,2.36,-3.0+i*.3],.018,.018,6),SIL);
   body.geo(CM.cyl([-.36,2.52,-2.7],[.36,2.52,-2.7],.2,.2,16),CM.lin(0xd9cfb6));for(const s of[1,-1])body.geo(CM.cyl([s*.37,2.52,-2.7],[s*.4,2.52,-2.7],.24,.24,16),SILD);
   for(const s of[1,-1])body.geo(CM.box([s*.38,2.25,-2.7],[s*.38,2.3,-2.7],.05,.05),SILD);}},
};
function emgSpecs(){if(EMG.specOk)return;for(const k in EMG_SPECS){CAR_SPECS[k]=EMG_SPECS[k];CAR_SPECS[k+'lo']=Object.assign({},EMG_SPECS[k],{lod:1});}EMG.specOk=true;}
const EMG_TYPE={amb:'amb16',fire:'fire16',pol:'pol16'},EMG_PAINT={amb:0xf4f4f1,fire:0xc8161b,pol:0xf3f3f0};
function emgPlateMat(){if(EMG.plateM)return EMG.plateM;const t=canvasTex(256,128,(g)=>{g.fillStyle='#f4f4ee';g.fillRect(0,0,256,128);g.strokeStyle='#1d6b3a';g.lineWidth=6;g.strokeRect(5,5,246,118);
  g.fillStyle='#1d6b3a';g.textAlign='center';g.textBaseline='middle';g.font='700 30px "Noto Sans CJK JP",sans-serif';g.fillText('練馬 800',128,34);g.font='800 60px "Noto Sans CJK JP",sans-serif';g.fillText('さ 11-9',134,88);});
 const m=new THREE.MeshBasicMaterial({map:t});m.userData.shared=true;return EMG.plateM=m;}
function emgBuild(kind){emgSpecs();const M=emgMats(),hq=hqOn(),type=EMG_TYPE[kind]+'lo',P=carParts(type),SH=carShared(),S=CAR_SPECS[type],D=P.dims;
 if(!P._emgClean){P._emgClean=true;const d=P.body.attributes.dt;if(d){for(let i=0;i<d.count;i++)d.setX(i,d.getX(i)*.25);d.needsUpdate=true;}}
 const grp=new THREE.Group(),inner=new THREE.Group();grp.add(inner);grp.rotation.order='YXZ';
 const tl=new THREE.MeshBasicMaterial({color:0x5a0c0c,vertexColors:true});tl.userData.shared=true;
 inner.add(new THREE.Mesh(P.body,carPaint(EMG_PAINT[kind])),new THREE.Mesh(P.glass,SH.glass),new THREE.Mesh(P.lamp,tl),new THREE.Mesh(P.head,SH.hl),new THREE.Mesh(P.plate,emgPlateMat()));
 const[wR,wL]=SH.wheelGeo[P.seg],sc=P.rW/.338,sxw=P.tw/.208;
 for(const[x,z]of[[P.trk,P.axF],[-P.trk,P.axF],[P.trk,P.axR],[-P.trk,P.axR]]){const piv=new THREE.Group();piv.position.set(x,P.rW,z);const m=new THREE.Mesh(x>0?wR:wL,SH.wheel);m.scale.set(sxw,sc,sc);piv.add(m);inner.add(piv);}
 // 貼花（文字、後車牌）＋會閃的燈
 const L=[];
 const xs=(y,z)=>emgSideXs(S,y,z);
 const A=[],B=[];const lens=(q,w,h,d,x,y,z)=>emgBox(q,M.lit,w,h,d,x,y,z);
 if(kind==='amb'){for(const sx of[1,-1])emgDecal(L,'kyu',.9,.45,sx*(xs(1.55,-2.0)+.012),1.55,-2.0,sx>0?'L':'R');emgDecal(L,'kyuR',.5,.25,0,.66,S.ZF+.02,'F');
  for(let i=0;i<6;i++){const x=-.55+i*.22;lens(i<3?A:B,.17,.12,.3,x,2.6,1.14);}
  for(const s of[1,-1]){lens(s>0?A:B,.26,.09,.1,s*.62,2.58,-2.99);lens(s>0?B:A,.035,.12,.16,s*.965,2.28,1.02);lens(s>0?A:B,.035,.12,.16,s*.965,2.28,-2.88);lens(s>0?A:B,.12,.06,.03,s*.62,.6,S.ZF-.02);}}
 else if(kind==='fire'){for(const sx of[1,-1])emgDecal(L,'shobo',.8,.4,sx*(xs(1.15,2.55)+.012),1.12,2.55,sx>0?'L':'R');emgDecal(L,'plate',.42,.21,0,.78,-3.305,'B',[0,.22,1,.76]);
  for(let i=0;i<6;i++){const x=-.6+i*.24;lens(i<3?A:B,.2,.13,.3,x,2.64,2.78);}
  {const r=new THREE.CylinderGeometry(.11,.12,.16,14);r.translate(0,2.73,3.08);A.push([M.lit,r]);}
  for(const s of[1,-1])lens(s>0?B:A,.2,.2,.04,s*.5,1.95,-3.32);}
 else{for(const sx of[1,-1]){emgDecal(L,'keisatsu',.6,.3,sx*(xs(.8,.6)+.012),.8,.6,sx>0?'L':'R');emgDecal(L,'police',.62,.2,sx*(xs(.8,-.6)+.012),.8,-.6,sx>0?'L':'R',[0,.32,1,.68]);}
  const y=CAR_SPECS[type].yRoof(-.3)+.022;for(let i=0;i<6;i++){const x=-.52+i*.208;lens(i<3?A:B,.18,.1,.32,x,y+.1,-.3);}}
 for(const m of emgMerge(L))inner.add(m);
 const la=emgMerge(A)[0],lb=emgMerge(B)[0];inner.add(la,lb);const halos=[];
 la.geometry.computeBoundingBox();lb.geometry.computeBoundingBox();for(const m of[la,lb]){const c=m.geometry.boundingBox.getCenter(new THREE.Vector3()),h=new THREE.Sprite(M.halo);h.scale.set(1.2,1.2,1);h.position.copy(c);m.add(h);halos.push(h);}
 grp.userData.litA=la;grp.userData.litB=lb;grp.userData.halos=halos;
 addShadow(inner,D.wid/1.765,(S.ZF-(kind==='fire'?-3.3:S.ZR))/4.18).position.z=((kind==='fire'?-3.3:S.ZR)+S.ZF)/2;
 // 外形（不含光暈、影子）→ 碰撞框；車身置中
 inner.updateMatrixWorld(true);const bb=new THREE.Box3();inner.traverse(o=>{if(o.isMesh&&o.geometry!==shadowGeo){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
 inner.position.z=-(bb.min.z+bb.max.z)/2;const sz=bb.getSize(new THREE.Vector3());
 grp.userData.dims={len:+sz.z.toFixed(2),wid:+(S.wid+.08).toFixed(2),h:+sz.y.toFixed(2),widMirror:+sz.x.toFixed(2)};   // 寬＝車身（後照鏡另記）
 grp.userData.wheels=[];grp.userData.emg16=kind;grp.userData.hq=hq;grp.visible=false;EMG.stat.built++;return grp;}
// 車身側面 x（建好的車殼）：用規格的 hs 近似（跟 buildCarGen 同一套）
function emgSideXs(S,y,z){const rnd=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};const hs=z=>S.H0-rnd(z-S.ZR,S.cR[0],S.cR[1])-rnd(S.ZF-z,S.cF[0],S.cF[1]);
 if(z<S.ZR||z>S.ZF)return S.wid/2;return emgSideX(S,hs,S.belt,Math.min(y,S.belt(z)-.04),z);}
function emgFlash(o,t){const u=o&&o.userData;if(!u||!u.litA)return;const p=Math.floor(t*5)%2;u.litA.visible=p===0;u.litB.visible=p===1;const hv=hqLevel()>=1;for(const h of u.halos)h.visible=hv;}
// 換掉 v23 的救護車／消防車（原本是廂型車加紅色方塊，紅燈被車頂擋住、掛租車「わ」牌），新增警車
{const _gp=g23Pool;g23Pool=function(){const had=!!G23.pool,P=_gp.apply(this,arguments);if(had&&P.pol)return P;
  try{gameNoRand(()=>{for(const k of['amb','fire']){const old=P[k];if(old&&old.parent)old.parent.remove(old);const n=emgBuild(k);scene.add(n);P[k]=n;P[k+'Bar']=n;}const p=emgBuild('pol');scene.add(p);P.pol=p;P.polBar=p;});}catch(e){emgLog(e,'pool');}return P;};}
{const _h=g23HidePool;g23HidePool=function(){const r=_h.apply(this,arguments);try{const P=G23.pool;if(P&&P.pol)P.pol.visible=false;}catch(e){}return r;};}
try{MV_G23K.push('pol');}catch(e){}

/* ---------- ② 出現方式：後方（rear）／路口（inter）／對向（onc） ---------- */
try{G23_KEEP.push('v','dir','sig');}catch(e){}
function emgH(x){let h=Math.imul((x*1000)|0,2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)/4294967296;}
function emgRoutePick(lv,ev){let a=0;const str=[];for(const sg of lv.segs||[]){const n=Math.round(sg.len);if(!sg.r)str.push([a,a+n]);a+=n;}
 const end=Math.min(lv.finishS||a,a)-260,busy=x=>ev.some(e=>Math.abs((e.s0??e.s)-x)<300)||(lv.rules||[]).some(q=>q.k!=='limit'&&Math.abs(q.s-x)<150)||(lv.tunnel&&x>lv.tunnel.s0-200&&x<lv.tunnel.s1+100)||(lv.bridges||[]).some(b=>x>b[0]-100&&x<b[1]+60)||(lv.crossings||[]).some(c=>Math.abs(c-x)<120)||(lv.hw||[]).some(h=>x>h[0]-150&&x<h[1]+150);
 const c=str.filter(q=>q[1]-q[0]>=150&&q[0]>350&&q[1]<end+150).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]));for(const[p,q]of c){const x=Math.round(p+40);if(!busy(x))return x;}return -1;}
function emgPrep(lv,ev){if(!lv||lv.quiz||lv.pad||lv.g19)return ev;
 if(EMG.routes.includes(lv.key)&&!ev.some(e=>e.k==='amb')){const x=emgRoutePick(lv,ev);if(x>0)ev=ev.concat([{k:'amb',s:x,fire:false}]).sort((p,q)=>(p.s0??p.s)-(q.s0??q.s));}
 for(const e of ev){if(e.k!=='amb'||e.v)continue;const h=emgH(e.s+lv.key.length*13.7),h2=emgH(e.s*1.7+3.1);
  e.v=e.fire?'fire':h2<.62?'amb':'pol';e.fire=e.v==='fire';
  if(lv.key==='kyoto')e.dir='rear';else if(lv.key==='hakone')e.dir='onc';
  else{const sg=lv.endless&&lv._sum23?ev.find(q=>q.k==='signal'&&q.s>420&&!ev.some(o=>o!==q&&o.k!=='signal'&&o.k!=='xwalk'&&o.k!=='amb'&&Math.abs((o.s0??o.s)-q.s)<160)):null;
   e.dir=sg&&h<.34?'inter':h<.62?'onc':'rear';if(e.dir==='inter'){e.sig=sg.s;e.s=sg.s-80;}}}
 return ev;}
{const _f=g23EvFor;g23EvFor=function(lv){let ev=_f.apply(this,arguments);try{ev=emgPrep(lv,ev);}catch(e){emgLog(e,'prep');}return ev;};}
function emgObj(v){const P=g23Pool();return v==='fire'?P.fire:v==='pol'?P.pol:P.amb;}
function emgSay(v,dir){const n=EMG_VN[v]||'救護車';
 return dir==='inter'?n+'鳴笛從後面過來，前面是路口：不要進路口，在停止線前靠左停':dir==='onc'?'前方對向的'+n+'鳴笛過來：靠左減速，必要時停車讓它過':n+'鳴笛從後面過來了！打左方向燈、靠左減速或停車，讓它先過';}
function emgTick(e,c,dt,fb){const v=e.v||(e.fire?'fire':'amb'),dir=e.dir||'rear',o=emgObj(v),N=EMG_VN[v];
 if(!e.init){e.init=true;e.ph='idle';}
 if(e.ph==='idle'){let go;if(dir==='inter'){if(fb>e.sig-1){e.ph='done';return;}go=c.s>e.sig-85;}else go=c.s>e.s&&c.s<e.s+80;
  if(!go)return;e.ph='come';e.ad=-0.6;
  if(dir==='onc'){e.as=emgFree(c.s+240,1);e.av=14;G23.amb={ph:'come',s:e.s,as:e.as-130,ad:-9,av:0,fire:false,_proxy:e};}
  else{e.as=emgFree(c.s-150,-1);e.av=Math.max(c.speed+7,17);G23.amb=e;if(dir==='inter')e.in0=fb>e.sig-0.4;}
  o.visible=true;g23SirenOn(v!=='amb');gameRecEv('trig',N+(dir==='onc'?'從對向鳴笛接近':'從後方鳴笛接近'));EMG.stat.last={v,dir,s:Math.round(c.s)};}
 if(e.ph!=='come')return;
 const rel=e.as-c.s,dh=dir==='onc'?Math.PI:0;e.lat=e.ad-c.d;
 if(!e.heard&&(dir==='onc'?rel<190:rel>-110)){e.heard=true;e.k0=g23Kmh();if(!guide.demo)coach(emgSay(v,dir),'danger',3.8,6);}
 if(dir==='inter'&&!e.judged&&!e.in0&&fb>e.sig+0.2)e.enter=true;
 const passed=dir==='onc'?rel<-0.5:rel>0.5;
 if(!e.judged&&passed){e.judged=true;const k=g23Kmh(),S=G23.stats,[lf,lr]=carCorners(),inX=dir==='inter'&&c.s+lf>e.sig-0.3&&c.s-lr<e.sig+11;let ok=k<=20&&c.d>=1.75,why=null;
  if(dir==='inter'&&e.enter){ok=false;why='緊急車輛接近時開進路口';}else if(inX){ok=false;why='在路口裡停車，擋住緊急車輛';}
  S.ambOk=why?null:ok;S.ambKmh=Math.round(k);S.n.amb=(S.n.amb||0)+1;
  if(ok){S.ok.amb=(S.ok.amb||0)+1;g23Ok('緊急車輛：靠左讓行 ✓','讓得好：等它走遠、確認後方再出發');}
  else if(why){g23Viol('amb23',why,'路口附近有緊急車輛：不要進路口，在停止線前靠左停（已經在路口裡就先開出路口再靠左停）');EMG.lines.push(why==='緊急車輛接近時開進路口'?'緊急車輛從後面接近時你開進了路口：路口附近要避開路口，在停止線前靠左停（道路交通法第 40 條）。':'緊急車輛經過時你停在路口裡：已經在路口裡就先開出路口，再靠左停。');}
  else g23Viol('amb23','緊急車輛過來沒有靠左讓行','聽到警笛：打左方向燈、靠左減速或停車（時速 20 以下），讓'+N+'先過');}
 // 前面有還沒讓開的車（車流、玩家）就減速等（看得到的停車，不穿過去）；等太久（玩家一直不讓）就判違規
 emgLat(e,o,c,dir==='onc'?-1:1,dt);
 const tgt=Math.min(dir==='onc'?14:Math.max(17,Math.min(c.speed+8,22)),emgVmax(e,o,c,dir==='onc'?-1:1));
 e.av=e.av>tgt?Math.max(tgt,e.av-7*dt):Math.min(tgt,e.av+3*dt);if(e.av>=1&&!e.judged)e.stuck=0;if(e.av<1){e.stuck=(e.stuck||0)+dt;if(e.stuck>10&&!e.judged){e.judged=true;G23.stats.ambOk=false;G23.stats.ambKmh=Math.round(g23Kmh());G23.stats.n.amb=(G23.stats.n.amb||0)+1;g23Viol('amb23','緊急車輛過來沒有靠左讓行','聽到警笛：打左方向燈、靠左減速或停車（時速 20 以下），讓'+N+'先過');}if(e.stuck>30){emgDone(e,o);return;}}
 if(dir==='onc'){e.as-=e.av*dt;if(G23.amb&&G23.amb._proxy===e)G23.amb.as=e.as-130;if(rel<-200){emgDone(e,o);return;}}
 else{e.as+=e.av*dt;if(rel>260){emgDone(e,o);return;}}
 emgBehind(e,o,dir==='onc'?-1:1);emgUnjam(e,o,dir==='onc'?-1:1,dt);o.visible=true;g23Place(o,e.as,e.ad,dh);emgFlash(o,G23.t);g23SirenTick(dt,rel,e.lat);
 if(!e.hit&&state==='run'&&!guide.quiet&&Math.abs(rel)<7&&g23HitCar(o,e.as,e.ad,dh)){e.hit=true;g23Acc('和緊急車輛擦撞',o,Math.abs((dir==='onc'?-e.av:e.av)-c.speed)+1);}}
function emgVmax(e,o,c,sg){const Dm=o.userData.dims,hl=Dm.len/2,hw=Dm.wid/2;let gap=1e9;const mg=(e.stuck||0)>1.5?0.01:0.05,lat=(d,w)=>Math.abs(d-e.ad)<w+hw+mg;
 if(TR.on)for(const t of TR.cars){if(!t.active)continue;const td=t.d==null?(t.dir>0?LANE:-LANE):t.d,tw=((t.obj.userData.dims||{}).wid||1.7)/2;if(!lat(td,tw))continue;
  let ds=(t.s-e.as)*sg-(t.half||2.2)-hl;if(ds<-1)continue;if(t.dir!==sg)ds-=Math.max(0,t.v||0)*2.0;gap=Math.min(gap,ds);}
 const[lf,lr,pw]=carCorners();if(lat(c.d,pw)){const ds=sg>0?(c.s-lr)-(e.as+hl):(e.as-hl)-(c.s+lf);if(ds>-1)gap=Math.min(gap,ds-(sg<0?Math.max(0,c.speed):0));}
 return gap>1e8?99:Math.sqrt(Math.max(0,2*5*(gap-2.5)));}
// 橫向：從讓到路邊的對向車和靠左的玩家中間穿過（預設 d −0.6，空間不夠就往中間挪，最多到 d +0.6）
function emgLat(e,o,c,sg,dt){const hw=o.userData.dims.wid/2,hl=o.userData.dims.len/2;let lo=-1.2,hi=0.6;const mg=(e.stuck||0)>1.5?0.02:0.06,look=Math.max(28,(e.av+15)*2.2),near=(s,h)=>{const ds=(s-e.as)*sg;return ds>-hl-h-2&&ds<hl+h+look;};
 if(TR.on)for(const t of TR.cars){if(!t.active||!near(t.s,t.half||2.2))continue;const td=t.d==null?(t.dir>0?LANE:-LANE):t.d,tw=((t.obj.userData.dims||{}).wid||1.7)/2;if(td<-0.6)lo=Math.max(lo,td+tw+hw+mg);else hi=Math.min(hi,td-tw-hw-mg);}
 const[lf,lr,pw]=carCorners();if(near(c.s,(lf+lr)/2)){if(c.d>-0.6)hi=Math.min(hi,c.d-pw-hw-mg);else lo=Math.max(lo,c.d+pw+hw+mg);}
 const want=lo<=hi?clamp(-0.6,lo,hi):e.ad;e.ad+=clamp(want-e.ad,-2*dt,2*dt);}
// 車流車開向緊急車輛（跟在後面、或迎面還沒讓開）：照距離減速、停在前面，不穿過去（跟 v24 對玩家的跟車防護同一個做法）
function emgBehind(e,o,sg){if(!TR.on)return;const hw=o.userData.dims.wid/2,hl=o.userData.dims.len/2;
 for(const t of TR.cars){if(!t.active)continue;const td=t.d==null?(t.dir>0?LANE:-LANE):t.d,tw=((t.obj.userData.dims||{}).wid||1.7)/2;if(Math.abs(td-e.ad)>=tw+hw+0.03)continue;
  const h=t.half||2.2,gap=(e.as-t.s)*t.dir-h-hl;if(gap<-h-hl||gap>40)continue;const va=Math.max(0,e.av*sg*t.dir),vm=va+Math.sqrt(2*4*Math.max(0,gap-2.5));if(t.v>vm)t.v=vm;if(gap<0.5)t.s=e.as-t.dir*(h+hl+0.5);}}
// 卡住（前面讓到路邊的車還差一點點）：把擋路的車流車再往路邊推（跟 v23 讓行同一個方向，最多到路緣），緊急車輛才過得去
function emgUnjam(e,o,sg,dt){if(!TR.on||(e.stuck||0)<1)return;const hw=o.userData.dims.wid/2,hl=o.userData.dims.len/2;
 for(const t of TR.cars){if(!t.active)continue;const td=t.d==null?(t.dir>0?LANE:-LANE):t.d,tw=((t.obj.userData.dims||{}).wid||1.7)/2;if(Math.abs(td-e.ad)>=tw+hw+0.08)continue;
  const ds=(t.s-e.as)*sg;if(ds<-hl-(t.half||2.2)||ds>hl+(t.half||2.2)+25)continue;t.d=td<e.ad?Math.max(-EDGE+tw-0.1,td-1.0*dt):Math.min(EDGE-tw+0.1,td+1.0*dt);if(t.dir<0)t._g23amb=true;}}
// 出現的位置避開車流車（不會一出現就疊在別的車上）
function emgFree(x,sg){if(!TR.on)return x;for(let k=0;k<20;k++){const q=x+sg*k*6;if(!TR.cars.some(t=>t.active&&Math.abs(t.s-q)<14))return q;}return x;}
function emgDone(e,o){e.ph='done';o.visible=false;g23SirenOff();if(G23.amb===e||(G23.amb&&G23.amb._proxy===e))G23.amb=null;}
// v23 的 g23Amb 由這裡接手（代理項目只給車流用，不畫、不判定）
g23Amb=function(e,c,dt,fb){if(e._proxy)return;try{emgTick(e,c,dt,fb);}catch(err){emgLog(err,'tick');}};
// 教練（示範、AI）：對向接近時也靠左停；路口時停在停止線前
function emgCoach(f){const c=sim;let e=null;for(const q of G23.ev)if(q.k==='amb'&&q.ph==='come'&&!q.judged){e=q;break;}if(!e||e.dir==='rear')return;
 const fb=c.s+g23Lf(),rel=e.as-c.s;let dT=null;
 if(e.dir==='inter'){if(!e.in0&&fb<e.sig){g19Want(f,Math.max(0,e.sig-1.6-fb),'緊急車輛：停止線前靠左停');dT=2.2;}}
 else if(rel<200){g19Want(f,Math.max(0,c.speed*1.2-2),'緊急車輛：靠左停車讓它過');dT=2.45;}
 if(dT!=null){const look=6+Math.max(c.u,0)*0.6,a=posAt(Math.min(c.s+look,totalLen-1),dT),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);f.steer=clamp(ang*2.2+(c.speed>4?c.beta*2.0:0),-1,1);}}
// g23Coach 是 v23 教練掛勾裡用名字呼叫的（window.__dojo.coachPolicy 也會經過），包在它外面
{const _g=g23Coach;g23Coach=function(f){const r=_g.apply(this,arguments);try{if(G23.ev.length)emgCoach(f);}catch(e){emgLog(e,'coach');}return r;};}
try{Object.assign(RULE_EXPL,{amb23:'聽到救護車／消防車／警車的警笛：打左方向燈、靠左減速或停車讓它先過；路口附近不要進路口，在停止線前靠左停（已在路口裡就先開出路口）。'});}catch(e){}

/* ---------- ③ 雪鏈（山路大雪 mtnsnow） ---------- */
const EMG_CHAIN_LV='mtnsnow';
function emgChainSigns(lv){if(lv._ch16)return;lv._ch16=true;const C=EMG.CH;
 lv.signs=(lv.signs||[]).concat([{s:C-115,sym:'board',plate:'この先 チェーン規制',say:'電光看板「この先 チェーン規制」：前面開始チェーン規制，雪胎也要裝雪鏈。先開進左邊的チェーン着脱場'},
  {s:C-17,sym:'chain16',plate:'チェーン着脱場',say:'「チェーン着脱場」：開進左邊的空地停好，裝雪鏈'},{s:C+26,sym:'chain',plate:'チェーン規制',say:'チェーン規制區開始：沒有裝雪鏈不能進入'}]).sort((a,b)=>a.s-b.s);}
{const _bw=buildWorld;buildWorld=function(lv){try{if(lv&&lv.key===EMG_CHAIN_LV)emgChainSigns(lv);}catch(e){emgLog(e,'chain signs');}return _bw.apply(this,arguments);};}
// 雪牆開口：跟 [1.5-SNOWGAP] 的店家停車場同一套（建世界最後、sngCut 之前加進清單）
{const _r=sgpRaise;sgpRaise=function(lv){try{if(lv&&lv.key===EMG_CHAIN_LV&&typeof SNG!=='undefined'&&pts.length>EMG.CH+40)SNG.pend.push({k:'store',s:EMG.CH,sd:1,hq:false,dc:9.5,y0:posAt(EMG.CH,0).y+SNG.PLZ,ch16:true});}catch(e){emgLog(e,'chain gap');}return _r.apply(this,arguments);};}
{const _st=signTex;signTex=function(sym){if(sym!=='chain16')return _st.apply(this,arguments);if(signTexCache[sym])return signTexCache[sym];
  return signTexCache[sym]=canvasTex(256,256,(g)=>{g.fillStyle='#1d4fa8';g.fillRect(8,40,240,176);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(16,48,224,160);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
   g.font='900 46px "Noto Sans CJK JP",sans-serif';g.fillText('チェーン',128,98);g.fillText('着脱場',128,150);g.beginPath();g.moveTo(40,190);g.lineTo(80,172);g.lineTo(80,182);g.lineTo(210,182);g.lineTo(210,198);g.lineTo(80,198);g.lineTo(80,208);g.closePath();g.fill();});};}
function emgChainLot(){return typeof SNG!=='undefined'&&SNG.gaps.find(g=>g.s===EMG.CH&&g.sd===1&&!g.noch)||null;}
function emgDriveTxt(){const fd=settings.drive==='4wd'?'4wd':(typeof VEH!=='undefined'&&(VEH.layout==='fr'||VEH.layout==='rr'))?'fr':'ff';return fd;}
function emgChainData(){const fd=emgDriveTxt();
 const s4=fd==='ff'?'找驅動輪（前輪）':fd==='fr'?'找驅動輪（後輪）':'找驅動輪（看說明書）',l4=fd==='ff'?'找驅動輪：這台是前輪驅動＝兩個前輪':fd==='fr'?'找驅動輪：這台是後輪驅動＝兩個後輪':'找驅動輪：四驅車看說明書指定的輪子（多半是前輪）';
 const t3=fd==='ff'?['裝在後輪就好','雪鏈要裝在驅動輪：這台是前輪驅動，要裝兩個前輪。後輪驅動的車才裝後輪，四驅看說明書。']:fd==='fr'?['裝在前輪就好','雪鏈要裝在驅動輪：這台是後輪驅動，要裝兩個後輪。四驅看說明書。']:['四驅不用裝','四驅也要裝：チェーン規制時所有車都要裝雪鏈，裝哪兩輪看說明書。'];
 return{key:'chain',tag:'雪地・チェーン規制',title:'裝雪鏈（チェーン装着）',sit:'在チェーン着脱場停好了',wheels:fd,
  steps:['開進チェーン着脱場','P 檔、手煞車、雙黃燈','穿反光背心、戴手套',s4,'雪鏈裝上兩個驅動輪','開幾公尺後重新拉緊','時速 30 以下開'],
  long:['開進チェーン着脱場（或休息站停車場），不在本線、路肩裝','P 檔、拉手煞車、開雙黃燈','穿反光背心、戴手套，人站在離車道遠的一側',l4,'照說明書把雪鏈裝上兩個驅動輪','慢慢開幾公尺後停下，重新拉緊','時速 30 以下（照雪鏈說明）；出規制區在安全處拆下'],
  traps:[['直接停在路肩裝','路肩和本線旁邊很危險，後車可能滑過來：一定要開到チェーン着脱場、休息站這種安全的地方。'],['有雪胎就不用裝','チェーン規制時雪胎也要裝雪鏈，沒裝不能進入規制區。'],t3]};}
function emgChainReset(){EMG.ch={done:false,stopT:0,viol:false,said:false,overT:0,maxKmh:0,miss:null,lastWarn:-99,open:false};}emgChainReset();
function emgChainTick(dt){const lv=L;if(!lv||lv.key!==EMG_CHAIN_LV||state!=='run'||guide.demo||guide.quiet||!lv._st||lv._st.pend)return;const c=sim,K=EMG.ch,C=EMG.CH,kmh=c.speed*KMH;
 if(!K.said&&c.s>C-110&&c.s<C){K.said=true;coach('前面チェーン規制：開進左邊的「チェーン着脱場」停好，裝雪鏈','warn',4,5);}
 const g=emgChainLot(),inLot=!!g&&typeof sngLotGap==='function'&&!!sngLotGap(c.s,c.d)&&Math.abs(c.d)>EDGE+0.9;
 if(!K.done&&!K.open&&inLot&&c.speed<0.4){K.stopT+=dt;if(K.stopT>0.6){K.open=true;emgUiOpen(emgChainData(),{inRun:true,onDone:r=>{K.done=true;K.miss=r.miss;K.open=false;coach('雪鏈裝好了：時速 30 以下慢慢開，出規制區再拆','info',3.5,4);try{gameRecEv('ok','裝好雪鏈');}catch(e){}},onClose:()=>{K.open=false;K.stopT=-3;}});}}
 else if(!inLot)K.stopT=0;
 if(!K.done&&!K.viol&&c.s>C+16&&!inLot){K.viol=true;gameViol('chain16','チェーン規制區沒有裝雪鏈就開進去','チェーン規制：雪胎也要裝雪鏈，沒裝不能進入。要先在チェーン着脱場裝好');}
 if(K.done&&c.s>C+10&&!inLot){if(kmh>32){K.overT+=dt;K.maxKmh=Math.max(K.maxKmh,Math.round(kmh));if(stats.t-K.lastWarn>8){K.lastWarn=stats.t;coach('裝了雪鏈：時速 30 以下','warn',2.5,4);}}}}
// 掛在用名字呼叫的函式上（window.__dojo.runFrame 是建立當時的版本）：卡片開著時踩住煞車；每格檢查雪鏈
{const _gl=gearLogic;gearLogic=function(dt,inp){if(EMG.ui&&EMG.ui.inRun&&state==='run')inp={thr:0,brk:0.6,steer:0,analog:true,steerAnalog:true};return _gl.call(this,dt,inp);};}
{const _t=g23Tick;g23Tick=function(dt){const r=_t.apply(this,arguments);try{emgChainTick(dt);}catch(e){emgLog(e,'chain tick');}return r;};}
{const _sr=startRun;startRun=function(){emgUiClose(true);emgChainReset();EMG.crashed=false;EMG.lines=[];return _sr.apply(this,arguments);};}
{const lv=VIS_MTN;if(lv&&lv.evaluate){const _ev=lv.evaluate;lv.evaluate=function(st,l2){const r=_ev.apply(this,arguments);try{const K=EMG.ch;if(guide.demo)return r;
  r.stats=(r.stats||[]).concat([['雪鏈',K.done?'裝好':'沒裝']]);
  if(K.done)r.lines.push('雪鏈：在チェーン着脱場照順序裝好'+(K.miss?'（點錯 '+K.miss+' 次）':'')+' ✓');
  else{r.lines.push('沒有裝雪鏈就開進チェーン規制區：大雪時的チェーン規制，雪胎也要裝雪鏈，沒裝不能進入。');if(r.grade==='A'){r.grade='B';r.title='山路大雪：抵達';}}
  if(K.overT>1)r.lines.push('裝雪鏈後超過時速 30 共 '+K.overT.toFixed(0)+' 秒（最高時速 '+K.maxKmh+'）：雪鏈要照說明書，多半是 30 以下。');}catch(e){emgLog(e,'chain eval');}return r;};}}
try{Object.assign(RULE_EXPL,{chain16:'チェーン規制（大雪時的指定區段）：所有車都要裝雪鏈，雪胎也一樣；沒裝不能進入。要在チェーン着脱場或休息站裝。'});}catch(e){}

/* ---------- ④ 點卡片排順序（雪鏈、事故處理共用） ---------- */
const EMG_ACC={
 road:{key:'road',tag:'事故後',title:'事故處理（一般道路）',sit:'路口前擦撞前車，兩台車都還能開',free:true,
  steps:['立刻停車，不離開現場','雙黃燈，能動就移到路邊','有人受傷打 119、急救','打 110 報警','打給租車公司','記下對方資料、拍照','不私下和解'],
  long:['立刻停車，不能離開現場','開雙黃燈，能動就把車移到路邊','確認有沒有人受傷：有就打 119，能做就急救','打 110 報警（再小的事故都要）','打給租車公司，照指示處理','記下對方姓名、電話、車牌、保險，拍照','不私下和解、不簽文件；之後申請交通事故證明書'],
  traps:[['對方說不用報警，私下給錢','不行：日本法律規定一定要報警。沒報警就沒有「交通事故證明書」，租車的補償也可能不能用。'],['先問租車公司要不要報警','報警不用問，一定要報。報警後再聯絡租車公司。'],['先把車開走再說','離開現場違法（道路交通法第 72 條）。要先停車、救人、防止危險、報警。']]},
 hwy:{key:'hwy',tag:'事故後',title:'事故處理（高速公路）',sit:'高速公路上追撞，車停在路肩',
  steps:['雙黃燈，停到路肩','發炎筒＋三角警示牌','所有人到護欄外','有人受傷打 119','打 110／緊急電話','打給租車公司','不私下和解，等警察'],
  long:['開雙黃燈，車停到路肩','點發炎筒、在車後放三角警示牌（走護欄外側過去）','所有人到護欄外安全的地方','確認傷者：有人受傷打 119','打 110（或路邊緊急電話、#9910）','聯絡租車公司，照指示處理','不私下和解，等警察處理'],
  traps:[['大家留在車裡等','車內不安全：後車可能再撞上來。所有人要到護欄外。'],['站在車後揮手提醒','站在車道上很危險：用發炎筒和三角警示牌，人到護欄外。']]}};
const EMG_NOC='租車小知識：免責補償只管修車和賠償裡你要自付的部分；車子送修不能出租的營業損失（NOC）通常還是要付，常見是能自己開回去約 2 萬日圓、不能開約 5 萬日圓（各家不同，以合約為準）。';
function emgShuffle(a,seed){a=a.slice();let s=seed|0||7;for(let i=a.length-1;i>0;i--){s=(Math.imul(s,1103515245)+12345)&0x7fffffff;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function emgCss(){if($('emg16css'))return;const st=document.createElement('style');st.id='emg16css';st.textContent=`
#emg16{position:fixed;inset:0;z-index:9500;background:rgba(8,12,18,.72);display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 8px) calc(env(safe-area-inset-right,0px) + 10px) calc(env(safe-area-inset-bottom,0px) + 8px) calc(env(safe-area-inset-left,0px) + 10px);font-family:inherit}
#emg16 .eg-box{width:min(860px,100%);max-height:100%;background:#eef2f6;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 10px 30px rgba(0,0,0,.4);color:#17202b}
#emg16 .eg-top{display:flex;align-items:center;gap:8px;background:#151d28;color:#fff;padding:8px 12px;font-weight:700;font-size:16px}
#emg16 .eg-top.acc{background:#7a1a12}
#emg16 .eg-pill{background:#e9b10a;color:#111;border-radius:6px;padding:1px 8px;font-size:12px;white-space:nowrap}
#emg16 .eg-top.acc .eg-pill{background:#fff}
#emg16 .eg-sit{margin-left:auto;font-weight:400;font-size:12px;opacity:.85;text-align:right}
#emg16 .eg-x{background:none;border:0;color:#fff;font-size:22px;line-height:1;padding:0 4px;cursor:pointer}
#emg16 .eg-body{display:flex;gap:10px;padding:10px;min-height:0;overflow:auto}
#emg16 .eg-pic{flex:0 0 34%;min-width:150px;border-radius:10px;overflow:hidden;background:#dfe5ec;display:flex}
#emg16 .eg-pic svg{width:100%;height:auto;display:block}
#emg16 .eg-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
#emg16 .eg-dots{display:flex;gap:4px;align-items:center;font-size:12px}
#emg16 .eg-dots i{flex:1;height:7px;border-radius:4px;background:#c3cbd3}
#emg16 .eg-dots i.f{background:#1f8a4c}
#emg16 .eg-last{font-size:13px;background:#e8f6ee;border:2px solid #1f8a4c;border-radius:8px;padding:3px 8px}
#emg16 .eg-ask{font-size:12px;color:#56606c}
#emg16 .eg-cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#emg16 .eg-card{background:#fff;border:2px solid #c9d1da;border-radius:9px;padding:7px 8px;font-size:14px;line-height:1.25;box-shadow:0 2px 0 #c9d1da;cursor:pointer;text-align:left;color:#17202b;font-family:inherit}
#emg16 .eg-card:active{transform:translateY(1px)}
#emg16 .eg-coach{background:#fff;border-left:6px solid #c8352b;border-radius:8px;padding:8px 10px;font-size:14px;line-height:1.4;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#emg16 .eg-coach.ok{border-left-color:#1f8a4c}
#emg16 .eg-coach small{display:block;color:#56606c;margin-top:4px}
#emg16 .eg-res{display:flex;gap:12px;align-items:flex-start}
#emg16 .eg-grade{flex:0 0 auto;width:84px;height:84px;border-radius:50%;background:#1f8a4c;color:#fff;font-size:48px;font-weight:800;display:flex;align-items:center;justify-content:center}
#emg16 .eg-grade.B{background:#d98a00}#emg16 .eg-grade.C{background:#c8352b}
#emg16 .eg-res ul{margin:0;padding-left:1.1em;font-size:13.5px;line-height:1.45}
#emg16 .eg-note{font-size:12.5px;background:#fff;border:1px solid #d6dbe0;border-radius:8px;padding:6px 8px;margin-top:6px}
#emg16 .eg-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
#emg16 .eg-act .btn{font-size:14px;padding:8px 14px}
@media (max-width:560px){#emg16 .eg-body{flex-direction:column}#emg16 .eg-pic{flex:0 0 auto;max-height:28vh}#emg16 .eg-cards{grid-template-columns:1fr}}
@media (max-height:430px){#emg16 .eg-card{padding:5px 7px;font-size:13px}#emg16 .eg-pic{flex-basis:28%}}
.gm-acc16{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}`;document.head.appendChild(st);}
// 左邊的示意圖（SVG）
const emgT=(x,y,s,sz,f)=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${f}" text-anchor="middle" font-weight="700">${s}</text>`;
function emgCarTop(x,y,s,col,hl){const w=(cx,cy,k)=>`<rect x="${cx-9}" y="${cy-17}" width="18" height="34" rx="5" fill="${hl.includes(k)?'#1f8a4c':'#22262b'}" stroke="${hl.includes(k)?'#7ee2a5':'none'}" stroke-width="3"/>`;
 return `<g transform="translate(${x},${y}) scale(${s})">${w(-38,-62,'F')}${w(38,-62,'F')}${w(-38,62,'R')}${w(38,62,'R')}<rect x="-36" y="-100" width="72" height="200" rx="26" fill="${col}" stroke="rgba(0,0,0,.3)" stroke-width="2"/><path d="M-28 -52 L28 -52 L24 -20 L-24 -20Z" fill="#2c3a48"/><path d="M-24 46 L24 46 L28 70 L-28 70Z" fill="#2c3a48"/>${emgT(0,-76,'▲',20,'#fff')}</g>`;}
function emgPic(D){const S=(i)=>`<svg viewBox="0 0 300 324" xmlns="http://www.w3.org/2000/svg">${i}</svg>`;
 if(D.key==='chain'){const hl=D.wheels==='fr'?['R']:D.wheels==='ff'?['F']:[];return S(`<rect width="300" height="324" fill="#f6f8fa"/><rect x="180" width="120" height="324" fill="#9aa4ae"/><rect x="236" width="4" height="324" fill="#fff"/><path d="M180 0 V324" stroke="#ffd000" stroke-width="4" stroke-dasharray="18 12"/><rect x="18" y="70" width="140" height="210" fill="none" stroke="#c8d0d8" stroke-width="3" stroke-dasharray="10 8"/>${emgCarTop(88,182,.85,'#2f6fb5',hl)}<g transform="translate(14,22)"><rect width="160" height="34" rx="4" fill="#1d4fa8"/>${emgT(80,24,'チェーン着脱場',19,'#fff')}</g>${emgT(240,300,'本線',16,'#fff')}${hl.length?'':emgT(88,312,'4WD：看說明書',15,'#1f8a4c')}`);}
 if(D.key==='hwy')return S(`<rect width="300" height="324" fill="#8a9097"/><rect width="70" height="324" fill="#7fae5a"/><rect x="66" width="8" height="324" fill="#d7d9dc"/><path d="M120 0 V324" stroke="#fff" stroke-width="4"/><path d="M210 0 V324" stroke="#fff" stroke-width="4" stroke-dasharray="20 18"/>${emgCarTop(98,95,.5,'#c0392b',[])}${emgCarTop(98,170,.5,'#e0e0de',[])}<g transform="translate(98,262)"><path d="M0 -20 L18 12 L-18 12Z" fill="none" stroke="#e0261c" stroke-width="5"/></g><g transform="translate(108,226)"><rect x="-2" y="-10" width="5" height="16" fill="#ff4a2a"/><circle cx="0" cy="-12" r="7" fill="#ff7a3a" opacity=".7"/></g>${[0,1,2].map(i=>`<g transform="translate(${28+i*14},${150+i*6})"><circle r="6" fill="#2c3a48"/><rect x="-5" y="5" width="10" height="16" rx="3" fill="#2c3a48"/></g>`).join('')}${emgT(36,120,'護欄外',15,'#fff')}${emgT(160,312,'路肩',15,'#fff')}`);
 return S(`<rect width="300" height="324" fill="#7a8087"/><rect width="300" height="80" fill="#c9cfd4"/><path d="M0 84 H300" stroke="#fff" stroke-width="3"/><path d="M150 84 V324" stroke="#fff" stroke-width="4" stroke-dasharray="20 16"/>${emgCarTop(80,196,.58,'#2f6fb5',[])}<g transform="translate(80,64)"><rect x="-21" y="-58" width="42" height="116" rx="16" fill="#e0e0de" stroke="rgba(0,0,0,.3)"/></g><path d="M70 128 l8 6 l-8 5 l8 6" stroke="#ffcf3a" stroke-width="3" fill="none"/><rect x="58" y="128" width="12" height="6" fill="#ffb21a"/><rect x="92" y="128" width="12" height="6" fill="#ffb21a"/>`);}
function emgUiOpen(D,opt){emgUiClose(true);emgCss();opt=opt||{};const el=gameEl('div',null,null,document.body);el.id='emg16';el.setAttribute('role','dialog');
 const U=EMG.ui={el,D,opt,inRun:!!opt.inRun,done:0,miss:0,coach:null,ok:false,pool:emgShuffle(D.steps.map(t=>({t,ok:1})).concat(D.traps.map(([t,x])=>({t,x}))),(D.key.length*31+(opt.seed||0))),wrong:[]};
 emgUiDraw();return U;}
function emgUiClose(silent){const U=EMG.ui;if(!U)return;EMG.ui=null;try{U.el.remove();}catch(e){}if(!silent&&U.opt.onClose)try{U.opt.onClose();}catch(e){emgLog(e,'close');}}
function emgUiPick(t){const U=EMG.ui;if(!U||U.res)return false;if(U.coach){U.coach=null;}const want=U.D.steps[U.done];
 if(t===want){U.done++;U.pool=U.pool.filter(c=>c.t!==t);if(U.done>=U.D.steps.length)emgUiFinish();}
 else{U.miss++;const tr=U.D.traps.find(x=>x[0]===t);U.wrong.push(t);U.coach=tr?'✗ '+tr[1]:'✗ 順序不對：這一步還太早，先想想現在最優先要做什麼。';if(tr)U.pool=U.pool.filter(c=>c.t!==t);}
 emgUiDraw();return t===want;}
function emgUiFinish(){const U=EMG.ui,D=U.D,g=U.miss===0?'A':U.miss<=2?'B':'C';const ln=[];
 if(D.key==='chain'){ln.push(U.miss?'點錯 '+U.miss+' 次。雪鏈在大雪前先在家練一次，第一次在冷天雪地裡裝很難。':'順序全對 ✓');ln.push('雪鏈裝在驅動輪：前輪驅動裝前輪、後輪驅動裝後輪、四驅看說明書。');}
 else{ln.push(U.miss?'點錯 '+U.miss+' 次。':'順序全對 ✓');ln.push('停車、救人、防止危險、報警：道路交通法第 72 條規定的義務，再小的事故都要做。');
  for(const w of U.wrong){const tr=D.traps.find(x=>x[0]===w);if(tr)ln.push('你選了「'+w+'」：'+tr[1]);}}
 U.res={grade:g,lines:ln.slice(0,4)};const r={grade:g,miss:U.miss,key:D.key};EMG.stat.lastRes=r;if(U.opt.onDone)try{U.opt.onDone(r);}catch(e){emgLog(e,'done');}}
function emgUiDraw(){const U=EMG.ui;if(!U)return;const D=U.D,n=U.done,S=D.steps,acc=D.key!=='chain';
 let h=`<div class="eg-box"><div class="eg-top${acc?' acc':''}"><span class="eg-pill">${D.tag}</span><span>${D.title}</span><span class="eg-sit">${D.sit}</span><button class="eg-x" type="button" aria-label="關閉" data-x="1">×</button></div><div class="eg-body"><div class="eg-pic">${emgPic(D)}</div><div class="eg-main">`;
 if(U.res){const R=U.res;h+=`<div class="eg-res"><div class="eg-grade ${R.grade}">${R.grade}</div><div><ul>${R.lines.map(t=>`<li>${t}</li>`).join('')}</ul>${acc?`<div class="eg-note">${EMG_NOC}</div>`:''}</div></div><div class="eg-act">`;
  if(U.inRun)h+=`<button class="btn primary" type="button" data-x="1">繼續開車</button>`;
  else{h+=`<button class="btn primary" type="button" data-again="1">再練一次</button>`;if(D.key==='road')h+=`<button class="btn" type="button" data-hwy="1">練高速公路版</button>`;h+=`<button class="btn" type="button" data-x="1">關閉</button>`;}
  h+='</div>';}
 else{h+=`<div class="eg-dots">${S.map((_,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}<span>${n}/${S.length}</span></div>`;
  if(n)h+=`<div class="eg-last"><b>${n}.</b> ${(D.long||S)[n-1]}</div>`;
  h+=`<div class="eg-ask">下一步（第 ${Math.min(n+1,S.length)} 步）是哪一張？</div>`;
  if(U.coach)h+=`<div class="eg-coach">${U.coach}<small>點這裡繼續</small></div>`;
  else h+=`<div class="eg-cards">${U.pool.map((c,i)=>`<button class="eg-card" type="button" data-i="${i}">${c.t}</button>`).join('')}</div>`;}
 h+='</div></div></div>';U.el.innerHTML=h;
 U.el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{const c=U.pool[+b.dataset.i];if(c)emgUiPick(c.t);}));
 const co=U.el.querySelector('.eg-coach');if(co)co.addEventListener('click',()=>{U.coach=null;emgUiDraw();});
 U.el.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{if(U.res&&U.inRun){EMG.ui=null;U.el.remove();}else emgUiClose(false);}));
 const ag=U.el.querySelector('[data-again]');if(ag)ag.addEventListener('click',()=>emgAccOpen(D.key,(U.opt.seed||0)+1));
 const hw=U.el.querySelector('[data-hwy]');if(hw)hw.addEventListener('click',()=>emgAccOpen('hwy'));}
// 事故處理練習：一般道路免費；高速公路是完整版
function emgAccLocked(k){return k==='hwy'&&typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;}
function emgAccOpen(k,seed){if(emgAccLocked(k)){emgUiClose(true);try{iapOpen();}catch(e){emgLog(e,'iap');}return null;}return emgUiOpen(EMG_ACC[k]||EMG_ACC.road,{seed:seed||0});}
// 撞車記一次（結果頁出現「練習事故處理」）
{const _c=gameNpcCrash;gameNpcCrash=function(){EMG.crashed=true;return _c.apply(this,arguments);};}
{const _a=endlessAccident;endlessAccident=function(){EMG.crashed=true;return _a.apply(this,arguments);};}
{const _fi=finish;finish=function(res){try{if(res&&EMG.lines.length&&!guide.demo)res.lines=(res.lines||[]).concat(EMG.lines);}catch(e){}const r=_fi.apply(this,arguments);
  try{let b=$('rsAcc16');const rt=$('rsRetry');if(!b&&rt&&rt.parentNode){b=gameEl('button','btn','練習事故處理',rt.parentNode);b.id='rsAcc16';b.type='button';b.style.order=3;b.addEventListener('click',()=>emgAccOpen('road'));}
   if(b)b.hidden=!(EMG.crashed&&!guide.demo&&L&&!L.quiz);}catch(e){emgLog(e,'result btn');}return r;};}
// 交通規則大補帖「事故處理流程」章：兩個練習按鈕
{const _be=gameBookEl;gameBookEl=function(){const had=!!$('gmBook'),el=_be.apply(this,arguments);if(!had)try{const i=BOOK.findIndex(c=>c[0]==='事故處理流程'),s=i>=0&&$('gmB'+i);
   if(s){const d=gameEl('div','gm-acc16',null,s);const a=gameEl('button','btn primary','練習：一般道路的事故',d);a.type='button';a.id='gmAcc16a';a.addEventListener('click',()=>emgAccOpen('road'));
    const b=gameEl('button','btn','練習：高速公路的事故',d);b.type='button';b.id='gmAcc16b';b.addEventListener('click',()=>emgAccOpen('hwy'));if(IAP&&IAP.active&&!IAP.owned)b.classList.add('iap-locked');}}catch(e){emgLog(e,'book');}return el;};}
// 回選單、離開時收起
{const _om=openMenu;openMenu=function(){emgUiClose(true);return _om.apply(this,arguments);};}

/* ---------- ⑤ 預熱：新材質在簡報頁跟場景一起編譯 ---------- */
try{WARM_LIST.push({k:'emg16',need:()=>true,mk:()=>{const M=emgMats(),g=new THREE.Group();for(const k of['white','red','fire','black','glass','metal','tire','dark','barBase','tail','lit','head','amber','decal'])g.add(new THREE.Mesh(warmGeo(),M[k]));g.add(new THREE.Sprite(M.halo));return g;}});}catch(e){emgLog(e,'warm');}

/* ---------- ⑥ 英文 ---------- */
{const E={'救護車':'Ambulance','消防車':'Fire truck','警車':'Police car'},X={};
 for(const v of['amb','fire','pol'])for(const d of['rear','inter','onc']){const n=E[EMG_VN[v]],nl=n.toLowerCase();
  X[emgSay(v,d)]=d==='inter'?'A'+(v==='amb'?'n ':' ')+nl+' with its siren on is coming from behind and there is an intersection ahead: do not enter it, stop left before the stop line':d==='onc'?'An oncoming '+nl+' with its siren on: slow down and keep left, stop if needed to let it pass':'A'+(v==='amb'?'n ':' ')+nl+' with its siren on is coming from behind! Signal left, keep left and slow down or stop to let it pass';
  X[EMG_VN[v]+'從後方鳴笛接近']=n+' approaching from behind with siren';X[EMG_VN[v]+'從對向鳴笛接近']=n+' approaching from the opposite direction with siren';
  X['聽到警笛：打左方向燈、靠左減速或停車（時速 20 以下），讓'+EMG_VN[v]+'先過']='When you hear a siren: signal left and keep left, slow to 20 km/h or stop, and let the '+nl+' pass';}
 Object.assign(X,{'緊急車輛：靠左讓行 ✓':'Emergency vehicle: kept left and gave way ✓','緊急車輛過來沒有靠左讓行':"Didn't keep left for an emergency vehicle",'緊急車輛接近時開進路口':'Entered an intersection as an emergency vehicle approached','在路口裡停車，擋住緊急車輛':'Stopped inside an intersection and blocked an emergency vehicle',
  '路口附近有緊急車輛：不要進路口，在停止線前靠左停（已經在路口裡就先開出路口再靠左停）':'Emergency vehicle near an intersection: do not enter it, stop left before the stop line (if you are already inside, clear it first, then stop left)',
  '緊急車輛從後面接近時你開進了路口：路口附近要避開路口，在停止線前靠左停（道路交通法第 40 條）。':'You entered the intersection as an emergency vehicle came from behind: near an intersection, keep out of it and stop left before the stop line (Road Traffic Act Art. 40).',
  '緊急車輛經過時你停在路口裡：已經在路口裡就先開出路口，再靠左停。':'You were stopped inside the intersection when the emergency vehicle passed: if you are already inside, clear it first, then stop left.',
  '從後方鳴笛接近':' approaching from behind with siren','從對向鳴笛接近':' approaching from the opposite direction with siren','和緊急車輛擦撞':'Collided with an emergency vehicle',
  '聽到救護車／消防車／警車的警笛：打左方向燈、靠左減速或停車讓它先過；路口附近不要進路口，在停止線前靠左停（已在路口裡就先開出路口）。':'When you hear an ambulance, fire truck or police siren: signal left, keep left and slow down or stop to let it pass; near an intersection, do not enter it and stop left before the stop line (if already inside, clear it first).',
  'この先 チェーン規制':'この先 チェーン規制 (Chains required ahead)','チェーン着脱場':'チェーン着脱場 (Chain-fitting area)',
  '電光看板「この先 チェーン規制」：前面開始チェーン規制，雪胎也要裝雪鏈。先開進左邊的チェーン着脱場':'Sign 「この先 チェーン規制」: chains are required ahead, even with winter tires. Pull into the chain-fitting area on the left first',
  '「チェーン着脱場」：開進左邊的空地停好，裝雪鏈':'「チェーン着脱場」 (chain-fitting area): pull into the cleared area on the left, stop and fit chains',
  'チェーン規制區開始：沒有裝雪鏈不能進入':'Chain-control zone starts: no entry without chains',
  '前面チェーン規制：開進左邊的「チェーン着脱場」停好，裝雪鏈':'Chain control ahead: pull into the 「チェーン着脱場」 on the left, stop and fit chains',
  '雪鏈裝好了：時速 30 以下慢慢開，出規制區再拆':'Chains on: drive slowly at 30 km/h or less, remove them after the zone','裝好雪鏈':'Chains fitted','裝了雪鏈：時速 30 以下':'With chains on: 30 km/h or less',
  'チェーン規制區沒有裝雪鏈就開進去':'Entered a chain-control zone without chains','チェーン規制：雪胎也要裝雪鏈，沒裝不能進入。要先在チェーン着脱場裝好':'Chain control: winter tires also need chains, no entry without them. Fit them at the chain-fitting area first',
  'チェーン規制（大雪時的指定區段）：所有車都要裝雪鏈，雪胎也一樣；沒裝不能進入。要在チェーン着脱場或休息站裝。':'チェーン規制 (designated sections in heavy snow): every vehicle needs chains, winter tires too; no entry without them. Fit them at a chain-fitting area or rest area.',
  '雪鏈':'Chains','裝好':'Fitted','沒裝':'Not fitted','雪鏈：在チェーン着脱場照順序裝好 ✓':'Chains: fitted in the right order at the chain-fitting area ✓','雪鏈：在チェーン着脱場照順序裝好（點錯 {0} 次） ✓':'Chains: fitted at the chain-fitting area ({0} wrong taps) ✓',
  '沒有裝雪鏈就開進チェーン規制區：大雪時的チェーン規制，雪胎也要裝雪鏈，沒裝不能進入。':'You entered the chain-control zone without chains: under heavy-snow チェーン規制, winter tires also need chains; no entry without them.',
  '裝雪鏈後超過時速 30 共 {0} 秒（最高時速 {1}）：雪鏈要照說明書，多半是 30 以下。':'Over 30 km/h with chains for {0} s (top speed {1} km/h): follow the chain instructions, usually 30 km/h or less.',
  '山路大雪：抵達':'Heavy snow mountain road: arrived',
  '雪地・チェーン規制':'Snow · チェーン規制','裝雪鏈（チェーン装着）':'Fitting chains (チェーン装着)','在チェーン着脱場停好了':'Stopped at the chain-fitting area',
  '開進チェーン着脱場':'Pull into the chain area','P 檔、手煞車、雙黃燈':'P, handbrake, hazards','穿反光背心、戴手套':'Hi-vis vest, gloves','找驅動輪（前輪）':'Find drive wheels (front)','找驅動輪（後輪）':'Find drive wheels (rear)','找驅動輪（看說明書）':'Find drive wheels (manual)',
  '雪鏈裝上兩個驅動輪':'Fit chains on drive wheels','開幾公尺後重新拉緊':'Drive a few m, retighten','時速 30 以下開':'Drive at 30 km/h or less',
  '開進チェーン着脱場（或休息站停車場），不在本線、路肩裝':'Pull into the chain-fitting area (or a rest-area car park), never on the road or shoulder','P 檔、拉手煞車、開雙黃燈':'Shift to P, set the handbrake, turn on the hazards','穿反光背心、戴手套，人站在離車道遠的一側':'Put on a hi-vis vest and gloves, stand on the side away from traffic',
  '找驅動輪：這台是前輪驅動＝兩個前輪':'Find the drive wheels: this car is front-wheel drive = both front wheels','找驅動輪：這台是後輪驅動＝兩個後輪':'Find the drive wheels: this car is rear-wheel drive = both rear wheels','找驅動輪：四驅車看說明書指定的輪子（多半是前輪）':'Find the drive wheels: on a 4WD, use the wheels the manual specifies (usually the front)',
  '照說明書把雪鏈裝上兩個驅動輪':'Fit the chains on both drive wheels following the instructions','慢慢開幾公尺後停下，重新拉緊':'Drive a few meters slowly, stop and retighten','時速 30 以下（照雪鏈說明）；出規制區在安全處拆下':'Drive at 30 km/h or less (per the chain instructions); remove them somewhere safe after the zone',
  '直接停在路肩裝':'Fit them on the shoulder','有雪胎就不用裝':'Winter tires are enough','裝在後輪就好':'Rear wheels are fine','裝在前輪就好':'Front wheels are fine','四驅不用裝':'4WD needs no chains',
  '路肩和本線旁邊很危險，後車可能滑過來：一定要開到チェーン着脱場、休息站這種安全的地方。':'The shoulder next to traffic is dangerous; a car behind can slide into you. Always use a chain-fitting area or rest area.',
  'チェーン規制時雪胎也要裝雪鏈，沒裝不能進入規制區。':'Under チェーン規制, winter tires also need chains; you cannot enter the zone without them.',
  '雪鏈要裝在驅動輪：這台是前輪驅動，要裝兩個前輪。後輪驅動的車才裝後輪，四驅看說明書。':'Chains go on the drive wheels: this car is front-wheel drive, so both front wheels. Rear-wheel-drive cars use the rear; for 4WD check the manual.',
  '雪鏈要裝在驅動輪：這台是後輪驅動，要裝兩個後輪。四驅看說明書。':'Chains go on the drive wheels: this car is rear-wheel drive, so both rear wheels. For 4WD check the manual.',
  '四驅也要裝：チェーン規制時所有車都要裝雪鏈，裝哪兩輪看說明書。':'4WD too: under チェーン規制 every car needs chains; the manual says which two wheels.',
  '事故後':'After a crash','事故處理（一般道路）':'After an accident (local road)','路口前擦撞前車，兩台車都還能開':'Bumped the car ahead before an intersection; both cars can still drive','事故處理（高速公路）':'After an accident (expressway)','高速公路上追撞，車停在路肩':'Rear-end crash on the expressway; car stopped on the shoulder',
  '立刻停車，不離開現場':'Stop; stay at the scene','雙黃燈，能動就移到路邊':'Hazards; move aside if you can','有人受傷打 119、急救':'Injured? Call 119, first aid','打 110 報警':'Call the police (110)','打給租車公司':'Call the rental company','記下對方資料、拍照':'Note their details, photos','不私下和解':'No private settlement',
  '立刻停車，不能離開現場':'Stop at once; do not leave the scene','開雙黃燈，能動就把車移到路邊':'Turn on the hazards; move the car to the roadside if it can be driven','確認有沒有人受傷：有就打 119，能做就急救':'Check for injuries: if anyone is hurt call 119 and give first aid if you can','打 110 報警（再小的事故都要）':'Call 110 for the police (even for a minor accident)',
  '打給租車公司，照指示處理':'Call the rental company and follow their instructions','記下對方姓名、電話、車牌、保險，拍照':"Note the other party's name, phone, plate and insurer; take photos",'不私下和解、不簽文件；之後申請交通事故證明書':"Don't settle privately or sign anything; later apply for the accident certificate",
  '對方說不用報警，私下給錢':'They say skip the police, pay cash','先問租車公司要不要報警':'Ask the rental firm if police needed','先把車開走再說':'Drive away first',
  '不行：日本法律規定一定要報警。沒報警就沒有「交通事故證明書」，租車的補償也可能不能用。':'No: Japanese law requires you to report it. Without a police report there is no accident certificate, and the rental coverage may not apply.',
  '報警不用問，一定要報。報警後再聯絡租車公司。':"You don't need to ask: always call the police, then contact the rental company.",
  '離開現場違法（道路交通法第 72 條）。要先停車、救人、防止危險、報警。':'Leaving the scene is illegal (Road Traffic Act Art. 72). Stop, help the injured, prevent further danger and report it first.',
  '雙黃燈，停到路肩':'Hazards; stop on the shoulder','發炎筒＋三角警示牌':'Flare + warning triangle','所有人到護欄外':'Everyone behind the guardrail','有人受傷打 119':'Injured? Call 119','打 110／緊急電話':'Call 110 / emergency phone','不私下和解，等警察':'No settlement; wait for police',
  '開雙黃燈，車停到路肩':'Turn on the hazards and stop on the shoulder','點發炎筒、在車後放三角警示牌（走護欄外側過去）':'Light a flare and place the warning triangle behind the car (walk outside the guardrail)','所有人到護欄外安全的地方':'Everyone goes to a safe place behind the guardrail','確認傷者：有人受傷打 119':'Check for injuries: call 119 if anyone is hurt',
  '打 110（或路邊緊急電話、#9910）':'Call 110 (or use a roadside emergency phone or #9910)','聯絡租車公司，照指示處理':'Contact the rental company and follow their instructions','不私下和解，等警察處理':"Don't settle privately; wait for the police",
  '大家留在車裡等':'Everyone waits in the car','站在車後揮手提醒':'Stand behind the car and wave','車內不安全：後車可能再撞上來。所有人要到護欄外。':'The car is not safe: another vehicle may hit it. Everyone must get behind the guardrail.','站在車道上很危險：用發炎筒和三角警示牌，人到護欄外。':'Standing in the lane is dangerous: use the flare and triangle, and get behind the guardrail.',
  [EMG_NOC]:'Rental tip: the collision damage waiver only covers your share of repair and liability costs. You usually still pay the NOC (non-operation charge) for the days the car cannot be rented out, typically about ¥20,000 if you can drive it back and ¥50,000 if not (varies by company; check your contract).',
  '點錯 {0} 次。雪鏈在大雪前先在家練一次，第一次在冷天雪地裡裝很難。':'{0} wrong taps. Practice fitting chains at home before the snow; doing it for the first time in the cold is hard.','順序全對 ✓':'All steps in the right order ✓',
  '雪鏈裝在驅動輪：前輪驅動裝前輪、後輪驅動裝後輪、四驅看說明書。':'Chains go on the drive wheels: front for front-wheel drive, rear for rear-wheel drive, check the manual for 4WD.','點錯 {0} 次。':'{0} wrong taps.',
  '停車、救人、防止危險、報警：道路交通法第 72 條規定的義務，再小的事故都要做。':'Stop, help the injured, prevent further danger and report it: duties under Road Traffic Act Art. 72, even for a minor accident.',
'✗ 順序不對：這一步還太早，先想想現在最優先要做什麼。':'✗ Wrong order: that step comes later. Think about what matters most right now.',
  '點這裡繼續':'Tap to continue','下一步（第 {0} 步）是哪一張？':'Which card is next (step {0})?','繼續開車':'Keep driving','再練一次':'Practice again','練高速公路版':'Try the expressway version','關閉':'Close',
  '練習事故處理':'Practice: after an accident','練習：一般道路的事故':'Practice: accident on a local road','練習：高速公路的事故':'Practice: accident on the expressway','4WD：看說明書':'4WD: check the manual','護欄外':'Behind rail','路肩':'Shoulder','本線':'Main road'});
 for(const[t,x]of EMG_ACC.road.traps.concat(EMG_ACC.hwy.traps))if(X[t]&&X[x]){X['✗ '+x]='✗ '+X[x];X['你選了「'+t+'」：'+x]='You chose “'+X[t]+'”: '+X[x];}
 for(const[t,x]of emgChainData().traps)if(X[x])X['✗ '+x]='✗ '+X[x];
 for(const x of['雪鏈要裝在驅動輪：這台是前輪驅動，要裝兩個前輪。後輪驅動的車才裝後輪，四驅看說明書。','雪鏈要裝在驅動輪：這台是後輪驅動，要裝兩個後輪。四驅看說明書。','四驅也要裝：チェーン規制時所有車都要裝雪鏈，裝哪兩輪看說明書。'])X['✗ '+x]='✗ '+X[x];
 try{Object.assign(I18N_EN,X);}catch(e){emgLog(e,'i18n');}EMG.i18n=X;}

/* ---------- 測試掛勾 ---------- */
try{if(window.__dojo)window.__dojo.emg16={EMG,build:emgBuild,pick:emgUiPick,close:emgUiClose,accOpen:emgAccOpen,chainData:emgChainData,lot:emgChainLot,prep:emgPrep,ACC:EMG_ACC,say:emgSay};}catch(e){}
/* ===== [1.6-EMG] end ===== */
