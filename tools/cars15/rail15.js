/* ---------- [1.5-CARS] 預覽：低矮的鐵道橋（ガード下）＋「高さ制限 3.3 m」 ----------
   預覽用的原型（使用者核准後已搬進 game15.js 的 R15／r15Build，那邊才是正式版；rail_shots.js 看到遊戲裡已經有就不再加這段）。
   位置：「日本交通規則練習」（規則 · 市區）最後的直路，s 1205（平交道 1100 之後 105 m、終點 1300 之前 95 m；附近沒有路口、停止線、斑馬線、標誌、停車場）。
   剛好在兩排房子的空檔（左右的房子在 1201.4 以前、1208.9 以後），路堤（寬 5 m、橋台 5.4 m）不會穿過房子。
   造型（原創，沒有鐵路公司標誌）：單線鋼板梁（深灰綠）跨過馬路，兩端混凝土橋台在路肩外（|d| 4.0 m，車子的牆在 3.85 m），
     兩側是混凝土擋土牆的路堤（寬 5 m）往外延伸 150 m，上面有道碴、枕木、鋼軌、電車線桿；梁的兩面下緣有黃黑斜紋防護板。
   淨高：路面（路中央、路邊取高的）到梁底 3.5 m → 標誌 3.5−0.2＝3.3 m，放在梁前 40 m（用 lowClear）。
   畫面：整座橋＋路堤＝1 個 mesh（visSiteMat，跟 ETC、隧道口同一個材質，不會多編譯 shader）。
   路堤經過的地方：路邊的樹、電線桿、房子等小東西（InstancedMesh 的單一個、或小的 Mesh）藏起來，免得插進路堤。 */
const R15={lv:'rules',s:1205.15,clr:3.5,ab:4.0,half:2.5,len:150,mesh:null,hid:0,big:[]};
function r15Build(lv){if(!lv||lv.key!==R15.lv)return;R15.hid=0;const s0=R15.s,p=posAt(s0,0),R0=CM.raw,b=new CM.Buf();
 const CON=R0(0x9a978f),COND=R0(0x86837c),CONL=R0(0xa9a69e),STL=R0(0x4b5752),STD=R0(0x343b38),BAL=R0(0x6d675e),SLP=R0(0x5a4a3c),RAIL=R0(0x6f6a66),YL=R0(0xe8c200),BK=R0(0x1f1f1f),POLE=R0(0x8d9196),WIRE=R0(0x2b2b2b);
 // 路面最高點（路中央或路邊）往上 3.5 m＝梁底
 const yr=Math.max(0,posAt(s0,3.85).y-p.y,posAt(s0,-3.85).y-p.y,posAt(s0-R15.half,0).y-p.y,posAt(s0+R15.half,0).y-p.y);
 const GB=yr+R15.clr,GT=GB+1.05,DT=GT+.06,BT=DT+.32,RT=BT+.17,AB=R15.ab,H=R15.half,LEN=R15.len;R15.gb=GB;
 const box=(x0,x1,y0,y1,z0,z1,col)=>{const g=new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.geo(g,col);};
 const ter=x=>{try{return visTerrYsafe(s0,x)-p.y;}catch(e){return 0;}};
 // 橋台（路肩外）＋路堤的擋土牆：每 6 m 一段，底部接地形
 for(const sg of[1,-1]){box(sg*AB,sg*(AB+1.3),Math.min(-.4,ter(sg*(AB+.6))-.4),GT-.04,-H-.2,H+.2,CON);
  box(sg*AB-sg*.01,sg*(AB+.02),-.05,1.1,-H-.21,-H+.5,YL);   // 橋台角的黃色（看得出路邊有東西）
  for(let x=AB+1.3;x<LEN;x+=6){const x1=Math.min(LEN,x+6),yb=Math.min(ter(sg*x),ter(sg*x1))-.5;if(yb>DT-1)break;const col=((x/6)|0)%3===0?COND:((x/6)|0)%3===1?CON:CONL;
   box(sg*x,sg*x1,yb,DT,-H,H,col);box(sg*x,sg*x1,DT,DT+.12,-H-.05,-H+.25,CONL);box(sg*x,sg*x1,DT,DT+.12,H-.25,H+.05,CONL);}}
 // 鋼板梁：兩根主梁（下翼板＝梁底）、梁之間的橋面板（底下暗色）、橫向支撐
 const GX=AB+.9;for(const z of[-1.45,1.45]){box(-GX,GX,GB,GB+.05,z-.26,z+.26,STL);box(-GX,GX,GB+.05,GT-.05,z-.03,z+.03,STL);box(-GX,GX,GT-.05,GT,z-.24,z+.24,STL);
  for(let x=-GX+.6;x<GX;x+=1.2)box(x-.03,x+.03,GB+.1,GT-.08,z-.12,z+.12,STD);}   // 補剛材
 box(-GX,GX,GT,DT,-2.05,2.05,STD);for(let x=-GX+1;x<GX;x+=2.2)box(x-.04,x+.04,GB+.35,GT-.05,-1.4,1.4,STD);
 // 防護板（黃黑斜紋）：梁兩面的下緣
 for(const z of[-1.73,1.73]){const zz=z+Math.sign(z)*.02,y0=GB,y1=GB+.42,n=[0,0,Math.sign(z)];box(-GX,GX,y0,y1,z-.02,z+.02,BK);
  for(let x=-GX;x<GX-.01;x+=.5){const a=Math.max(-GX,x),c=Math.min(GX,x+.25);b.quad([a,y0,zz],[c,y0,zz],[Math.min(GX,a+.12),y1,zz],[Math.min(GX,c+.12),y1,zz],YL,n);}}
 // 橋上的欄杆
 for(const z of[-2.0,2.0]){for(let x=-GX;x<=GX+.01;x+=1.4)box(x-.03,x+.03,DT,DT+1.1,z-.03,z+.03,STL);box(-GX,GX,DT+1.05,DT+1.12,z-.04,z+.04,STL);box(-GX,GX,DT+.55,DT+.6,z-.02,z+.02,STL);}
 // 道碴、枕木、鋼軌（整條）；枕木只放在橋附近 40 m（遠的看不到）
 for(const sg of[1,-1]){b.quad([0,BT,-1.5],[sg*LEN,BT,-1.5],[0,DT,-2.0],[sg*LEN,DT,-2.0],BAL,[0,1,-1]);b.quad([0,BT,1.5],[sg*LEN,BT,1.5],[0,DT,2.0],[sg*LEN,DT,2.0],BAL,[0,1,1]);}
 box(-LEN,LEN,DT,BT,-1.5,1.5,BAL);for(let x=-40;x<=40;x+=.62)box(x-.1,x+.1,BT,BT+.08,-1.05,1.05,SLP);
 for(const z of[-.535,.535])box(-LEN,LEN,BT+.08,RT,z-.035,z+.035,RAIL);
 // 電車線桿（一側，30 m 一支）＋電車線
 for(let x=-LEN+10;x<LEN;x+=30){const xx=Math.abs(x)<GX+1?Math.sign(x||1)*(GX+2):x;box(xx-.13,xx+.13,DT,DT+6.2,2.06,2.32,POLE);box(xx-.05,xx+.05,DT+5.5,DT+5.62,0,2.2,POLE);}
 box(-LEN,LEN,RT+5.0,RT+5.03,-.015,.015,WIRE);box(-LEN,LEN,RT+5.6,RT+5.63,-.015,.015,WIRE);
 const m=new THREE.Mesh(b.build(),visSiteMat);m.position.set(p.x,p.y,p.z);m.rotation.y=p.h;m.userData.r15=1;world.add(m);R15.mesh=m;m.updateMatrixWorld(true);
 r15Hide();queueMicrotask(()=>{try{r15Hide();}catch(e){R15.err=String(e);}});}
// 路堤經過的地方：小東西藏起來（建好後再跑一次，接得到後來才加的東西）
function r15Hide(){const m=R15.mesh,H=R15.half,LEN=R15.len;if(!m||!m.parent)return;
 const inv=new THREE.Matrix4().copy(m.matrixWorld).invert(),M=new THREE.Matrix4(),V=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);let hid=0;const big=[];
 const inBand=(v,pad)=>Math.abs(v.z)<H+.5+pad&&Math.abs(v.x)>3.9&&Math.abs(v.x)<LEN+5;
 world.traverse(o=>{if(o===m||!o.isMesh||o.isSprite)return;
  if(o.isInstancedMesh){let ch=false;o.updateMatrixWorld(true);const g=o.geometry;if(g&&!g.boundingSphere)g.computeBoundingSphere();const r0=g&&g.boundingSphere?g.boundingSphere.radius:1;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);V.setFromMatrixPosition(M);const sc=Math.max(Math.hypot(M.elements[0],M.elements[1],M.elements[2]),Math.hypot(M.elements[8],M.elements[9],M.elements[10]));if(sc<1e-6)continue;
    V.applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(inBand(V,r0*sc*.75+.5)){o.setMatrixAt(i,Z);ch=true;hid++;}}if(ch)o.instanceMatrix.needsUpdate=true;return;}   // 房子是 1×1×1 的盒子放大：用放大後的大小算佔地
  const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(!bs)return;V.copy(bs.center).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
  const r=bs.radius*Math.max(o.matrixWorld.getMaxScaleOnAxis(),1e-6);if(r<12&&inBand(V,r*.5)){o.visible=false;hid++;}else if(r>=12&&Math.abs(V.z)<r+H&&Math.abs(V.x)<LEN+r&&Math.abs(V.x)>3.9-r)big.push((o.material&&o.material.type||'')+':'+Math.round(r)+'@'+Math.round(V.x)+','+Math.round(V.z));});
 R15.hid=(R15.hid||0)+hid;R15.big=big.slice(0,12);}
{const _bw=buildWorld;buildWorld=function(lv){try{if(lv&&lv.key===R15.lv)lv.lowClear=[{s:R15.s-1.95,clr:R15.clr}];}catch(e){}const r=_bw.apply(this,arguments);try{r15Build(lv);}catch(e){console.error(e);R15.err=String(e);}return r;};}
window.__r15=R15;
