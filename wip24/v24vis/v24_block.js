/* ===== [VIS] v24 畫面：季節風景、五條新路線的景色、車內升級、街景、效果、效能、三台新車的模型 =====
   全部純視覺（不改物理、碰撞、AI、GAME_VERSION）；建立 THREE 物件、產生景物時 Math.random 換成自己的序列（seeded 測試不變）。
   ── 和遊戲同事的接法（g24.js 還沒出來前先用 stub；名字對上就直接用） ──
     window.__v24routes：[{key, theme:'fuji'|'hakone'|'aso'|'miyako'|'hakodate', season?}] 或 {key:{…}}；沒有就看 lv.v24theme／lv.key／lv.region 的名字
     季節：lv.season＝'summer'|'autumn'|'spring'（美瑛・富良野夏、白川鄉秋、輕井澤春）
     window.__v24cars：[{key|type, body:'ev'|'camper'|'tallkei'}] → 車型幾何；或直接用 type 'ev'／'camper'／'tallkei'
     window.__v24force（只給截圖、測試用）：{scene, season} 強制套某個景色
   ── 內容 ──
     1. 季節：美瑛夏（花田拼布、薰衣草田壟、山丘、一棵樹、白楊並木）、白川鄉秋（紅葉、合掌造、落葉粒子、路上的落葉）、輕井澤春（櫻花、花瓣粒子、新綠、落葉松）
     2. 新路線：富士五湖（天際線的富士山＋雪頂、湖面倒影）、箱根・伊豆（杉林、溫泉街、湯煙）、阿蘇（草原、牛、火山煙）、
        宮古・石垣（土耳其藍漸層海、白沙、長橋、甘蔗田、紅瓦屋頂＋屋頂獅子）、函館・小樽（港、紅磚倉庫、路面電車軌道與架空線、煤氣燈風路燈）
     3. 車內：ETC 機（LED）、儀表板與座椅的皮革紋＋縫線、擋風玻璃上的儀表板倒影、夜間儀表背光與車頂燈、側後照鏡（高畫質：低解析度即時畫面；其他：漸層）
     4. 街景：商店街（遮雨棚、自動門）、更多房型、機車／速克達、消防栓、三角錐、垃圾集中處、夜間發光招牌
     5. 效果：輕微 bloom、遠景輕微景深（高畫質）、水面波紋與倒影、速度感（FOV 與輕微晃動）
     6. 效能：遠處樹木換成看板（impostor）、景物分塊、先建起點附近、其餘在 idle 時間建；依品質等級裁減
     7. 新車：EV（平滑車身、沒有水箱罩、充電口）、露營車（駕駛座上方延伸的車廂、窗、門）、高頂輕自動車 */
const V24={U:rng(24024),R:rng(24021),t:0,info:null,post:null,fx:{fov0:null}};
function v24NR(fn){const mr=Math.random;Math.random=V24.U;try{return fn();}finally{Math.random=mr;}}
const v24get=v=>{try{return typeof v==='function'?v():v;}catch(e){return null;}};
const V24_SYN={kawaguchiko:'fuji',fujigoko:'fuji',fuji5:'fuji',izu:'hakone',ishigaki:'miyako',yaeyama:'miyako',okinawa_isl:'miyako',otaru:'hakodate'};
function v24Info(lv){lv=lv||L;if(!lv||lv.quiz||lv.pad)return{};const F=window.__v24force||{},k=((lv.key||'')+' '+(lv.region||'')+' '+(lv.v24theme||'')).toLowerCase();
 let th=lv.v24theme||lv.theme24||null,se=null;const RT=v24get(window.__v24routes);
 if(RT){const r=Array.isArray(RT)?RT.find(q=>q&&(q.key===lv.key||q.id===lv.key||q.level===lv.key)):RT[lv.key];if(r){th=th||r.theme||r.scenery||r.region||r.key;se=r.season||null;}}
 if(!th)th=/fuji|kawaguchi/.test(k)?'fuji':/hakone|izu/.test(k)?'hakone':/\baso\b|aso_/.test(k)?'aso':/miyako|ishigaki|yaeyama/.test(k)?'miyako':/hakodate|otaru/.test(k)?'hakodate':null;
 if(th){th=String(th).toLowerCase();th=V24_SYN[th]||th;if(!['fuji','hakone','aso','miyako','hakodate'].includes(th))th=null;}
 se=F.season||se||(lv.season&&lv.season!=='winter'&&lv.season!=='all'?lv.season:null);
 const reg=/biei|furano/.test(k)?'biei':/gifu|shirakawa/.test(k)?'shira':/karuizawa/.test(k)?'karu':null;
 let sc=F.scene||null;if(!sc){if(th)sc=th;else if(reg==='biei'&&se==='summer')sc='biei_summer';else if(reg==='shira'&&se==='autumn')sc='shira_autumn';else if(reg==='karu'&&se==='spring')sc='karu_spring';}
 const town=!!(lv.town||lv.urban||lv.key==='city'||lv.key==='rain'||lv.key==='citysnow');
 return{scene:sc,season:se,town,winter:!se&&(!lv.season||lv.season==='winter')&&!lv.g19};}
// spring on the v19 route framework → summer ground and trees (the game agent may set lv.season='spring')
{const _sn=v19SeaN;v19SeaN=function(lv){const s=v19Sea(lv);return s==='spring'?1:_sn(lv);};}

/* ---------- 景物分塊：每 200 m 一塊，各塊自己的亂數（建立順序不影響結果）；起點附近先建、其餘在 idle 時間建 ---------- */
const V24S={CH:200,on:false,list:[],done:new Set(),q:[],chunks:[],grp:null,mat:null,lit:null,win:null,sign:null,tier:-1,stats:null,lv:null,cell:null,ex:[]};
function v24Mats(){if(V24S.mat)return;V24S.mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});V24S.lit=new THREE.MeshBasicMaterial({vertexColors:true});
 V24S.win=new THREE.MeshBasicMaterial({vertexColors:true});V24S.sign=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});}
function v24Begin(lv){V24S.on=false;V24S.list.length=0;V24S.done.clear();V24S.q.length=0;V24S.chunks.length=0;V24S.grp=null;V24S.tier=-1;V24S.stats={built:0,tris:0,ms:0};V24S.lv=lv;V24.lakes=[];V24.lakeN=0;V24.steamPts=[];V24.steamN=0;V24.bridge=0;V24.steam=null;
 const I=V24.info=v24Info(lv);if(!world||!lv||lv.quiz||lv.pad||!pts.length)return;if(!I.scene&&!(I.town&&!I.winter))return;
 const cell=new Map(),K=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);for(let i=0;i<pts.length;i+=2){const p=pts[i],k=K(p.x,p.z);let a=cell.get(k);if(!a)cell.set(k,a=[]);a.push(p);}V24S.cell=cell;
 const ex=[],X=(a,b,dm)=>ex.push([a,b,dm==null?1e9:dm]);
 for(const e of lv.etc||[])X(e.s-70,e.s+70);if(lv.PARK)X(lv.PARK[0]-30,lv.PARK[1]+30);if(lv.lot)X(lv.lot[0]-15,lv.lot[1]+15);if(lv.g19lot)X(lv.g19lot[0]-40,lv.g19lot[1]+60);
 if(lv.tunnel)X(lv.tunnel.s0-60,lv.tunnel.s1+60);if(lv.MERGE)X(lv.MERGE-260,lv.MERGE+60,30);
 for(const sp of(typeof GRU!=='undefined'&&GRU.spots)||[]){const l=sp.len||0;if(sp.k==='tunnel')X(sp.s-50,sp.s+l+50);else if(sp.R||sp.k==='rturn'||sp.k==='lturn'||sp.k==='exit'||sp.k==='stop'||sp.k==='rail')X(sp.s-30,sp.s+l+(sp.R||0)+40,40);else if(sp.k==='merge'||sp.k==='etc')X(sp.s-60,sp.s+l+60,30);}
 for(const c of CR)X(c-20,c+30,30);V24S.ex=ex;
 v24Mats();const g=new THREE.Group();g.userData.v24s=true;g.userData.g8=true;world.add(g);V24S.grp=g;V24S.on=true;
 const n=Math.ceil(totalLen/V24S.CH)+1,s0=lv.startS||0;for(let k=0;k<n;k++)V24S.list.push(k);
 V24S.q=V24S.list.slice().sort((a,b)=>Math.abs(a*V24S.CH+100-s0)-Math.abs(b*V24S.CH+100-s0));
 for(let i=0;i<3&&V24S.q.length;i++)v24BuildChunk(V24S.q.shift());       // the first chunks (where the run starts) right away
 v24Sky(lv);v24Idle();}
// idle building: one chunk per idle slice (requestIdleCallback, or a 0 ms timeout); always build what the camera is about to see
function v24Idle(){if(!V24S.on||!V24S.q.length)return;const run=dl=>{if(!V24S.on)return;const t0=performance.now();while(V24S.q.length&&(dl?dl.timeRemaining()>4:performance.now()-t0<6)){v24BuildChunk(V24S.q.shift());if(!dl)break;}if(V24S.q.length)v24Idle();};
 if(window.requestIdleCallback)requestIdleCallback(run,{timeout:400});else setTimeout(()=>run(null),16);}
function v24Need(){if(!V24S.on||!V24S.q.length)return;const s=typeof sim!=='undefined'&&sim?sim.s:0;let n=0;
 for(let i=0;i<V24S.q.length&&n<2;i++){const k=V24S.q[i],c=k*V24S.CH+100;if(c>s-260&&c<s+560){V24S.q.splice(i,1);i--;v24BuildChunk(k);n++;}}}
// placement test: radius r around posAt(s,d) keeps clear of every road point, the event zones and the chunk's own props
function v24Ok(C,s,d,r,minD){if(s<15||s>totalLen-15)return false;for(const[a,b,dm]of V24S.ex)if(s>a&&s<b&&Math.abs(d)<dm)return false;
 const p=posAt(s,d),min=(minD!=null?minD:6)+r;if(Math.abs(d)<min)return false;const cx=Math.floor(p.x/20),cz=Math.floor(p.z/20),m2=Math.max(min,r+6);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=V24S.cell.get((cx+i)+','+(cz+j));if(!a)continue;for(const q of a){const dx=q.x-p.x,dz=q.z-p.z,need=Math.abs(q.s-s)<40?min:m2;if(dx*dx+dz*dz<need*need)return false;}}
 for(const f of C.foot)if((f[0]-p.x)**2+(f[1]-p.z)**2<(f[2]+r)**2)return false;return true;}
const v24gy=(s,d)=>visTerrYsafe(s,d);
// a prop in the chunk: local frame (x along the road, y up, z towards the road), same layout as the v21 props so their helpers work here
function v24Prop(C,s,d,prio,fn,yaw,r){const p=posAt(s,d),side=d>=0?1:-1,lx=Math.cos(p.h),lz=-Math.sin(p.h);let Zx=-side*lx,Zz=-side*lz;
 if(yaw){const c=Math.cos(yaw),sn=Math.sin(yaw),x=Zx*c-Zz*sn,z=Zx*sn+Zz*c;Zx=x;Zz=z;}const Xx=Zz,Xz=-Zx,y0=C.gy?C.gy(s,d):v24gy(s,d),pr=prio|0;
 const T=a=>[p.x+a[0]*Xx+a[2]*Zx,y0+a[1],p.z+a[0]*Xz+a[2]*Zz];const ctx={T,y0,L:C.L[pr],E:C.E[pr],W:C.W[pr],N:C.N[pr],x:p.x,z:p.z,Xx,Xz,Zx,Zz,s,d};fn(ctx);if(r)C.foot.push([p.x,p.z,r]);return ctx;}
function v24Put(C,s,d,r,prio,fn,yaw,minD){if(!v24Ok(C,s,d,r,minD))return false;v24Prop(C,s,d,prio,fn,yaw,r);return true;}
function v24BuildChunk(k){if(V24S.done.has(k))return;V24S.done.add(k);const t0=performance.now(),lv=V24S.lv,I=V24.info,s0=k*V24S.CH,s1=Math.min(totalLen,s0+V24S.CH);if(s0>=totalLen)return;
 const C={k,s0,s1,L:[[],[],[]],E:[[],[],[]],W:[[],[],[]],N:[[],[],[]],foot:[],R:rng(240000+k*7919+(lv.key||'').length*131),tc:[]};
 v24NR(()=>{try{const G=V24G[I.scene];if(G)G(C,lv);if(I.town&&!I.winter||V24_TOWN[I.scene])v24Street(C,lv);}catch(e){__elog(e,'v24 chunk');}});
 if(C.tc.length)v24ClearTrees(C.tc);
 while(V24.lakeN<V24.lakes.length)v24LakeMesh(V24.lakes[V24.lakeN++]);if(V24.steamN!==V24.steamPts.length){V24.steamN=V24.steamPts.length;if(V24S.grp)v24Steam();}
 for(const[parts,mat,kind]of[[C.L,V24S.mat,'L'],[C.E,V24S.lit,'E'],[C.W,V24S.win,'W'],[C.N,V24S.sign,'N']]){const m=v21sMesh(parts,mat,kind);if(!m)continue;m.userData.v24k=k;V24S.grp.add(m);V24S.chunks.push(m);V24S.stats.tris+=m.userData.v21s.cut[2]/3;}
 V24S.tier=-1;V24S.stats.built++;V24S.stats.ms+=performance.now()-t0;}
// hide the existing tree instances that stand inside a new building / field
function v24ClearTrees(list){const M=new THREE.Matrix4(),P=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const f of list){x0=Math.min(x0,f[0]-f[2]);x1=Math.max(x1,f[0]+f[2]);z0=Math.min(z0,f[1]-f[2]);z1=Math.max(z1,f[1]+f[2]);}
 for(const o of treeIMs){let ch=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);P.setFromMatrixPosition(M);if(P.x<x0||P.x>x1||P.z<z0||P.z>z1)continue;if(M.elements[0]===0&&M.elements[5]===0)continue;
   for(const f of list)if((f[0]-P.x)**2+(f[1]-P.z)**2<f[2]*f[2]){o.setMatrixAt(i,Z);ch=true;break;}}if(ch)o.instanceMatrix.needsUpdate=true;}}
function v24Tier(){const t=QL.lvl<=1?2:QL.lvl===2?1:0;if(t===V24S.tier)return;V24S.tier=t;for(const m of V24S.chunks)m.geometry.setDrawRange(0,m.userData.v21s.cut[t]);}
function v24SceneFrame(){if(!V24S.on)return;v24Need();v24Tier();const k=TOD.key,night=k==='night'||k==='dusk',dawn=k==='dawn';
 V24S.lit.color.setScalar(night?1.05:dawn?.9:.82);V24S.mat.color.setScalar(k==='night'?.5:k==='dusk'?.8:1);V24S.sign.color.setScalar(night?1.25:.7);
 const cam=camera.position,far=QL.lvl>=3?320:QL.lvl>=2?420:560;
 for(const m of V24S.chunks){const bs=m.geometry.boundingSphere,d=bs.center.distanceTo(cam)-bs.radius;m.visible=d<far&&(m.material===V24S.win?(night||dawn):m.material===V24S.sign?night:true);}}

/* ---------- 共用造型（都畫進分塊的合併緩衝） ---------- */
const V24_ICO=(()=>{const g=new THREE.IcosahedronGeometry(1,0).toNonIndexed(),p=g.attributes.position,o=[];for(let i=0;i<p.count;i++)o.push([p.getX(i),p.getY(i),p.getZ(i)]);return o;})();
const V24_ICO1=(()=>{const g=new THREE.IcosahedronGeometry(1,1).toNonIndexed(),p=g.attributes.position,o=[];for(let i=0;i<p.count;i++)o.push([p.getX(i),p.getY(i),p.getZ(i)]);return o;})();
const vc=(h,k)=>v21sCol(h,k);
// lumpy blob (canopy): icosahedron with a little per-vertex noise, light from above (top lighter)
function v24Blob(C,B,x,y,z,rx,ry,rz,col,fine,seed){const V=fine?V24_ICO1:V24_ICO,T=C.T,o=T([x,y,z]),sd=seed||0;
 for(let i=0;i<V.length;i+=3){const P=[0,1,2].map(j=>{const v=V[i+j],n=1+.16*Math.sin(v[0]*5.1+sd)*Math.cos(v[2]*4.3+v[1]*3+sd);return T([x+v[0]*rx*n,y+v[1]*ry*n,z+v[2]*rz*n]);});
  const vy=(V[i][1]+V[i+1][1]+V[i+2][1])/3,k=.78+.3*vy;v21sTri(B,P[0],P[1],P[2],[col[0]*k,col[1]*k,col[2]*k],o);}}
function v24Trunk(C,x,z,h,r,col){v21sCyl(C,C.L,x,z,-.3,h,r,r*.7,5,col||vc('#5a4636'));}
// broadleaf tree with a cluster of canopy blobs (sakura / maple / fresh green / big lone tree)
function v24Tree(C,R,x,z,h,w,cols,trunk){v24Trunk(C,x,z,h*.55,Math.max(.12,w*.07),trunk);const n=3+(R()*3|0);
 for(let i=0;i<n;i++){const a=R()*6.28,r=w*(.15+R()*.3),c=cols[R()*cols.length|0];v24Blob(C,C.L,x+Math.cos(a)*r,h*(.62+R()*.25),z+Math.sin(a)*r,w*(.38+R()*.18),h*(.2+R()*.1),w*(.38+R()*.18),c,w>3,R()*9);}
 v24Blob(C,C.L,x,h*.8,z,w*.5,h*.28,w*.5,cols[0],w>3,R()*9);}
function v24Larch(C,R,x,z,h,col){v24Trunk(C,x,z,h*.3,.14);v21sCone(C,C.L,x,z,h*.18,h,h*.17,6,col);}
function v24Poplar(C,R,x,z,h){v24Trunk(C,x,z,h*.2,.16);v24Blob(C,C.L,x,h*.58,z,h*.12,h*.42,h*.12,vc(R()<.5?'#3f6a2c':'#4c7a33'),false,R()*9);}
// field patch in road coordinates (s,d), following the ground; stripes along s for lavender / crop rows
function v24Field(C,B,sA,sB,dA,dB,col,o){const ns=Math.max(2,Math.ceil((sB-sA)/10)),nd=Math.max(2,Math.ceil(Math.abs(dB-dA)/10)),Pt=(s,d)=>{const p=posAt(s,d);return[p.x,v24gy(s,d)+(o&&o.lift||.12),p.z];};
 const G=[];for(let i=0;i<=ns;i++){const row=[];for(let j=0;j<=nd;j++)row.push(Pt(sA+(sB-sA)*i/ns,dA+(dB-dA)*j/nd));G.push(row);}
 for(let i=0;i<ns;i++)for(let j=0;j<nd;j++){const a=G[i][j],b=G[i+1][j],c=G[i+1][j+1],d=G[i][j+1],dn=[(a[0]+c[0])/2,(a[1]+c[1])/2-5,(a[2]+c[2])/2];v21sQuad(B,a,b,c,d,col,dn);}
 C.tc.push(...[[sA,dA],[sB,dA],[sA,dB],[sB,dB],[(sA+sB)/2,(dA+dB)/2]].map(([s,d])=>{const p=posAt(s,d);return[p.x,p.z,Math.max(sB-sA,Math.abs(dB-dA))*.42];}).slice(4));
 return G;}
// rows on a field: low triangular ridges (lavender bushes, sugar cane hedges, potato rows) running along s
function v24Rows(C,B,sA,sB,dA,dB,step,h,w,col,col2,jag){for(let d=dA+step/2;(dB>dA?d<dB:d>dB);d+=(dB>dA?step:-step)){for(let s=sA;s<sB-1;s+=4){const e=Math.min(sB,s+4),p0=posAt(s,d),p1=posAt(e,d),y0=v24gy(s,d),y1=v24gy(e,d),cs=Math.cos(p0.h)*w/2,sn=-Math.sin(p0.h)*w/2;
  const hh0=h*(jag?.75+.5*Math.abs(Math.sin(s*1.7+d)):1),hh1=h*(jag?.75+.5*Math.abs(Math.sin(e*1.7+d)):1),cc=col2&&((s/4|0)+(d/step|0))%3===0?col2:col;
  const A=[p0.x-cs,y0+.1,p0.z-sn],Bq=[p1.x-cs,y1+.1,p1.z-sn],Cq=[p1.x,y1+hh1,p1.z],D=[p0.x,y0+hh0,p0.z],A2=[p0.x+cs,y0+.1,p0.z+sn],B2=[p1.x+cs,y1+.1,p1.z+sn],o=[p0.x,y0-1,p0.z];
  v21sQuad(B,A,Bq,Cq,D,cc,o);v21sQuad(B,B2,A2,D,Cq,cc.map(v=>v*.82),o);}}}
// any THREE / CM geometry merged into the chunk in the prop's local frame (vertex colours or one colour)
function v24Geo(C,B,g,col){const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,{Xx,Xz,Zx,Zz}=C,cc=col;
 for(let i=0;i<p.count;i++){const w=C.T([p.getX(i),p.getY(i),p.getZ(i)]),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
  B.push(w[0],w[1],w[2],nx*Xx+nz*Zx,ny,nx*Xz+nz*Zz,cc?cc[0]:c.getX(i),cc?cc[1]:c.getY(i),cc?cc[2]:c.getZ(i));}}
/* ---------- 物件（新房型、街道傢俱、季節物件） ---------- */
const V24P={
 // gassho-zukuri farmhouse (generic): steep thatched gable (~60°), dark timber walls with white plaster, small windows in the gable ends
 gassho(C,R,w,dp){const hw=w/2,hd=dp/2,wall=vc('#4a3527'),pl=vc('#e8e2d2'),th=vc(['#7d6c55','#857258','#6f6150'][R()*3|0]),y1=2.3,h=hw*1.75;
  v21sBox(C,C.L,-hd,-1.5,-hw,hd,y1,hw,wall,wall);for(let x=-hd+1;x<hd-1;x+=2.2)v21sQuad(C.L,C.T([x,.5,hw+.02]),C.T([x+1.4,.5,hw+.02]),C.T([x+1.4,1.9,hw+.02]),C.T([x,1.9,hw+.02]),pl);
  C.wall=vc('#5a4232');v21sGable(C,C.L,-hd,hd,-hw,hw,y1,h,.9,th);C.wall=null;
  v21sBox(C,C.L,-hd-.95,y1+h-.25,-.35,hd+.95,y1+h+.25,.35,vc('#4f4538'));                                     // ridge cap
  for(const ex of[-hd-.01,hd+.01])for(let l=0;l<3;l++){const y=y1+.6+l*1.9,ww=(hw-.6)*(1-(l*1.9+.6)/h)*.8;if(ww<.4)continue;
   v21sQuad(C.L,C.T([ex,y,-ww]),C.T([ex,y,ww]),C.T([ex,y+1.1,ww]),C.T([ex,y+1.1,-ww]),vc('#2a2420'),C.T([0,y,0]));
   v21sQuad(C.W,C.T([ex*1.001,y+.1,-ww*.8]),C.T([ex*1.001,y+.1,ww*.8]),C.T([ex*1.001,y+1,ww*.8]),C.T([ex*1.001,y+1,-ww*.8]),vc('#ffcf8a'),C.T([0,y,0]));}},
 // western clapboard house (Hakodate / Karuizawa villas): pastel walls, white trim, steep gable, bay window
 western(C,R,w,dp){const hw=w/2,hd=dp/2,wall=vc(['#d9e3d2','#e8dcc0','#cfdbe6','#efe0d6','#e5e8e0'][R()*5|0]),tr=vc('#f4f4f0'),rf=vc(['#3b5a4a','#6a3a32','#3a4a66','#5a5a5a'][R()*4|0]),ht=5.8;
  C.wall=wall;v21sBox(C,C.L,-hw,-1.2,-hd,hw,ht,hd,wall,wall);v21sGable(C,C.L,-hw,hw,-hd,hd,ht,2.6,.45,rf);C.wall=null;
  for(let y=.4;y<ht;y+=.45)v21sBox(C,C.L,-hw-.02,y,hd,hw+.02,y+.03,hd+.03,wall.map(v=>v*.86));                  // clapboard shadow lines
  for(const f of[0,1])for(const x of[-hw*.55,hw*.55]){const y=.9+f*2.8;v21sBox(C,C.L,x-.55,y-.08,hd,x+.55,y+1.38,hd+.05,tr);v21sQuad(C.L,C.T([x-.45,y,hd+.06]),C.T([x+.45,y,hd+.06]),C.T([x+.45,y+1.3,hd+.06]),C.T([x-.45,y+1.3,hd+.06]),vc('#3e4a55'));
   if(R()<.5)v21sQuad(C.W,C.T([x-.42,y+.04,hd+.07]),C.T([x+.42,y+.04,hd+.07]),C.T([x+.42,y+1.25,hd+.07]),C.T([x-.42,y+1.25,hd+.07]),vc('#ffd9a0'));}
  v21sBox(C,C.L,-.7,-.2,hd,.7,2.3,hd+.9,tr,rf);                                                                   // porch
  v21sBox(C,C.L,-hw-.08,-1.2,hd-.08,-hw+.08,ht,hd+.04,tr);v21sBox(C,C.L,hw-.08,-1.2,hd-.08,hw+.08,ht,hd+.04,tr);},
 // machiya / old wooden townhouse: dark timber, lattice front, tiled eave between floors
 machiya(C,R,w,dp){const hw=w/2,hd=dp/2,wd=vc(['#3f2e22','#4a372a','#54402f'][R()*3|0]),rf=vc('#3a3d42'),ht=5.6;C.wall=wd;
  v21sBox(C,C.L,-hw,-1.2,-hd,hw,ht,hd,wd,wd);v21sGable(C,C.L,-hw,hw,-hd,hd,ht,1.5,.5,rf);v21sBox(C,C.L,-hw-.05,2.7,hd,hw+.05,2.95,hd+.8,rf);C.wall=null;
  for(let x=-hw+.3;x<hw-.3;x+=.16)v21sBox(C,C.L,x,.2,hd+.02,x+.05,2.5,hd+.08,vc('#6a5240'));                        // lattice (koshi)
  v21sQuad(C.W,C.T([-hw+.4,.4,hd+.01]),C.T([hw-.4,.4,hd+.01]),C.T([hw-.4,2.3,hd+.01]),C.T([-hw+.4,2.3,hd+.01]),vc('#ffc27a'));
  v21sBox(C,C.L,-hw*.6,3.3,hd,hw*.6,4.6,hd+.04,vc('#2a2622'));v21sBox(C,C.E,hw-.8,1.6,hd+.3,hw-.4,2.4,hd+.6,vc('#d8432e'));},   // upper lattice window + red lantern
 // small apartment block (3 floors), balconies, outside stair
 apart(C,R,w,dp){const hw=w/2,hd=dp/2,wall=vc(['#e2ded5','#d7d3ca','#cfc8bb','#e8e2d6'][R()*4|0]),fl=3,ht=fl*2.9;v21sBox(C,C.L,-hw,-1.2,-hd,hw,ht,hd,wall,vc('#a7aaad'));
  v21sBox(C,C.L,-hw-.1,ht,-hd-.1,hw+.1,ht+.5,hd+.1,wall.map(v=>v*.93));
  for(let f=0;f<fl;f++){const y=f*2.9;v21sBox(C,C.L,-hw+.3,y+.95,hd,hw-.3,y+1.05,hd+1.1,vc('#bdbab3'));v21sBox(C,C.L,-hw+.3,y+1.05,hd+1.02,hw-.3,y+2.0,hd+1.1,vc('#e9e7e1'));
   for(let x=-hw+1.2;x<hw-1;x+=2.6){v21sQuad(C.L,C.T([x,y+1.1,hd+.02]),C.T([x+1.6,y+1.1,hd+.02]),C.T([x+1.6,y+2.6,hd+.02]),C.T([x,y+2.6,hd+.02]),vc('#4b5864'));
    if(R()<.55)v21sQuad(C.W,C.T([x+.05,y+1.15,hd+.03]),C.T([x+1.55,y+1.15,hd+.03]),C.T([x+1.55,y+2.55,hd+.03]),C.T([x+.05,y+2.55,hd+.03]),vc(R()<.7?'#ffd79a':'#eef0f2'));}}
  for(let f=0;f<fl;f++)v21sBox(C,C.L,hw,f*2.9,-1,hw+1.2,f*2.9+.15,1,vc('#8f9296'));v21sBox(C,C.L,hw+1.1,-1.2,-1,hw+1.2,ht,1,vc('#8f9296'));},
 // Hokkaido barn with a gambrel tin roof + silo
 barn(C,R,w,dp){const hw=w/2,hd=dp/2,wall=vc(['#f0ede4','#b9442f','#e9e4d6'][R()*3|0]),rf=vc(['#b23a2a','#2f6a4a','#3a5a8a'][R()*3|0]),h=3.2,T=C.T,o=T([0,h,0]);C.wall=wall;
  v21sBox(C,C.L,-hw,-1.2,-hd,hw,h,hd,wall,wall);const k1=hd*.55,y1=h+1.6,y2=h+3.0;
  for(const s of[1,-1]){const a=s*(hd+.3),b=s*k1;v21sQuad(C.L,T([-hw-.3,h,a]),T([hw+.3,h,a]),T([hw+.3,y1,b]),T([-hw-.3,y1,b]),rf,o);v21sQuad(C.L,T([-hw-.3,y1,b]),T([hw+.3,y1,b]),T([hw+.3,y2,0]),T([-hw-.3,y2,0]),rf.map(v=>v*.9),o);}
  for(const x of[-hw,hw]){v21sQuad(C.L,T([x,h,-hd]),T([x,h,hd]),T([x,y1,k1]),T([x,y1,-k1]),wall,o);v21sTri(C.L,T([x,y1,-k1]),T([x,y1,k1]),T([x,y2,0]),wall,o);}C.wall=null;
  v21sCyl(C,C.L,hw+2.2,-hd+1.5,-1,9,1.4,1.4,10,vc('#dfe0dc'),vc('#9aa0a6'));v21sCone(C,C.L,hw+2.2,-hd+1.5,9,10.2,1.5,10,vc('#7a8086'));},
 // onsen ryokan: 4 floors, timber balconies, dark tiled roof, red lanterns at the entrance
 ryokan(C,R,w,dp){const hw=w/2,hd=dp/2,wall=vc(['#e6dfcf','#d9cfba','#c7b9a0'][R()*3|0]),wd=vc('#5a4130'),fl=3+(R()*2|0),ht=fl*3;C.wall=wall;
  v21sBox(C,C.L,-hw,-1.5,-hd,hw,ht,hd,wall,wall);v21sHip(C,C.L,-hw,hw,-hd,hd,ht,1.6,.7,vc('#3a3d44'));C.wall=null;
  for(let f=1;f<fl;f++){const y=f*3;v21sBox(C,C.L,-hw+.2,y-.15,hd,hw-.2,y,hd+.9,wd);v21sBox(C,C.L,-hw+.2,y,hd+.82,hw-.2,y+.9,hd+.9,wd.map(v=>v*1.2));
   for(let x=-hw+.7;x<hw-.8;x+=2.1){v21sQuad(C.L,C.T([x,y+.2,hd+.02]),C.T([x+1.5,y+.2,hd+.02]),C.T([x+1.5,y+2.3,hd+.02]),C.T([x,y+2.3,hd+.02]),vc('#504a42'));
    if(R()<.65)v21sQuad(C.W,C.T([x+.05,y+.25,hd+.03]),C.T([x+1.45,y+.25,hd+.03]),C.T([x+1.45,y+2.25,hd+.03]),C.T([x+.05,y+2.25,hd+.03]),vc('#ffcf8f'));}}
  v21sBox(C,C.L,-2.2,-.2,hd,2.2,2.6,hd+1.6,wd,vc('#3a3d44'));v21sQuad(C.E,C.T([-1.4,.1,hd+1.61]),C.T([1.4,.1,hd+1.61]),C.T([1.4,2.2,hd+1.61]),C.T([-1.4,2.2,hd+1.61]),vc('#f2d7a6'));
  for(const x of[-2.6,2.6]){v24Blob(C,C.E,x,2.1,hd+1.7,.22,.32,.22,vc('#e0442e'));v24Blob(C,C.N,x,2.1,hd+1.72,.24,.34,.24,vc('#ff6a3a'));}},
 // brick warehouse (Hakodate / Otaru): long, gabled, arched dark windows, white stone trim
 warehouse(C,R,w,dp){const hw=w/2,hd=dp/2,br=vc(['#9a4a32','#8c4430','#a65538'][R()*3|0]),tr=vc('#e5ded0'),ht=6.5;C.wall=br;
  v21sBox(C,C.L,-hw,-1.2,-hd,hw,ht,hd,br,br);v21sGable(C,C.L,-hw,hw,-hd,hd,ht,2.2,.35,vc('#4a4e54'));C.wall=null;
  for(let y=.6;y<ht;y+=.33)v21sBox(C,C.L,-hw-.02,y,hd,hw+.02,y+.02,hd+.025,br.map(v=>v*.8));
  v21sBox(C,C.L,-hw-.04,ht-.35,hd-.04,hw+.04,ht,hd+.08,tr);
  for(let x=-hw+2;x<hw-1.5;x+=3.2){for(const y of[.6,3.6]){v21sBox(C,C.L,x-.75,y-.1,hd,x+.75,y+2.1,hd+.06,tr);v21sQuad(C.L,C.T([x-.6,y,hd+.07]),C.T([x+.6,y,hd+.07]),C.T([x+.6,y+1.7,hd+.07]),C.T([x-.6,y+1.7,hd+.07]),vc('#2a2c30'));
    v21sTri(C.L,C.T([x-.6,y+1.7,hd+.07]),C.T([x+.6,y+1.7,hd+.07]),C.T([x,y+2.0,hd+.07]),vc('#2a2c30'));
    if(R()<.4)v21sQuad(C.W,C.T([x-.5,y+.1,hd+.08]),C.T([x+.5,y+.1,hd+.08]),C.T([x+.5,y+1.6,hd+.08]),C.T([x-.5,y+1.6,hd+.08]),vc('#ffc98a'));}}},
 // shop with an awning, glass auto doors (lit), a lit sign board (night) and a stand sign
 shop(C,R,w,dp,ac){const hw=w/2,hd=dp/2,wall=vc(['#e9e4da','#d8d0c2','#cfc7ba','#e2ddd2','#bfb3a0'][R()*5|0]),ht=5.8;C.wall=wall;
  v21sBox(C,C.L,-hw,-1.2,-hd,hw,ht,hd,wall,vc('#9a9da0'));v21sBox(C,C.L,-hw-.05,ht,-hd-.05,hw+.05,ht+.4,hd+.05,wall.map(v=>v*.92));C.wall=null;
  const aw=vc(ac||['#b8322a','#2f6a4a','#2f5d8a','#d08a2a','#6a3a6a','#3a3a3a'][R()*6|0]),T=C.T,o=T([0,2,0]);
  for(let i=0;i<4;i++){const x0=-hw+.15+i*(w-.3)/4,x1=x0+(w-.3)/4,cc=i%2?aw:aw.map(v=>Math.min(1,v*1.25+.12));v21sQuad(C.L,T([x0,3.2,hd]),T([x1,3.2,hd]),T([x1,2.6,hd+1.4]),T([x0,2.6,hd+1.4]),cc,o);}
  v21sBox(C,C.L,-hw+.15,2.35,hd+1.35,hw-.15,2.6,hd+1.42,aw);                                                     // awning valance
  v21sQuad(C.E,T([-hw+.5,.05,hd+.03]),T([hw-.5,.05,hd+.03]),T([hw-.5,2.3,hd+.03]),T([-hw+.5,2.3,hd+.03]),vc(['#e6eef2','#f2ead8','#eaf0e6'][R()*3|0]));   // lit glass front
  v21sBox(C,C.L,-.05,.05,hd+.03,.05,2.3,hd+.08,vc('#8a9399'));for(const x of[-1.1,1.1])v21sBox(C,C.L,x-.03,.05,hd+.03,x+.03,2.3,hd+.07,vc('#8a9399'));   // auto-door frames
  v21sBox(C,C.L,-1.1,2.2,hd+.03,1.1,2.32,hd+.08,vc('#5a6066'));                                                   // door sensor header
  const sc=vc(['#e8d14a','#e05a3a','#4aa0d8','#f2f2ee','#5ac08a','#e87ab0'][R()*6|0]);v21sBox(C,C.L,-hw+.4,3.6,hd+.02,hw-.4,4.8,hd+.14,sc.map(v=>v*.75));
  v21sQuad(C.N,T([-hw+.5,3.7,hd+.15]),T([hw-.5,3.7,hd+.15]),T([hw-.5,4.7,hd+.15]),T([-hw+.5,4.7,hd+.15]),sc);
  for(let i=0;i<3;i++)v21sBox(C,C.L,-hw+.9+i*(w-1.8)/3,3.95,hd+.15,-hw+.9+i*(w-1.8)/3+(w-1.8)/4.5,4.45,hd+.17,vc('#2a2a2a'));        // sign lettering blocks (no text)
  if(R()<.6){const x=hw-.4;v21sBox(C,C.L,x-.06,2.6,hd+.2,x+.06,6.4,hd+.75,sc.map(v=>v*.6));v21sQuad(C.N,T([x+.07,2.7,hd+.25]),T([x+.07,2.7,hd+.7]),T([x+.07,6.3,hd+.7]),T([x+.07,6.3,hd+.25]),sc,T([x-1,4,hd+.5]));}   // vertical sign
  if(R()<.5)v21sBox(C,C.L,-hw+.6,-.1,hd+1.6,-hw+1.1,.9,hd+1.9,vc('#f4f2ec'));},
 scooter(C,R,x,z,yaw){const c=vc(['#f2f2f0','#c8322f','#2d5fa8','#3a3a3a','#e8d24a','#7a9a6a'][R()*6|0]),cy=Math.cos(yaw),sy=Math.sin(yaw),T=a=>C.T([x+a[0]*cy-a[2]*sy,a[1],z+a[0]*sy+a[2]*cy]),C2={...C,T};
  v21sBox(C2,C.L,-.12,.25,-.6,.12,.55,.5,c,c);v21sBox(C2,C.L,-.13,.55,-.55,.13,.68,0,vc('#1e1f22'));v21sBox(C2,C.L,-.05,.55,.35,.05,1.0,.45,c);v21sBox(C2,C.L,-.3,.98,.38,.3,1.02,.44,vc('#2a2a2a'));
  for(const zz of[-.52,.5])v21sBox(C2,C.L,-.05,0,zz-.2,.05,.4,zz+.2,vc('#18191b'));v21sBox(C2,C.E,-.07,.85,.47,.07,.95,.49,vc('#f4f0e0'));},
 moto(C,R,x,z,yaw){const c=vc(['#c8322f','#2a2c30','#2d5fa8','#e0e0dc'][R()*4|0]),cy=Math.cos(yaw),sy=Math.sin(yaw),T=a=>C.T([x+a[0]*cy-a[2]*sy,a[1],z+a[0]*sy+a[2]*cy]),C2={...C,T};
  for(const zz of[-.7,.72])v21sBox(C2,C.L,-.07,0,zz-.32,.07,.64,zz+.32,vc('#17181a'));v21sBox(C2,C.L,-.16,.45,-.3,.16,.8,.35,vc('#5a5e64'));v21sBox(C2,C.L,-.17,.8,0,.17,1.02,.45,c,c);
  v21sBox(C2,C.L,-.14,.82,-.55,.14,.92,0,vc('#1e1f22'));v21sBox(C2,C.L,-.04,.6,.6,.04,1.1,.7,vc('#888'));v21sBox(C2,C.L,-.38,1.08,.6,.38,1.12,.66,vc('#2a2a2a'));},
 hydrant(C,x,z){const r=vc('#c8261e');v21sCyl(C,C.L,x,z,-.2,.7,.13,.13,8,r,r);v21sCyl(C,C.L,x,z,.7,.85,.15,.08,8,r,r);v21sBox(C,C.L,x-.2,.42,z-.05,x+.2,.52,z+.05,r);
  v21sBox(C,C.L,x-.03,.9,z-.42,x+.03,2.0,z-.36,vc('#9a9d9f'));v21sBox(C,C.L,x-.04,1.7,z-.62,x+.04,2.15,z-.16,r,r,r);},
 cone(C,x,z){const o=vc('#ef6a1e');v21sCone(C,C.L,x,z,0,.7,.16,6,o);v21sCyl(C,C.L,x,z,.32,.44,.11,.085,6,vc('#f4f4f0'));v21sBox(C,C.L,x-.2,-.05,z-.2,x+.2,.04,z+.2,o);},
 // garbage station: green net or a grey mesh cage with bags
 garbage(C,R,x,z){const cage=R()<.5;if(cage){v21sBox(C,C.L,x-.9,-.1,z-.5,x+.9,1.1,z+.5,vc('#7d8a86'),vc('#5f6b67'));for(let i=-.8;i<=.8;i+=.2)v21sBox(C,C.L,x+i-.01,0,z+.5,x+i+.01,1.1,z+.52,vc('#4f5856'));}
  else{for(let i=0;i<5;i++)v24Blob(C,C.L,x+(R()-.5)*1.4,.3,z+(R()-.5)*.6,.32,.3,.3,vc(['#eef0f0','#e8e8e0','#d8dcdc'][R()*3|0]),false,R()*9);v24Blob(C,C.L,x,.35,z,.95,.45,.55,vc('#3f8a4a'),false,1);}},
 gaslamp(C,x,z){const k=vc('#22252a');v21sCyl(C,C.L,x,z,-.2,3.2,.08,.06,6,k);v21sBox(C,C.L,x-.2,3.2,z-.2,x+.2,3.28,z+.2,k);
  for(const[a,b]of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])v21sBox(C,C.L,x+a-.015,3.28,z+b-.015,x+a+.015,3.75,z+b+.015,k);v21sCone(C,C.L,x,z,3.75,4.05,.3,4,k);
  v21sBox(C,C.E,x-.15,3.3,z-.15,x+.15,3.72,z+.15,vc('#ffe2a8'),vc('#ffe2a8'),vc('#ffe2a8'));v21sBox(C,C.N,x-.16,3.3,z-.16,x+.16,3.73,z+.16,vc('#ffcc77'),vc('#ffcc77'),vc('#ffcc77'));},
 // realistic low-poly cow (Japanese Black / Aso brown "akaushi"): lofted body, neck, head, legs, small horns, udder / dewlap
 cow(C,R,x,z,yaw,kind){V24.cowN=(V24.cowN||0)+1;const k=kind||(R()<.55?'brown':'black'),base=k==='brown'?'#8a4a26':'#1b1918',side=k==='brown'?'#9c5a32':'#262321',belly=k==='brown'?'#a8693e':'#2c2826',L2=h=>new THREE.Color(h).convertSRGBToLinear();
  const g=V24.cowGeo&&V24.cowGeo[k];let geo=g;if(!geo){const B=new CM.Buf(),Cb=L2(base),Cs=L2(side),Cl=L2(belly);
   CM.tube([[0,1.0,-.95],[0,1.12,-.8],[0,1.18,-.3],[0,1.2,.25],[0,1.18,.6],[0,1.05,.82]],[[0,0],[.3,.34],[.36,.4],[.37,.42],[.33,.38],[0,0]],12,(x,y,z,s)=>s>.3?Cb:s>-.4?Cs:Cl,B);
   CM.tube([[0,1.12,.6],[0,1.15,.85],[0,1.12,1.0]],[[.2,.28],[.17,.22],[.14,.16]],9,()=>Cs,B);
   CM.tube([[0,1.18,.95],[0,1.14,1.1],[0,1.0,1.28],[0,.92,1.36],[0,.9,1.38]],[[0,0],[.15,.18],[.12,.14],[.09,.08],[0,0]],9,(x,y,z,s,i)=>i>=3?L2('#3a2a24'):Cb,B);
   for(const sx of[-1,1]){CM.tube([[sx*.12,1.27,1.04],[sx*.2,1.3,1.02],[sx*.23,1.36,1.0]],[[.025,.025],[.018,.018],[0,0]],5,()=>L2('#d9d0bc'),B);
    CM.tube([[sx*.14,1.2,1.0],[sx*.27,1.19,.98],[sx*.31,1.18,.97]],[[.05,.03],[.045,.025],[0,0]],5,()=>Cb,B);
    for(const zz of[.55,-.65])CM.tube([[sx*.2,.95,zz],[sx*.2,.55,zz+.02],[sx*.19,.25,zz],[sx*.19,.04,zz+.02],[sx*.19,0,zz+.03]],[[.11,.13],[.07,.08],[.055,.06],[.06,.06],[0,0]],6,(x,y,z,s,i)=>i>=3?L2('#151210'):Cs,B);}
   CM.tube([[0,1.12,-.95],[0,.9,-1.0],[0,.55,-1.0]],[[.03,.03],[.025,.025],[.04,.04]],5,()=>Cb,B);
   geo=B.build();(V24.cowGeo=V24.cowGeo||{})[k]=geo;}
  const cy=Math.cos(yaw),sy=Math.sin(yaw),k2=.92+R()*.16;v24Geo({...C,T:a=>C.T([x+(a[0]*cy-a[2]*sy)*k2,a[1]*k2,z+(a[0]*sy+a[2]*cy)*k2]),Xx:C.Xx*cy+C.Zx*sy,Xz:C.Xz*cy+C.Zz*sy,Zx:-C.Xx*sy+C.Zx*cy,Zz:-C.Xz*sy+C.Zz*cy},C.L,geo,null);},
 fence(C,len){const w=vc('#7a6650'),wr=vc('#3a3c3e');for(let x=-len/2;x<=len/2;x+=4)v21sBox(C,C.L,x-.06,-.3,-.06,x+.06,1.2,.06,w);for(const y of[.55,1.0])v21sBox(C,C.L,-len/2,y,-.012,len/2,y+.02,.012,wr);},
 torii(C,x,z,s){const v=vc('#c8402b'),k=vc('#2a2626');for(const xx of[-1.4,1.4])v21sCyl(C,C.L,x+xx*s,z,-1,3.6*s,.14*s,.12*s,6,v);v21sBox(C,C.L,x-2.1*s,3.6*s,z-.15*s,x+2.1*s,3.85*s,z+.15*s,k);v21sBox(C,C.L,x-1.75*s,3.0*s,z-.1*s,x+1.75*s,3.2*s,z+.1*s,v);},
 shisa(C,x,y,z){const t=vc('#b8603e');v24Blob(C,C.L,x,y+.18,z,.14,.16,.2,t);v24Blob(C,C.L,x,y+.42,z+.1,.13,.13,.12,t.map(v=>v*1.08));v21sBox(C,C.L,x-.12,y,z-.15,x+.12,y+.08,z+.2,t.map(v=>v*.8));},
 boat(C,R,x,z,yaw){const c=vc(['#f2f2ee','#2f5d8a','#c8322f','#e8e4d8'][R()*4|0]),cy=Math.cos(yaw),sy=Math.sin(yaw),T=a=>C.T([x+a[0]*cy-a[2]*sy,a[1],z+a[0]*sy+a[2]*cy]),C2={...C,T};
  v21sBox(C2,C.L,-1.3,-.6,-4,1.3,.6,3.2,c,vc('#d8d4c8'));v21sTri(C.L,T([-1.3,.6,3.2]),T([1.3,.6,3.2]),T([0,.8,5.2]),c,T([0,0,3]));v21sTri(C.L,T([-1.3,-.6,3.2]),T([0,-.2,5.2]),T([-1.3,.6,3.2]),c,T([0,0,3]));v21sTri(C.L,T([1.3,-.6,3.2]),T([1.3,.6,3.2]),T([0,-.2,5.2]),c,T([0,0,3]));
  v21sBox(C2,C.L,-.9,.6,-2.6,.9,2.4,-.4,vc('#f4f4f0'),vc('#c9cfd3'));v21sBox(C2,C.L,-.06,2.4,-1.6,.06,5.2,-1.5,vc('#8a9399'));},
 crane(C,x,z){const y=vc('#d8a92a'),T=C.T;for(const[a,b]of[[-3,-2],[3,-2],[-3,2],[3,2]])v21sBox(C,C.L,x+a-.25,-.5,z+b-.25,x+a+.25,14,z+b+.25,y);v21sBox(C,C.L,x-3.4,14,z-2.4,x+3.4,15.2,z+2.4,y);
  v21sBox(C,C.L,x-.6,15.2,z-2,x+.6,16.2,z+30,y);v21sBox(C,C.L,x-1.4,15.2,z-1.4,x+1.4,17.6,z+1.4,vc('#e9e6dc'));},
};

/* ---------- 每個景色的分塊產生器（C＝這一塊；只放這塊範圍內的東西） ---------- */
const V24_FLOWERS=[['#8a64b8','#6f9a3a'],['#e8c53a',null],['#d8452e',null],['#f2efe6',null],['#e88fb0',null],['#e08a2e',null]],V24_CROPS=['#c9a24a','#7aa846','#5f8f35','#9cbf5a','#b9c96a','#8aa83e'];
function v24Sides(fn){for(const side of[1,-1])fn(side);}
const V24G={
 biei_summer(C,lv){const R=C.R;
  v24Sides(side=>{for(const[dA0,dB0]of[[9.5,58],[62,140]]){let s=C.s0+R()*8;while(s<C.s1-12){const len=22+R()*30,e=Math.min(C.s1,s+len),dA=side*(dA0+R()*4),dB=side*(dB0-R()*10);
     const ok=[[s,dA],[e,dA],[s,dB],[e,dB],[(s+e)/2,(dA+dB)/2]].every(([ss,dd])=>v24Ok(C,ss,dd,1,dA0<20?8:12));if(!ok){s+=8;continue;}
     const t=R(),prio=dA0<20?0:1,B=C.L[prio];
     if(t<.28){v24Field(C,B,s,e,dA,dB,vc('#6c8a3a'));v24Rows(C,B,s,e,dA,dB,1.7,.55,1.0,vc('#7c58b0'),vc('#8d68c0'));}                              // lavender rows
     else if(t<.55){const st=Math.abs(dB-dA)/(3+(R()*3|0));for(let i=0;i*st<Math.abs(dB-dA)-.5;i++){const f=V24_FLOWERS[R()*V24_FLOWERS.length|0],a=dA+side*i*st,b=dA+side*Math.min(Math.abs(dB-dA),(i+1)*st);
       v24Field(C,B,s,e,a,b,vc(f[0]));if(f[1]&&prio===0)v24Rows(C,B,s,e,a,b,1.6,.45,.9,vc(f[0]),null);}}                                       // flower stripes (patchwork)
     else{const c=V24_CROPS[R()*V24_CROPS.length|0];v24Field(C,B,s,e,dA,dB,vc(c));if(c==='#5f8f35'&&prio===0)v24Rows(C,B,s,e,dA,dB,1.2,.3,.7,vc('#4f7f2f'),vc('#e8e0f2'));}
     C.foot.push(...[[s,dA],[e,dB]].map(([ss,dd])=>{const p=posAt(ss,dd);return[p.x,p.z,.5];}));
     s=e+3+R()*6;}}
   // a lone tree on a hill, poplar windbreaks, a barn
   if(R()<.45){const s=C.s0+30+R()*140,d=side*(70+R()*60);v24Put(C,s,d,6,0,c=>v24Tree(c,R,0,0,13+R()*4,9,[vc('#3f6a2c'),vc('#4a7a33'),vc('#36602a')]),0,10);}
   if(R()<.5){const s=C.s0+20+R()*120,d=side*(45+R()*60);for(let i=0;i<7;i++){const ss=s+i*6;if(v24Ok(C,ss,d,1.5,10))v24Prop(C,ss,d,1,c=>v24Poplar(c,R,0,0,15+R()*4),0,1.5);}}
   if(R()<.3)v24Put(C,C.s0+R()*180,side*(40+R()*50),9,0,c=>V24P.barn(c,R,8,11),(R()-.5)*.4,12);});},
 shira_autumn(C,lv){const R=C.R,MAP=[vc('#c8321e'),vc('#d94c1f'),vc('#e47a24'),vc('#e8a22e'),vc('#b8241c'),vc('#9c3a22')];
  v24Sides(side=>{
   for(let s=C.s0+R()*6;s<C.s1;s+=8+R()*14){const d=side*(9+R()*16);v24Put(C,s,d,2.6,0,c=>v24Tree(c,R,0,0,6+R()*3,4+R()*1.5,R()<.8?MAP:[vc('#c9a22e'),vc('#d8b43a')]),0,7.5);}   // maples by the road
   for(let s=C.s0+R()*10;s<C.s1;s+=14+R()*16){const d=side*(30+R()*50);v24Put(C,s,d,3,1,c=>{for(let i=0;i<3;i++)V21P.cedar(c,R,(R()-.5)*5,(R()-.5)*5,.9+R()*.3);},0,8);}
   for(let s=C.s0+R()*20;s<C.s1;s+=30+R()*30){const d=side*(55+R()*60);v24Put(C,s,d,4,2,c=>v24Tree(c,R,0,0,9+R()*3,6,MAP),0,10);}
   // gassho village with golden paddies
   if((C.k+(side>0?0:1))%3===0){let s=C.s0+15+R()*20;for(let i=0;i<4&&s<C.s1-15;i++){const d=side*(22+R()*25);if(v24Put(C,s,d,9,0,c=>{V24P.gassho(c,R,9+R()*2,14+R()*3);},(R()-.5)*.3+Math.PI/2*(R()<.3?1:0),9))s+=20+R()*14;else s+=8;}
    for(let s2=C.s0+10;s2<C.s1-12;s2+=24+R()*8){const d=side*(14+R()*8);v24Put(C,s2,d+side*6,7,1,c=>V21P.paddy(c,R,11,9,2),0,9);}}});
  v24Litter(C,MAP,.0028);},
 karu_spring(C,lv){const R=C.R,SAK=[vc('#f4c9d8'),vc('#f7d9e4'),vc('#eeb3c8'),vc('#f9e3ea')],GRN=[vc('#8cc456'),vc('#a5d46a'),vc('#7ab648'),vc('#b4dc7a')];
  v24Sides(side=>{
   const row=(C.k+(side>0?0:1))%2===0;if(row)for(let s=C.s0+R()*4;s<C.s1;s+=9+R()*3)v24Put(C,s,side*(8.5+R()*1.5),2.8,0,c=>v24Tree(c,R,0,0,6.5+R()*1.5,5.5+R()*1.5,SAK,vc('#3a2a24')),0,6.5);   // sakura avenue
   for(let s=C.s0+R()*10;s<C.s1;s+=10+R()*12){const d=side*(16+R()*40),t=R();v24Put(C,s,d,3,1,c=>{if(t<.45)v24Larch(c,R,0,0,13+R()*4,vc('#9ccc5a'));else if(t<.85)v24Tree(c,R,0,0,9+R()*3,6,GRN);else v24Tree(c,R,0,0,7,5.5,SAK,vc('#3a2a24'));},0,8);}
   if(R()<.45)v24Put(C,C.s0+40+R()*120,side*(22+R()*14),7,0,c=>V24P.western(c,R,8,7),(R()-.5)*.3,10);});
  v24Litter(C,SAK,.0024);},
 fuji(C,lv){const R=C.R;
  v24Sides(side=>{for(let s=C.s0+R()*10;s<C.s1;s+=12+R()*14){const d=side*(12+R()*30);v24Put(C,s,d,3,1,c=>v24Tree(c,R,0,0,8+R()*3,5.5,[vc('#3d6a2e'),vc('#4a7a36'),vc('#5a8a3e')]),0,8);}
   if(R()<.35)v24Put(C,C.s0+60+R()*80,side*(20+R()*10),8,0,c=>V24P.ryokan(c,R,14,9),(R()-.5)*.2,10);
   if(R()<.3)v24Put(C,C.s0+R()*180,side*(18+R()*10),5,0,c=>V21P.house(c,R,'jp',8,7,2,1),(R()-.5)*.2,10);});
  v24Lake(C,lv);},
 hakone(C,lv){const R=C.R,onsen=(C.k%4===2);
  v24Sides(side=>{for(let s=C.s0+R()*3;s<C.s1;s+=3.5+R()*3){const d=side*(onsen?40:10)+side*Math.pow(R(),1.6)*55;v24Put(C,s,d,2.4,s%3<1?0:1,c=>{for(let i=0;i<2;i++)V21P.cedar(c,R,(R()-.5)*3.5,(R()-.5)*3.5,1+R()*.35);},0,8);}
   if(onsen){let s=C.s0+10+R()*10;while(s<C.s1-15){const t=R(),w=t<.5?14+R()*4:8+R()*3,d=side*(12+w*.3+R()*4);if(v24Put(C,s,d,w*.6,0,c=>{if(t<.5)V24P.ryokan(c,R,w,10);else if(t<.75)V24P.shop(c,R,w,8);else V24P.machiya(c,R,w,8);},(R()-.5)*.15,9))s+=w+2;else s+=6;}
    V24.steamPts.push(posAt(C.s0+60+R()*80,side*(20+R()*30)));}});},
 aso(C,lv){const R=C.R,GR=[vc('#8fb556'),vc('#9fc260'),vc('#b3c86e'),vc('#a5b862'),vc('#c4c27a')];
  v24Sides(side=>{for(const[dA0,dB0]of[[12,70],[70,160]]){let s=C.s0;while(s<C.s1-10){const e=Math.min(C.s1,s+30+R()*40),dA=side*dA0,dB=side*dB0;
     if([[s,dA],[e,dA],[(s+e)/2,dB]].every(([ss,dd])=>v24Ok(C,ss,dd,1,9)))v24Field(C,C.L[dA0<20?0:1],s,e,dA,dB,GR[R()*GR.length|0],{lift:.08});s=e;}}
   for(let s=C.s0;s<C.s1-4;s+=24){if(v24Ok(C,s+12,side*9.5,.3,8))v24Prop(C,s+12,side*9.5,1,c=>V24P.fence(c,24),0);}
   if(R()<.9){const s=C.s0+30+R()*140,d=side*(17+R()*30),n=3+(R()*6|0),kind=R()<.6?'brown':'black';(V24.herds=V24.herds||[]).push(s);for(let i=0;i<n;i++){const ss=s+(R()-.5)*22,dd=d+side*(R()-.5)*14;if(v24Ok(C,ss,dd,1.6,12))v24Prop(C,ss,dd,0,c=>V24P.cow(c,R,0,0,R()*6.28,R()<.85?kind:null),0,1.6);}}
   if(R()<.3)v24Put(C,C.s0+R()*180,side*(50+R()*60),5,1,c=>v24Tree(c,R,0,0,8,6,[vc('#3f6a2c'),vc('#4a7a33')]),0,10);});},
 miyako(C,lv){const R=C.R,sea=lv.sea;
  v24Sides(side=>{const seaSide=sea&&side>0,near=seaSide?sea.near(Math.min((C.s0+C.s1)/2,totalLen)):1e9;
   if(seaSide&&near<90&&near>10)v24Field(C,C.L[0],C.s0,C.s1,side*Math.max(6.5,near-14),side*(near+4),vc('#efe6cf'),{lift:.06});          // white sand beach
   for(let s=C.s0+R()*10;s<C.s1-10;s+=30+R()*25){const dA=side*(14+R()*8),dB=side*Math.min(near-16,50+R()*40);if(Math.abs(dB)-Math.abs(dA)<12)continue;
    const e=Math.min(C.s1,s+20+R()*20);if([[s,dA],[e,dA],[e,dB],[s,dB]].every(([ss,dd])=>v24Ok(C,ss,dd,1,10))){v24Field(C,C.L[1],s,e,dA,dB,vc('#8a7a52'));v24Rows(C,C.L[Math.abs(dA)<25?0:1],s,e,dA,dB,1.5,2.6,1.0,vc('#7ea33f'),vc('#9bb84a'),1);}}   // sugar cane
   if(!seaSide||near>40){let s=C.s0+R()*20;while(s<C.s1-10){const w=7+R()*3,dp=6+R()*2,d=side*(11+R()*10+dp/2);if(v24Put(C,s,d,Math.max(w,dp)*.62,0,c=>{V21P.house(c,R,'oki',w,dp,1,1);V24P.shisa(c,0,2.8+1.3,0);V21P.wall({...c,T:a=>c.T([a[0],a[1],a[2]+dp/2+1.5])},w+1,vc('#cfc6ae'));
       for(let i=0;i<2;i++)v24Blob(c,c.L,-w/2-1.5+i*.8,1.6,-dp/2+i,1.1,1.6,1.1,vc('#2f5a2a'),false,i);v24Blob(c,c.E,w/2+.8,.9,dp/2+.6,.12,.12,.12,vc('#e02a3a'));},(R()-.5)*.2,10))s+=w+6+R()*14;else s+=8;}}
   for(let s=C.s0+R()*10;s<C.s1;s+=16+R()*20)v24Put(C,s,side*(9+R()*6),1.4,1,c=>{v24Blob(c,c.L,0,.9,0,1.2,1.0,1.2,vc('#3a6a2e'),false,R()*9);for(let i=0;i<5;i++)v24Blob(c,c.E,(R()-.5)*1.8,.6+R()*1.0,(R()-.5)*1.8+.6,.09,.09,.09,vc(R()<.6?'#e0283a':'#f2a0b8'));},0,7);});
  if(sea&&!V24.bridge&&C.s0<totalLen*.6&&C.s1>totalLen*.45&&sea.near((C.s0+C.s1)/2)<60){V24.bridge=1;v24Bridge(C,lv,(C.s0+C.s1)/2);}},
 hakodate(C,lv){const R=C.R,sea=lv.sea,urb=v24Urban(lv,(C.s0+C.s1)/2);
  v24Sides(side=>{const seaSide=sea&&side>0,near=seaSide?sea.near(Math.min((C.s0+C.s1)/2,totalLen)):1e9;
   if(seaSide&&near<120){let s=C.s0+10;while(s<C.s1-20){const w=20+R()*8,dp=10;if(v24Put(C,s,side*(near-dp/2-3),w*.55,0,c=>V24P.warehouse(c,R,w,dp),Math.PI*0,9))s+=w+3;else s+=8;}
    if(C.k%2===0){const s=C.s0+100,p=side*(near+6);v24Prop(C,s,p,0,c=>{v21sBox(c,c.L,-6,-3,-2,6,.6,30,vc('#9a9c9a'),vc('#b5b6b2'));V24P.crane(c,0,6);V24P.boat(c,R,8,14,.1);V24P.boat(c,R,-8,20,-.1);},0);}}
   else{let s=C.s0+R()*10;while(s<C.s1-10){const t=R(),w=t<.4?9+R()*3:t<.7?8:12,dp=8,d=side*(11+R()*6+dp/2);
     if(v24Put(C,s,d,Math.max(w,dp)*.62,0,c=>{if(t<.35)V24P.western(c,R,w,dp);else if(t<.6)V24P.shop(c,R,w,dp);else if(t<.75)V24P.apart(c,R,w,dp);else if(t<.85)V24P.machiya(c,R,w,dp);else V24P.warehouse(c,R,w,dp);},(R()-.5)*.1,9))s+=w+1.5;else s+=6;}}
   for(let s=C.s0+12;s<C.s1;s+=25)v24Put(C,s,side*6.4,.4,0,c=>V24P.gaslamp(c,0,0),0,5.6);});
  if(urb)v24Tram(C,lv);},
};
const V24_TOWN={hakodate:1,hakone:1};
function v24Urban(lv,s){if(lv.urban)return lv.urban.some(([a,b])=>s>=a&&s<=b);return s<totalLen*.5;}
// fallen leaves / petals on the road edges (small flat flakes in the chunk's lit-by-sun buffer)
function v24Litter(C,cols,dens){const R=C.R,n=Math.round((C.s1-C.s0)*dens*400);for(let i=0;i<n;i++){const s=C.s0+R()*(C.s1-C.s0),side=R()<.5?1:-1,d=side*(2.2+Math.pow(R(),.6)*2.6),p=posAt(s,d),y=pts[clamp(Math.round(s),0,pts.length-1)].y+.03,a=R()*6.28,r=.09+R()*.06,c=cols[R()*cols.length|0].map(v=>v*(.75+R()*.3));
  const P=k=>[p.x+Math.cos(a+k*2.09)*r,y,p.z+Math.sin(a+k*2.09)*r];v21sTri(C.L[1],P(0),P(1),P(2),c,[p.x,y-1,p.z]);}}
// tram tracks (two rails per lane) + catenary poles with span wires; rails are thin strips on the road surface
function v24Tram(C,lv){const rail=vc('#8d9297'),gr=vc('#3a3c40'),k=vc('#2a2c30');for(const lane of[-LANE,LANE])for(const g of[-.53,.53]){const d=lane+g;let pa=null;
  for(let s=C.s0;s<=C.s1;s+=4){const p=posAt(s,d),y=pts[clamp(Math.round(s),0,pts.length-1)].y+.025,c=Math.cos(p.h)*.04,sn=-Math.sin(p.h)*.04,q=[[p.x-c*1.6,y,p.z-sn*1.6],[p.x+c*1.6,y,p.z+sn*1.6],[p.x-c*.5,y+.008,p.z-sn*.5],[p.x+c*.5,y+.008,p.z+sn*.5]];
   if(pa){v21sQuad(C.L[0],pa[0],q[0],q[1],pa[1],gr,[p.x,y-1,p.z]);v21sQuad(C.L[0],pa[2],q[2],q[3],pa[3],rail,[p.x,y-1,p.z]);}pa=q;}}
 for(let s=C.s0+5;s<C.s1;s+=30){const a=posAt(s,-6.8),b=posAt(s,6.8),ya=v24gy(s,-6.8),yb=v24gy(s,6.8);for(const[p,y]of[[a,ya],[b,yb]]){v24Prop(C,s,p===a?-6.8:6.8,0,c=>v21sCyl(c,c.L,0,0,-.4,7.4,.11,.09,6,k),0);}
  const ym=(ya+yb)/2+7.0,e=.02;v21sQuad(C.L[0],[a.x,ya+7.0-e,a.z],[b.x,yb+7.0-e,b.z],[b.x,yb+7.0+e,b.z],[a.x,ya+7.0+e,a.z],k,null);}
 for(const lane of[-LANE,LANE]){let pa=null;for(let s=C.s0;s<=C.s1;s+=10){const p=posAt(s,lane),y=pts[clamp(Math.round(s),0,pts.length-1)].y+6.6-.25*Math.sin(((s-5)%30)/30*Math.PI);const q=[p.x,y,p.z];
   if(pa){const e=.016;v21sQuad(C.L[1],[pa[0],pa[1]-e,pa[2]],[q[0],q[1]-e,q[2]],[q[0],q[1]+e,q[2]],[pa[0],pa[1]+e,pa[2]],k,null);}pa=q;}}}
// Miyako-style long bridge out to an island: piers every 40 m, deck rising over the navigation span
function v24Bridge(C,lv,s){const near=lv.sea.near(s),p=posAt(s,near+30),h=p.h-.25,dx=Math.cos(h),dz=-Math.sin(h),Ln=1500,y0=lv.sea.y,ch=C.L[0],dk=vc('#d8dcde'),pi=vc('#c9cdd0'),rl=vc('#eef0f0');
 let pa=null;for(let t=0;t<=Ln;t+=20){const x=p.x+dx*t+Math.sin(t/Ln*3)*40*dz,z=p.z+dz*t-Math.sin(t/Ln*3)*40*dx,y=y0+6+16*Math.exp(-Math.pow((t-Ln*.55)/220,2)),nx=-dz*5.5,nz=dx*5.5;
  const q=[[x-nx,y,z-nz],[x+nx,y,z+nz],[x-nx,y+1.1,z-nz],[x+nx,y+1.1,z+nz]];
  if(pa){v21sQuad(ch,pa[0],q[0],q[1],pa[1],dk,[x,y+5,z]);v21sQuad(ch,pa[0],q[0],[q[0][0],y-1.4,q[0][2]],[pa[0][0],pa[0][1]-1.4,pa[0][2]],pi,[x,y-.7,z]);v21sQuad(ch,pa[1],q[1],[q[1][0],y-1.4,q[1][2]],[pa[1][0],pa[1][1]-1.4,pa[1][2]],pi,[x,y-.7,z]);
   v21sQuad(ch,pa[2],q[2],[q[2][0],y+.9,q[2][2]],[pa[2][0],pa[2][1]-.2,pa[2][2]],rl,null);v21sQuad(ch,pa[3],q[3],[q[3][0],y+.9,q[3][2]],[pa[3][0],pa[3][1]-.2,pa[3][2]],rl,null);}
  if(t%40===0)for(const s2 of[-1,1]){const cx=x+s2*nx*.6,cz=z+s2*nz*.6;const P=a=>[cx+a[0],a[1],cz+a[2]];const o=[cx,(y0+y)/2,cz];
   for(let i=0;i<4;i++){const a0=i/4*6.28,a1=(i+1)/4*6.28,r=.9;v21sQuad(ch,P([Math.cos(a0)*r,y0-2,Math.sin(a0)*r]),P([Math.cos(a1)*r,y0-2,Math.sin(a1)*r]),P([Math.cos(a1)*r,y-1.3,Math.sin(a1)*r]),P([Math.cos(a0)*r,y-1.3,Math.sin(a0)*r]),pi,o);}}
  pa=q;}
 const ex=p.x+dx*(Ln+260),ez=p.z+dz*(Ln+260),C2={T:a=>[ex+a[0],y0+a[1],ez+a[2]]};v24Blob(C2,ch,0,-6,0,380,46,260,vc('#4f7a3a'),true,3);v24Blob(C2,ch,-60,-2,-40,300,22,220,vc('#e6dcc0'),true,5);}
// Fuji lakes: water surface over a flat stretch beside the road (one per chunk at most), lakeside trees
function v24Lake(C,lv){if(C.k%3!==1)return;const R=C.R;let best=null;
 for(const side of[1,-1]){const sm=[];for(let s=C.s0+10;s<=C.s1-10;s+=30)for(const d of[30,70,120,180])sm.push(v24gy(s,side*d));sm.sort((a,b)=>a-b);const sp=sm[Math.floor(sm.length*.7)]-sm[0],road=pts[clamp(Math.round((C.s0+C.s1)/2),0,pts.length-1)].y;
  if(!best||sp<best.sp)best={side,sp,y:sm[Math.floor(sm.length*.35)]+.35,road};}
 if(best.sp>14)return;const y=Math.min(best.y,best.road-1.2),side=best.side,P=[],N=8,M=6;
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const s=C.s0+(C.s1-C.s0)*i/N,d=side*(26+j*42+(j===0?R()*6:0)),p=posAt(s,d);P.push(p.x,y,p.z);}
 V24.lakes.push({P,N,M,y,k:C.k});const c=posAt((C.s0+C.s1)/2,side*120);C.tc.push([c.x,c.z,115]);
 for(let s=C.s0+R()*10;s<C.s1;s+=14+R()*12)v24Put(C,s,side*(20+R()*6),2.5,1,c=>v24Tree(c,R,0,0,7+R()*3,5,[vc('#3d6a2e'),vc('#4a7a36')]),0,9);}

/* ---------- 街景（市區、溫泉街、函館）：人行道上的機車、消防栓、三角錐、垃圾集中處 ---------- */
function v24Street(C,lv){const R=C.R,I=V24.info;if(!(I.town||V24_TOWN[I.scene]))return;const urban=lv.urban?lv.urban.some(([a,b])=>C.s1>a&&C.s0<b):true;if(!urban)return;
 v24Sides(side=>{for(let s=C.s0+R()*20;s<C.s1;s+=18+R()*26){const t=R(),d=side*(5.6+R()*.6);
   if(t<.3)v24Put(C,s,d,.9,1,c=>{const n=1+(R()*3|0);for(let i=0;i<n;i++)(R()<.65?V24P.scooter:V24P.moto)(c,R,i*.75-n*.35,0,Math.PI/2+(R()-.5)*.3);},0,5);
   else if(t<.45)v24Put(C,s,d,.4,1,c=>V24P.hydrant(c,0,0),0,5);
   else if(t<.6)v24Put(C,s,d,1.0,1,c=>V24P.garbage(c,R,0,0),0,5);
   else if(t<.7)v24Put(C,s,side*(5.2+R()*.3),.5,2,c=>{V24P.cone(c,0,0);V24P.cone(c,1.1,0);if(R()<.5)V24P.cone(c,2.2,0);},0,4.8);}});}
/* ---------- 天際線：富士山（雪頂）、阿蘇中岳（火山煙）——放在天空層（跟著相機，和遠山同一種做法） ---------- */
function v24MtnMesh(kind){const N=72,M=12,P=[],Cc=[],idx=[],cc=new THREE.Color(),L2=h=>new THREE.Color(h).convertSRGBToLinear();
 const fuji=kind==='fuji',H=fuji?60:40,R0=fuji?215:300,LO=L2(fuji?'#4f5d78':'#5b6a4c'),HI=L2(fuji?'#7a86a0':'#7d7a62'),SN=L2('#f3f5f9'),SNs=L2('#c9d3e2');
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2;for(let j=0;j<M;j++){const t=j/(M-1),r=t*R0;let h;
   if(fuji){const q=Math.max(r,14)/R0;h=-36+(H+36)*Math.pow(1-q,1.55)+(r<14?-2:0)+2.2*vnoise(Math.cos(a)*r/12,Math.sin(a)*r/12,31)*t;}
   else{const rim=Math.exp(-Math.pow((r-.55*R0)/(.18*R0),2)),cr=Math.exp(-Math.pow(r/(.12*R0),2));h=-36+(H+36)*(.55*Math.pow(1-t,1.2)+.5*rim*(.7+.3*Math.cos(a*3)))-14*cr+5*vnoise(Math.cos(a)*r/16,Math.sin(a)*r/16,57);}
   P.push(Math.cos(a)*r,h,Math.sin(a)*r);const hr=clamp((h+36)/(H+36),0,1),lit=.82+.22*Math.cos(a-.9);
   if(fuji){const sl=.58+.1*vnoise(a*6,0,9)+.06*Math.sin(a*23);cc.copy(LO).lerp(HI,hr);if(hr>sl)cc.copy(hr>sl+.05?SN:SNs);else if(hr>sl-.06&&Math.sin(a*41)>.2)cc.lerp(SNs,.6);}
   else cc.copy(LO).lerp(HI,CM.ss(.3,.9,hr));cc.multiplyScalar(lit);Cc.push(cc.r,cc.g,cc.b);}}
 for(let i=0;i<N;i++)for(let j=0;j<M-1;j++){const i2=(i+1)%N,a=i*M+j,b=i2*M+j,c=a+1,d=b+1;idx.push(a,b,c,c,b,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(idx);g.computeBoundingSphere();
 const mm=sky.userData.mtnMat;V24.mtnMat=V24.mtnMat||new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,depthWrite:false,fog:false,uniforms:{hor:mm.uniforms.hor,haze:mm.uniforms.haze,mLit:mm.uniforms.mLit,mSh:mm.uniforms.mSh},vertexShader:mm.vertexShader,
  fragmentShader:'uniform vec3 hor,mLit,mSh;uniform float haze;varying vec3 vC;void main(){float h=clamp((haze-.45)/.55,0.,1.);float l=dot(vC,vec3(.3,.5,.2));vec3 c=vC*mix(mSh,mLit,smoothstep(.12,.55,l));gl_FragColor=linearToOutputTexel(vec4(mix(c,hor,mix(.14,1.,h)),1.));}'});   // own copy: the v19 season tint would turn the snow cap green
 const m=new THREE.Mesh(g,V24.mtnMat);m.renderOrder=-1.94;m.frustumCulled=false;m.visible=false;sky.add(m);return m;}
const V24_SMOKE=(()=>{const n=90,R=rng(2407),P=[],A=[];for(let i=0;i<n;i++){P.push(0,0,0);A.push(R(),.012+R()*.01,R()*6.28,.6+R()*.8);}const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(A,4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{t:{value:0},px:{value:600},hor:{value:scene.fog.color},wind:{value:new THREE.Vector2(1,0)}},
  vertexShader:'attribute vec4 ph;uniform float t,px;uniform vec2 wind;varying float vA;void main(){float k=fract(ph.x+t*ph.y);vec3 p=position+vec3(wind.x*k*k*70.+sin(ph.z+k*4.)*4.,k*95.*ph.w,wind.y*k*k*70.+cos(ph.z+k*3.)*4.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=px*(10.+k*40.)/max(-mv.z,1.);vA=smoothstep(0.,.1,k)*(1.-k)*.75;}',
  fragmentShader:'uniform vec3 hor;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.1,length(c))*vA;if(a<.01)discard;vec3 s=mix(vec3(.72,.72,.72),vec3(.93,.93,.92),smoothstep(.4,-.2,c.y));gl_FragColor=linearToOutputTexel(vec4(mix(s,hor,.25),a));}'});
 const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.renderOrder=-1.9;pt.visible=false;sky.add(pt);return pt;})();
function v24Sky(lv){const sc=V24.info&&V24.info.scene;V24.fuji=V24.fuji||v24MtnMesh('fuji');V24.aso=V24.aso||v24MtnMesh('aso');for(const m of[V24.fuji,V24.aso,V24_SMOKE])m.visible=false;
 // the skyline mountain goes where it is in view (±0.2 rad of the heading) for the longest part of the route
 const best=off=>{let ba=0,bn=-1;for(let a=-Math.PI;a<Math.PI;a+=.05){let n=0;for(let i=0;i<pts.length;i+=20){let d=a-pts[i].h;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d-off)<.2)n++;}if(n>bn){bn=n;ba=a;}}return ba;},dir=0,place=(m,az,r)=>{m.position.set(Math.sin(az)*r,0,Math.cos(az)*r);m.visible=true;};
 if(sc==='fuji'||sc==='hakone'){V24.fujiAz=best(sc==='fuji'?.08:-.1);place(V24.fuji,V24.fujiAz,340);}
 if(sc==='aso'){const az=V24.asoAz=best(-.06);place(V24.aso,az,360);V24_SMOKE.position.copy(V24.aso.position).add(new THREE.Vector3(Math.sin(az)*-8,6,Math.cos(az)*-8));V24_SMOKE.visible=true;
  V24_SMOKE.material.uniforms.wind.value.set(Math.cos(az),-Math.sin(az));}
 v24Water(lv);v24Steam();v24Parts();}

/* ---------- 水面：波紋（兩層法線往不同方向流）、菲涅耳天空色、富士山的倒影（反射方向對到山的剪影就混山色） ---------- */
const V24W={t:{value:0},fz:{value:0},faz:{value:0},fh:{value:.18},fw:{value:.56},sky:{value:new THREE.Color(.6,.7,.8)},tint:{value:new THREE.Color(1,1,1)}};
{const m=V19_SEA_MAT,prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);Object.assign(sh.uniforms,{w24t:V24W.t,w24fz:V24W.fz,w24az:V24W.faz,w24fh:V24W.fh,w24fw:V24W.fw,w24sky:V24W.sky,w24tint:V24W.tint});
  sh.fragmentShader='uniform float w24t,w24fz,w24az,w24fh,w24fw;uniform vec3 w24sky,w24tint;\n'+sh.fragmentShader
   .replace('texture2D( normalMap, vUv )','(texture2D( normalMap, vUv )*.55+texture2D( normalMap, vUv*1.9+vec2(-w24t*.011,w24t*.007) )*.45)')
   .replace('#include <color_fragment>','#include <color_fragment>\n\tdiffuseColor.rgb*=w24tint;')
   .replace('#include <output_fragment>',`{vec3 vd=normalize(-vViewPosition);vec3 rv=reflect(-vd,normal);vec3 rw=normalize((vec4(rv,0.)*viewMatrix).xyz);float fr=pow(1.-max(dot(vd,normal),0.),3.);
	 vec3 refl=w24sky;if(w24fz>.5&&rw.y>0.){float da=atan(rw.x,rw.z)-w24az;da=mod(da+3.14159,6.28318)-3.14159;float sil=w24fh*pow(max(0.,1.-abs(da)/w24fw),1.55);
	  if(asin(rw.y)<sil){float k=asin(rw.y)/max(sil,1e-3);float top=step(.58,1.-abs(da)/w24fw);refl=mix(vec3(.2,.25,.34),vec3(.82,.85,.9),top*smoothstep(.0,.25,1.-abs(da)/w24fw)*step(.62,k+.2));}}
	 outgoingLight=mix(outgoingLight,refl,clamp(fr*.75+(w24fz>.5?.18:0.),0.,.8));}
	#include <output_fragment>`);};
 m.customProgramCacheKey=()=>'v24sea';m.needsUpdate=true;}
function v24Water(lv){const sc=V24.info.scene,sea=V19.objs&&V19.objs.sea;V24W.fz.value=(sc==='fuji'||sc==='hakone')?1:0;V24W.faz.value=V24.fujiAz||0;V24W.tint.value.setRGB(1,1,1);
 if(sea&&sea.parent&&sc==='miyako'&&!sea.userData.v24){sea.userData.v24=1;const c=sea.geometry.attributes.color,nc=6,T=[[.18,.78,.74],[.1,.66,.72],[.06,.5,.68],[.03,.3,.56],[.02,.16,.4],[.02,.1,.3]].map(a=>a.map(v=>Math.pow(v,2.2)*1.6));
  for(let i=0;i<c.count;i++){const t=T[i%nc];c.setXYZ(i,t[0],t[1],t[2]);}c.needsUpdate=true;}
 if(sea&&sea.parent&&sc==='hakodate')V24W.tint.value.setRGB(.7,.8,.86);
}
function v24LakeMesh(L0){{const g=new THREE.BufferGeometry(),{P,N,M}=L0,U=[],Cc=[],idx=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const q=(i*(M+1)+j)*3;U.push(P[q]/30,P[q+2]/30);const t=j/M;Cc.push(lerp(.05,.02,t),lerp(.24,.12,t),lerp(.3,.22,t));}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,a+1,b,b+1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,V19_SEA_MAT);m.userData.v24lake=1;V24S.grp.add(m);}}

/* ---------- 粒子：落葉（白川鄉秋）、櫻花瓣（輕井澤春）——一個 Points，在相機周圍飄落；箱根湯煙 ---------- */
function v24Parts(){const sc=V24.info.scene,want=sc==='shira_autumn'?'leaf':sc==='karu_spring'?'petal':null;if(V24.pp)V24.pp.visible=false;if(!want)return;
 if(!V24.pp){const n=520,R=rng(2411),P=new Float32Array(n*3),Cc=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=R();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{t:{value:0},cam:{value:new THREE.Vector3()},px:{value:600},wind:{value:new THREE.Vector2(.4,.2)},k:{value:1}},
   vertexShader:'uniform float t,px;uniform vec3 cam;uniform vec2 wind;varying vec3 vC;varying float vA,vR;void main(){vec3 q=position;float sp=.05+q.y*.04;vec3 f=fract(q+vec3(t*wind.x*.02+sin(t*.9+q.z*20.)*.01,-t*sp,t*wind.y*.02+cos(t*.7+q.x*20.)*.01));vec3 p=cam+(f-.5)*vec3(44.,18.,44.)+vec3(0.,4.,0.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;gl_PointSize=clamp(px*.11/max(d,.5),1.5,40.);vC=color;vA=smoothstep(.8,3.,d)*(1.-smoothstep(16.,22.,d));vR=t*2.+q.x*40.;}',
   fragmentShader:'uniform float k;varying vec3 vC;varying float vA,vR;void main(){vec2 c=gl_PointCoord-.5;float s=sin(vR),co=cos(vR);c=vec2(c.x*co-c.y*s,c.x*s+c.y*co);c.y*=2.2+1.4*sin(vR*.7);float a=smoothstep(.5,.35,length(c))*vA*k;if(a<.02)discard;gl_FragColor=linearToOutputTexel(vec4(vC,a));}'});
  const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.renderOrder=6;scene.add(pt);V24.pp=pt;}
 const c=V24.pp.geometry.attributes.color,R=rng(want==='leaf'?77:78),pal=want==='leaf'?['#c8321e','#d94c1f','#e47a24','#e8a22e','#a8321c']:['#f6cfdc','#f9e1ea','#efb6ca','#fbeef2'];
 for(let i=0;i<c.count;i++){const q=new THREE.Color(pal[R()*pal.length|0]).convertSRGBToLinear();c.setXYZ(i,q.r,q.g,q.b);}c.needsUpdate=true;V24.pp.visible=true;V24.ppKind=want;}
function v24Steam(){if(V24.steam){V24.steam.parent&&V24.steam.parent.remove(V24.steam);V24.steam=null;}const L0=V24.steamPts;if(!L0||!L0.length)return;
 const R=rng(5252),P=[],A=[];for(const p of L0){const y=locate(p.x,p.z,0).y;for(let i=0;i<16;i++){P.push(p.x+(R()-.5)*3,y+2,p.z+(R()-.5)*3);A.push(R(),.07+R()*.05,R()*6.28,16+R()*14);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(A,4));
 const m=new THREE.Points(g,V24.steamMat||(V24.steamMat=V19_STEAM_MAT.clone()));m.frustumCulled=false;m.renderOrder=3;V24S.grp.add(m);V24.steam=m;}
function v24PartsFrame(){if(V24.pp&&V24.pp.visible){const u=V24.pp.material.uniforms;u.t.value=VIS.t;u.cam.value.copy(camera.position);u.px.value=renderer.domElement.height*.5;u.k.value=QL.lvl>=3?.5:1;
  V24.pp.geometry.setDrawRange(0,QL.lvl>=3?200:QL.lvl>=2?360:520);}
 if(V24_SMOKE.visible){const u=V24_SMOKE.material.uniforms;u.t.value=VIS.t;u.px.value=renderer.domElement.height*.5;}
 if(V24.steam&&V24.steamMat){const u=V24.steamMat.uniforms;u.t.value=VIS.t;u.px.value=renderer.domElement.height*.5;u.fogD.value=scene.fog?scene.fog.density:0;if(scene.fog)u.fogC.value.copy(scene.fog.color);u.map.value=lightTex;}
 V24W.t.value=VIS.t;if(scene.fog)V24W.sky.value.copy(scene.fog.color).lerp(new THREE.Color(.55,.68,.85),TOD.key==='day'?.45:.1);}
/* ---------- 效果：輕微 bloom＋遠景景深（高畫質才開；1/4 解析度模糊兩次，合成一次）、速度感（FOV、輕微晃動） ---------- */
function v24PostOn(){return state!=='menu'&&!!L&&QL.lvl<=1&&typeof V22!=='undefined'&&V22.E>=2&&!(typeof settings!=='undefined'&&settings.lowpower==='on')&&!(V23&&V23.power)&&!window.__v24nopost;}
function v24PostInit(w,h){const P=V24.post||(V24.post={});const ctxA=renderer.getContext().getContextAttributes();
 const mk=(W,H,ms)=>{const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:!!ms,stencilBuffer:false};
  const t=ms&&renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget&&ctxA&&ctxA.antialias?new THREE.WebGLMultisampleRenderTarget(W,H,o):new THREE.WebGLRenderTarget(W,H,o);t.texture.encoding=THREE.sRGBEncoding;t.texture.generateMipmaps=false;return t;};
 for(const k of['main','a','b'])if(P[k])P[k].dispose();P.main=mk(w,h,true);const q=[Math.max(1,w>>2),Math.max(1,h>>2)];P.a=mk(q[0],q[1]);P.b=mk(q[0],q[1]);P.w=w;P.h=h;
 if(!P.scene){P.scene=new THREE.Scene();P.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);P.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));P.quad.frustumCulled=false;P.scene.add(P.quad);
  const vs='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  P.copy=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:vs,fragmentShader:'uniform sampler2D t;varying vec2 vU;void main(){gl_FragColor=texture2D(t,vU);}',depthTest:false,depthWrite:false});
  P.blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:vs,depthTest:false,depthWrite:false,
   fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vU;void main(){vec4 c=texture2D(t,vU)*.2270;c+=(texture2D(t,vU+d*1.3846)+texture2D(t,vU-d*1.3846))*.3162;c+=(texture2D(t,vU+d*3.2308)+texture2D(t,vU-d*3.2308))*.0703;gl_FragColor=c;}'});
  P.comp=new THREE.ShaderMaterial({uniforms:{s:{value:null},b:{value:null},bk:{value:.3},th:{value:.72},hy:{value:.5},dk:{value:.5}},vertexShader:vs,depthTest:false,depthWrite:false,
   fragmentShader:'uniform sampler2D s,b;uniform float bk,th,hy,dk;varying vec2 vU;void main(){vec3 c=texture2D(s,vU).rgb,bl=texture2D(b,vU).rgb;'+
    'float w=dk*smoothstep(hy-.07,hy-.012,vU.y)*(1.-smoothstep(hy+.02,hy+.09,vU.y));c=mix(c,bl,w);'+                       // far band just under / around the horizon: slightly soft
    'vec3 hi=max(bl-vec3(th),0.)/(1.-th);c+=hi*hi*bk*1.6;gl_FragColor=vec4(min(c,vec3(1.)),1.);}'});}}
const _v24h=new THREE.Vector3(),_v24p=new THREE.Vector3();
{const _r=renderer.render;V24.r0=_r;renderer.render=function(sc,cm){
 if(sc!==scene||cm!==camera)return _r.call(this,sc,cm);
 // speed feel: a little wider FOV with speed, a very small shake on rough / fast roads (chase view stronger than cockpit)
 const spd=state==='run'&&typeof sim!=='undefined'?Math.abs(sim.speed||0)*3.6:0,k=clamp((spd-40)/80,0,1),ck=VIEW.cockpit,f0=cm.fov,p0=_v24p.copy(cm.position);let moved=false;
 if(k>0&&!window.__v24nofx){cm.fov=f0*(1+(ck?.035:.06)*k);const a=(ck?.004:.012)*k*(1+(typeof sim!=='undefined'&&sim.keyF&&/ice|snow|rut/.test(sim.keyF)?.6:0)),t=VIS.t;
  cm.position.x+=a*Math.sin(t*37.1)*Math.sin(t*5.3);cm.position.y+=a*Math.sin(t*41.7+1.3);cm.position.z+=a*Math.sin(t*33.9+2.1)*Math.sin(t*4.1);cm.updateProjectionMatrix();cm.updateMatrixWorld();moved=true;}
 try{
  v24MirrorRender();
  if(!v24PostOn())return _r.call(this,sc,cm);
  const sz=renderer.getDrawingBufferSize(_v24h),P=V24.post;if(!P||P.w!==sz.x||P.h!==sz.y)v24PostInit(sz.x,sz.y);const Q=V24.post,prev=renderer.getRenderTarget();
  renderer.setRenderTarget(Q.main);_r.call(this,sc,cm);
  // horizon height on screen (for the distance band)
  _v24h.set(Math.sin(sim.psi||0),0,Math.cos(sim.psi||0));cm.getWorldDirection(_v24p);_v24p.y=0;if(_v24p.lengthSq()<1e-4)_v24p.set(0,0,1);_v24p.normalize().multiplyScalar(600).add(cm.position);_v24p.y=cm.position.y;_v24p.project(cm);
  Q.comp.uniforms.hy.value=clamp(_v24p.y*.5+.5,0,1);Q.comp.uniforms.dk.value=ck?.18:.3;
  const night=TOD.key==='night'||TOD.key==='dusk';Q.comp.uniforms.bk.value=night?.4:.2;Q.comp.uniforms.th.value=night?.6:.76;
  Q.quad.material=Q.copy;Q.copy.uniforms.t.value=Q.main.texture;renderer.setRenderTarget(Q.a);_r.call(this,Q.scene,Q.cam);
  Q.quad.material=Q.blur;Q.blur.uniforms.t.value=Q.a.texture;Q.blur.uniforms.d.value.set(1/Q.a.width,0);renderer.setRenderTarget(Q.b);_r.call(this,Q.scene,Q.cam);
  Q.blur.uniforms.t.value=Q.b.texture;Q.blur.uniforms.d.value.set(0,1/Q.a.height);renderer.setRenderTarget(Q.a);_r.call(this,Q.scene,Q.cam);
  Q.quad.material=Q.comp;Q.comp.uniforms.s.value=Q.main.texture;Q.comp.uniforms.b.value=Q.a.texture;renderer.setRenderTarget(prev);_r.call(this,Q.scene,Q.cam);V24.postN=(V24.postN||0)+1;}
 finally{if(moved){cm.fov=f0;cm.position.copy(p0);cm.updateProjectionMatrix();cm.updateMatrixWorld();}}};}

/* ---------- 車內升級：ETC 機、皮革紋＋縫線、擋風玻璃上的儀表板倒影、夜間儀表背光與車頂燈、側後照鏡 ---------- */
const V24K={on:false};
function v24LeatherMat(m,scale,amt){if(!m||m.userData.v24l)return;m.userData.v24l=1;const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
  sh.vertexShader='varying vec3 vP24;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP24=position;');
  sh.fragmentShader='varying vec3 vP24;\nfloat h24(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+sh.fragmentShader.replace('#include <color_fragment>',
   `#include <color_fragment>
	{vec3 q=vP24*${scale.toFixed(1)};vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float n=mix(mix(mix(h24(i),h24(i+vec3(1,0,0)),f.x),mix(h24(i+vec3(0,1,0)),h24(i+vec3(1,1,0)),f.x),f.y),mix(mix(h24(i+vec3(0,0,1)),h24(i+vec3(1,0,1)),f.x),mix(h24(i+vec3(0,1,1)),h24(i+vec3(1,1,1)),f.x),f.y),f.z);
	 float g=h24(floor(vP24*${(scale*2.6).toFixed(1)}));diffuseColor.rgb*=1.+${amt.toFixed(3)}*(n-.5)+${(amt*.6).toFixed(3)}*(g-.5);}`);};
 m.customProgramCacheKey=()=>'v24leather'+scale;m.needsUpdate=true;}
function v24CockpitBuild(){const b=new CM.Buf(),e=new CM.Buf(),L2=h=>CM.lin(h),T=CM.T,BX=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>T(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz),TH=L2('#4a4640'),TH2=L2('#4f4a43');
 // ETC unit on the dash (left of the binnacle, by the glass) + antenna on the glass behind the mirror
 b.geo(BX(.11,.032,.075,-.2,-.258,-.86,-.06,.18,0),L2('#141518'));b.geo(BX(.1,.004,.05,-.2,-.241,-.862,-.06,.18,0),L2('#2a2c30'));b.geo(BX(.02,.006,.004,-.235,-.252,-.822,-.06,.18,0),L2('#5a5e64'));
 e.geo(BX(.008,.006,.004,-.17,-.252,-.823,-.06,.18,0),CM.raw(0x31ff7a));                                                // LED (green = card inserted)
 b.geo(BX(.05,.03,.004,-.36,.2,-.57,-.85,0,0),L2('#1b1c1f'));
 // stitching: thread dashes along the dash top edge, the binnacle hood and the door armrests
 const dash=(x0,x1,y,z,rx)=>{for(let x=x0;x<x1;x+=.016)b.geo(BX(.008,.0018,.0018,x+.004,y,z,rx||0),TH);};
 dash(-1.34,.6,-.347,-.66);dash(-1.34,.6,-.318,-.678);dash(-.22,.22,-.218,-.64,-.05);
 for(const[x,s]of[[.5,1],[-1.23,-1]])for(let z=-.35;z<.06;z+=.022)b.geo(BX(.0025,.0025,.012,x-s*.02+s*-.04*0-(s>0?.042:-.042),-.458,z),TH2);
 // passenger seat (seen when you look to the left): cushion, backrest, headrest, side bolsters, stitching
 const SE=L2('#26272a'),SE2=L2('#323336');b.geo(BX(.5,.12,.5,-.94,-.62,-.05),SE);b.geo(BX(.5,.62,.11,-.94,-.28,.22,-.14,0,0),SE);b.geo(BX(.26,.17,.09,-.94,.12,.28,-.1,0,0),SE2);
 for(const s of[-1,1]){b.geo(BX(.07,.5,.13,-.94+s*.22,-.3,.2,-.14,0,0),SE2);b.geo(BX(.07,.1,.5,-.94+s*.22,-.54,-.05),SE2);}
 for(let y=-.5;y<.0;y+=.022)for(const s of[-1,1])b.geo(BX(.0025,.012,.0025,-.94+s*.17,y,.163-y*.14,-.14,0,0),TH2);
 b.geo(BX(.008,.38,.4,-.94,-.42,.3,-.14,0,0),L2('#1f2023'));
 // dome / map light lens on the headliner + switch backlights on the centre stack
 b.geo(BX(.2,.012,.09,-.44,.3,-.42),L2('#4a4843'));e.geo(BX(.14,.004,.05,-.44,.293,-.42),CM.raw(0xfff1d6));
 for(const[x,c]of[[-.57,0x7fd0ff],[-.37,0x7fd0ff],[-.47,0xffa040]])e.geo(BX(.012,.004,.003,x,-.448,-.616),CM.raw(c));
 const dm=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true,depthTest:false}));dm.renderOrder=10.5;dm.frustumCulled=false;
 const em=new THREE.Mesh(e.build(),new THREE.MeshBasicMaterial({vertexColors:true,depthTest:false,toneMapped:false}));em.renderOrder=10.6;em.frustumCulled=false;
 // instrument backlight glow (additive, night only)
 const gl=new THREE.Mesh(T(new THREE.PlaneGeometry(.5,.2),0,-.286,-.75,-.25,0,0),new THREE.MeshBasicMaterial({map:lightTex,color:0x3a6a9a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false}));gl.renderOrder=11.5;gl.frustumCulled=false;
 const dg=new THREE.Mesh(T(new THREE.PlaneGeometry(.7,.5),-.44,.27,-.42,Math.PI/2,0,0),new THREE.MeshBasicMaterial({map:lightTex,color:0x8a7a5a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));dg.renderOrder=11.5;dg.frustumCulled=false;
 // dashboard reflection on the lower windshield: lit cluster / centre screen spots at night, the dash top sheen by day (additive)
 const rc=document.createElement('canvas');rc.width=256;rc.height=64;{const g=rc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,64);
  const sp=(x,y,rx,ry,c)=>{const gr=g.createRadialGradient(x,y,0,x,y,rx);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(x,y);g.scale(1,ry/rx);g.translate(-x,-y);g.fillStyle=gr;g.fillRect(x-rx,y-rx,rx*2,rx*2);g.restore();};
  sp(128+.37/1.28*256,10,34,10,'rgba(150,190,230,.9)');sp(128+(.37-.47)/1.28*256,12,30,11,'rgba(220,230,240,.85)');
  const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(90,90,95,.6)');gr.addColorStop(.6,'rgba(30,30,32,.15)');gr.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,256,64);}
 const rt=new THREE.CanvasTexture(rc),rg=new THREE.BufferGeometry(),P=[],U=[],gp=(u,v)=>visGlassPt(u,v,new THREE.Vector3()).addScaledVector(VCK.N,-.003);
 for(const[u,v,tu,tv]of[[-.64,0,0,0],[.64,0,1,0],[-.64,.2,0,1],[.64,.2,1,1]]){const p=gp(u,v);P.push(p.x,p.y,p.z);U.push(1-tu,1-tv);}
 rg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));rg.setIndex([0,1,2,1,3,2]);
 const rf=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:rt,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));rf.renderOrder=7.5;rf.frustumCulled=false;
 // side mirrors (outside the door glass): housing + glass with a live low-res view behind the car (high tier) or a static gradient
 const mc=document.createElement('canvas');mc.width=8;mc.height=32;{const g=mc.getContext('2d'),gr=g.createLinearGradient(0,0,0,32);gr.addColorStop(0,'#9fb3c8');gr.addColorStop(.5,'#c9d3dc');gr.addColorStop(.52,'#6c7076');gr.addColorStop(1,'#4a4d52');g.fillStyle=gr;g.fillRect(0,0,8,32);}
 const mStat=new THREE.CanvasTexture(mc);mStat.encoding=THREE.sRGBEncoding;const mirs=[];
 for(const[x,s]of[[.66,1],[-1.36,-1]]){const hg=new CM.Buf();hg.geo(T(new THREE.SphereGeometry(1,12,8,0,Math.PI*2,0,Math.PI*.55),x,-.2,-.8,-Math.PI/2,0,0,.13,.06,.085),L2('#1b1c1f'));hg.geo(BX(.12,.04,.05,x-s*.08,-.24,-.82),L2('#141518'));
  const hm=new THREE.Mesh(hg.build(),new THREE.MeshLambertMaterial({vertexColors:true,depthTest:false,side:THREE.DoubleSide}));hm.renderOrder=10.4;hm.frustumCulled=false;
  const gm=new THREE.Mesh(T(new THREE.PlaneGeometry(.235,.108),x,-.2,-.79,0,-s*.25,0),new THREE.MeshBasicMaterial({map:mStat,depthTest:false,toneMapped:false}));gm.renderOrder=10.45;gm.frustumCulled=false;
  mirs.push({hm,gm,x,s});}
 return{dm,em,gl,dg,rf,mirs,mStat};}
function v24CockpitInit(){if(V24K.on||typeof VCK==='undefined'||!VCK.grp||typeof V21K==='undefined'||!V21K.on)return;const mr=Math.random;Math.random=V24.U;
 try{const k=v24CockpitBuild();VCK.grp.add(k.dm,k.em,k.gl,k.dg,k.rf);for(const m of k.mirs)VCK.grp.add(m.hm,m.gm);Object.assign(V24K,k,{on:true});
  v24LeatherMat(V21K.dm.material,260,.16);v24LeatherMat(k.dm.material,260,.2);}
 finally{Math.random=mr;}}
function v24CockpitUpdate(){if(!V24K.on||!VCK.grp.visible)return;const kk=TOD.key,night=kk==='night',dusk=kk==='dusk';
 V24K.gl.material.opacity=night?.55:dusk?.3:0;V24K.dg.material.opacity=night?.18:0;V24K.rf.material.opacity=night?.34:dusk?.2:.1;
 V24K.em.material.color.setScalar(night?1:dusk?.8:.55);if(V21K.dm)V21K.dm.material.color.setScalar(night?1.35:1);
 const live=v24MirrorLive();for(const m of V24K.mirs){const want=live&&V24.mir?V24.mir.rt[m.s>0?0:1].texture:V24K.mStat;if(m.gm.material.map!==want){m.gm.material.map=want;m.gm.material.needsUpdate=true;}m.gm.material.color.setScalar(night?.55:1);}}
// live mirrors: one small render per mirror, every 4th frame, high tier only (each is a full scene pass at 192×88)
function v24MirrorLive(){return VIEW.cockpit&&state==='run'&&QL.lvl<=1&&typeof V22!=='undefined'&&V22.E>=2&&!(V23&&V23.power)&&V24K.on;}
function v24MirrorRender(){if(!v24MirrorLive()||!car)return;const M=V24.mir||(V24.mir={rt:[0,1].map(()=>{const t=new THREE.WebGLRenderTarget(192,88,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});t.texture.encoding=THREE.sRGBEncoding;
  t.texture.wrapS=THREE.RepeatWrapping;t.texture.repeat.x=-1;t.texture.offset.x=1;return t;}),cam:new THREE.PerspectiveCamera(24,192/88,.3,400),n:0,side:0});
 if((M.n++)%4)return;const s=M.side=1-M.side,m=V24K.mirs[s];if(!m)return;const vis=VCK.grp.visible,prev=renderer.getRenderTarget();
 m.gm.getWorldPosition(M.cam.position);const ps=sim.psi,bx=-Math.sin(ps),bz=-Math.cos(ps),ox=Math.cos(ps)*m.s*.18,oz=-Math.sin(ps)*m.s*.18;
 M.cam.lookAt(M.cam.position.x+bx*10+ox*10,M.cam.position.y-.6,M.cam.position.z+bz*10+oz*10);M.cam.updateMatrixWorld();
 VCK.grp.visible=false;const spr=V24.pp&&V24.pp.visible;if(spr)V24.pp.visible=false;
 try{renderer.setRenderTarget(M.rt[s]);V24.r0.call(renderer,scene,M.cam);}finally{renderer.setRenderTarget(prev);VCK.grp.visible=vis;if(spr)V24.pp.visible=true;}}

/* ---------- 遠處樹木：超過 280 m 換成交叉看板（同一份 instance 矩陣；比低面數錐體再少 90% 三角形） ---------- */
const VIS_TREE_BB=(()=>{const P=[],C=[],dk=new THREE.Color(0x1d3326),mid=new THREE.Color(0x35503d),sn=new THREE.Color(0xe9eef3);
 for(const a of[0,Math.PI/2]){const c=Math.cos(a),s=Math.sin(a),w=2.4,h=10.6;P.push(-w*c,.3,-w*s,w*c,.3,w*s,0,h,0);for(const t of[0,0,1]){const q=dk.clone().lerp(mid,.5);if(t)q.lerp(sn,.35);C.push(q.r,q.g,q.b);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);g.userData.shared=true;return g;})();
function v24TreeBB(){if(typeof treeIMs==='undefined')return;const cx=camera.position.x,cz=camera.position.z,on=true;
 for(const im of treeIMs){const u=im.userData;if(!u.visLo||u.visHi.attributes.position!==TREE_GEO.attributes.position)continue;if(!u.v24bb){const g=new THREE.BufferGeometry();for(const n in VIS_TREE_BB.attributes)g.setAttribute(n,VIS_TREE_BB.attributes[n]);
   for(const n in u.visHi.attributes)if(!g.attributes[n]&&n!=='position'&&n!=='normal'&&n!=='color'&&n!=='uv')g.setAttribute(n,u.visHi.attributes[n]);g.boundingSphere=u.visHi.boundingSphere.clone();u.v24bb=g;}
  const c=u.visHi.boundingSphere.center,d=Math.hypot(c.x-cx,c.z-cz)-u.visHi.boundingSphere.radius*.5;if(on&&d>280&&im.geometry===u.visLo)im.geometry=u.v24bb;else if((!on||d<=280)&&im.geometry===u.v24bb)im.geometry=u.visLo;}}
/* ---------- 三台新車的模型（從既有車型的幾何改出來；物理、碰撞尺寸由遊戲同事的 __v24cars 決定） ----------
   ev：平滑車身（前方格柵區塗成車身色）、全寬前燈條、左後葉子板的充電口蓋；camper：駕駛座上方延伸的生活艙（窗、門、車頂冷氣、側邊彩條）；
   tallkei：高頂輕自動車（上半部拉高、雙色車頂、車頂飾條）。 */
const V24_CAR_BASE={ev:'prius',camper:'hiace',tallkei:'kei'};
function v24CarKey(type){if(V24_CAR_BASE[type])return type;const L0=v24get(window.__v24cars);if(L0){const a=Array.isArray(L0)?L0:Object.keys(L0).map(k=>Object.assign({key:k},L0[k]));
  const e=a.find(q=>q&&(q.key===type||q.type===type||q.id===type));const b=e&&(e.body||e.model||e.vis);if(b&&V24_CAR_BASE[b])return b;}
 const t=String(type||'');return /(^|_)ev|electric/.test(t)?'ev':/camp/.test(t)?'camper':/tall.?kei|kei.?tall|superheight|tallwagon/.test(t)?'tallkei':null;}
function v24Append(geo,buf){const G=buf.build(),out=new THREE.BufferGeometry(),A=geo.attributes,n0=A.position.count,n1=G.attributes.position.count;
 for(const k in A){const it=A[k].itemSize,src=G.attributes[k],arr=new Float32Array((n0+n1)*it);arr.set(A[k].array.subarray?A[k].array.subarray(0,n0*it):A[k].array,0);
  if(src)arr.set(src.array,n0*it);else if(k==='pm'||k==='gw'){for(let i=0;i<n1;i++)arr[(n0+i)*it]=k==='pm'?(buf.M[i]||0):(buf.W[i]||0);}out.setAttribute(k,new THREE.Float32BufferAttribute(arr,it));}
 out.computeBoundingSphere();out.userData.shared=true;return out;}
function v24Recolor(geo,fn){const p=geo.attributes.position,c=geo.attributes.color,pm=geo.attributes.pm;for(let i=0;i<p.count;i++){const r=fn(p.getX(i),p.getY(i),p.getZ(i),c.getX(i),c.getY(i),c.getZ(i),pm?pm.getX(i):0);
  if(r){c.setXYZ(i,r[0],r[1],r[2]);if(pm&&r[3]!=null)pm.setX(i,r[3]);}}c.needsUpdate=true;if(pm)pm.needsUpdate=true;}
function v24CarParts(key){const base=V24_CAR_BASE[key],B=carParts(base),P=Object.assign({},B),cl=g=>{const q=g.clone();q.userData.shared=true;return q;};
 P.body=cl(B.body);P.head=cl(B.head);P.glass=cl(B.glass);P.lamp=cl(B.lamp);P.dims=Object.assign({},B.dims);const D=P.dims,ZF=D.front,ZR=D.rearZ!=null?D.rearZ:-Math.abs(D.rear),hw=D.wid/2,PA=CM.paint(1),LN=CM.paint(.32),L2=h=>CM.lin(h);
 if(!P.body.attributes.pm){const n=P.body.attributes.position.count;P.body.setAttribute('pm',new THREE.Float32BufferAttribute(new Float32Array(n),1));}
 if(key==='ev'){// grille field → body colour; LED light bar across the nose; charging port lid
  v24Recolor(P.body,(x,y,z,r,g,b,pm)=>z>ZF-.32&&y>.28&&y<.66&&!pm&&r<.12&&g<.12?[.97,.97,.97,1]:null);
  const h=new CM.Buf();h.geo(CM.T(new THREE.BoxGeometry(D.wid*.72,.016,.03),0,.73,ZF-.2),new THREE.Color(.9,.94,1));P.head=v24Append(P.head,h);
  const b=new CM.Buf(),zP=ZR+.62;b.geo(CM.T(new THREE.BoxGeometry(.012,.13,.14),hw-.035,.86,zP),LN);b.geo(CM.T(new THREE.BoxGeometry(.014,.11,.12),hw-.03,.86,zP),PA);
  b.geo(CM.T(new THREE.BoxGeometry(.03,.012,.5),0,.21,0),L2('#202224'));P.body=v24Append(P.body,b);}
 if(key==='camper'){// cab-over living module on the van chassis
  const b=new CM.Buf(),g=new CM.Buf(),W=hw+.07,Y0=.95,Y1=2.98,zA=ZR-.12,zB=ZF-1.02,zN=ZF-.38,WH=CM.paint(1);
  b.geo(CM.T(new THREE.BoxGeometry(W*2,Y1-Y0,zB-zA),0,(Y0+Y1)/2,(zA+zB)/2),WH);
  b.geo(CM.T(new THREE.BoxGeometry(W*2-.04,.86,zN-zB),0,2.5,(zB+zN)/2),WH);b.geo(CM.T(new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2),0,2.07,zN-.02,Math.PI/2,0,0,W-.02,.42,.43),WH);   // bunk over the cab, rounded nose
  for(const s of[1,-1]){b.geo(CM.T(new THREE.BoxGeometry(.01,.07,zB-zA-.3),s*(W+.005),1.6,(zA+zB)/2-.05),L2('#2f5d8a'));b.geo(CM.T(new THREE.BoxGeometry(.01,.035,zB-zA-.3),s*(W+.005),1.5,(zA+zB)/2-.05),L2('#d8a03a'));
   for(const[z0,w]of[[zA+.7,.7],[zB-1.0,.9]])g.geo(CM.T(new THREE.BoxGeometry(.012,.5,w),s*(W+.006),2.1,z0),L2('#1c242d'));g.geo(CM.T(new THREE.BoxGeometry(.012,.24,.5),s*(W+.006),2.55,(zB+zN)/2),L2('#1c242d'));}
  const zd=zA+1.55;for(const[dy,dz,h,w]of[[0,-.31,1.75,.025],[0,.31,1.75,.025]])b.geo(CM.T(new THREE.BoxGeometry(.014,h,w),W+.007,1.03+h/2,zd+dz),LN);   // entry door (left side)
  b.geo(CM.T(new THREE.BoxGeometry(.014,.025,.64),W+.007,2.78,zd),LN);g.geo(CM.T(new THREE.BoxGeometry(.012,.36,.3),W+.009,2.25,zd),L2('#1c242d'));b.geo(CM.T(new THREE.BoxGeometry(.03,.03,.12),W+.02,1.75,zd+.2),L2('#9aa0a6'));
  b.geo(CM.T(new THREE.BoxGeometry(.4,.07,.8),0,1.07,zd),L2('#3a3d42'));                                                  // step
  b.geo(CM.T(new THREE.BoxGeometry(.75,.24,.9),0,Y1+.12,zA+1.4),L2('#e8e8e4'));b.geo(CM.T(new THREE.BoxGeometry(.5,.08,.5),0,Y1+.04,zB-.6),L2('#c8ccd0'));   // roof AC + skylight
  g.geo(CM.T(new THREE.BoxGeometry(W*1.2,.45,.012),0,2.2,zA-.006),L2('#1c242d'));for(const s of[1,-1])b.geo(CM.T(new THREE.BoxGeometry(.03,1.9,.03),s*.45,1.95,zA-.03),L2('#9aa0a6'));   // rear window, ladder rails
  for(let y=1.2;y<2.9;y+=.25)b.geo(CM.T(new THREE.BoxGeometry(.9,.02,.02),0,y,zA-.03),L2('#9aa0a6'));
  P.body=v24Append(P.body,b);P.glass=v24Append(P.glass,g);D.height=Y1+.24;}
 if(key==='tallkei'){// stretch the cabin upwards, white roof, roof garnish
  const st=y=>y>.95?.95+(y-.95)*1.12:y;for(const G of[P.body,P.glass]){const p=G.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,st(p.getY(i)));p.needsUpdate=true;G.computeBoundingSphere();}
  const top=D.height*1.0+.08;v24Recolor(P.body,(x,y,z,r,g,b,pm)=>pm&&y>top-.09&&Math.abs(x)<hw-.08?[.94,.94,.93,0]:null);
  const b=new CM.Buf();for(const s of[1,-1])b.geo(CM.T(new THREE.BoxGeometry(.025,.02,1.4),s*(hw-.16),top+.01,-.2),L2('#1b1c1e'));P.body=v24Append(P.body,b);D.height=+(D.height*1.08).toFixed(3);}
 P.v24=key;return P;}
{const _cp=carParts;carParts=function(type){const k=V24_CAR_BASE[type]?type:null;if(!k)return _cp(type);if(CAR_PARTS[type])return CAR_PARTS[type];return CAR_PARTS[type]=v24NR(()=>v24CarParts(k));};
 const _mc=makeCar;makeCar=function(color,parked,type){const k=v24CarKey(type);if(k&&!CAR_SPECS[k])Object.defineProperty(CAR_SPECS,k,{value:CAR_SPECS[V24_CAR_BASE[k]],enumerable:false,configurable:true});return _mc(color,parked,k||type);};}

/* ---------- 掛勾 ---------- */
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{v24Begin(lv);}catch(e){__elog(e,'v24 scenery');console.error(e);}return r;};
 const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{v24SceneFrame();v24PartsFrame();v24CockpitInit();v24CockpitUpdate();v24TreeBB();}catch(e){if(!V24.err){V24.err=1;__elog(e,'v24 frame');console.error(e);}}return r;};
 // v21 generic scenery yields to a v24 scene on the same level (the new scene replaces it)
 const _vb=v21sBuild;v21sBuild=function(lv){const I=v24Info(lv);if(I.scene)return;return _vb(lv);};
 const _on=v21sOn;v21sOn=function(lv){return _on(lv);};
 if(window.__dojo)Object.assign(window.__dojo,{V24,V24S,V24K,v24Info,v24Dbg:{build:lv=>buildWorld(lv),scene:()=>scene,camera:()=>camera,sky:()=>sky,carParts:t=>carParts(t),makeCar:(c,p,t)=>makeCar(c,p,t),rend:()=>renderer}});});
