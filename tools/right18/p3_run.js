/* ---------- 車、行人的物件池（開車中不再新建） ---------- */
function rtMoto(){const g=new THREE.Group();g.userData.dims={len:2.1,wid:.74,front:1.1,rear:1.0,height:1.75};g.userData.visBig=true;g.rotation.order='YXZ';
 const L=bgMotoParts(f24c('#8a3a34'));L.pop();   // 最後一個零件是停車用的側柱
 const K=f24c('#20242b'),J=f24c('#2f4f86'),W=f24c('#f2f2ee'),P=[],N=[],C=[];
 const tube=(a,b,r0,r1,c,n)=>L.push([CM.cyl(a,b,r0,r1,n||7),c]);
 tube([0,.86,-.2],[0,1.36,.02],.17,.2,J,9);tube([0,1.36,.02],[0,1.44,.05],.2,.08,J,9);L.push([BG_E(new THREE.SphereGeometry(1,10,7),0,1.6,.1,0,0,0,.14,.155,.165),W]);L.push([BG_E(new THREE.SphereGeometry(1,10,3,GQ90-1,2,1.12,.62),0,1.6,.1,0,0,0,.147,.162,.173),K]);
 for(const s of[1,-1]){tube([s*.19,1.33,.05],[s*.27,1.08,.24],.06,.05,J);tube([s*.27,1.08,.24],[s*.29,1.02,.47],.05,.04,J);tube([s*.1,.86,-.12],[s*.17,.72,.28],.085,.07,K);tube([s*.17,.72,.28],[s*.17,.36,.02],.07,.05,K);L.push([BG_E(new THREE.BoxGeometry(.1,.08,.26),s*.17,.32,.06),K]);}
 for(const[g0,c]of L){const q=g0.index?g0.toNonIndexed():g0,p=q.attributes.position,n=q.attributes.normal,cc=q.attributes.color;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));if(c)C.push(c[0],c[1],c[2]);else C.push(cc.getX(i),cc.getY(i),cc.getZ(i));}q.dispose();}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.computeBoundingSphere();G.userData.shared=true;
 const m=new THREE.Mesh(G,schMat('rtMoto',()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));g.add(m);return g;}
function rtPool(){if(RT.O)return RT.O;const O={cars:[],truck:null,moto:null,all:[]};gameNoRand(()=>{const ty=['sienta','yaris','kei','prius','hiace','yaris','sienta','kei','prius','yaris','sienta','kei','prius','yaris'],co=[0xb9bec4,0x2a4f8f,0xf2f2f0,0x8a1f24,0xe9ebec,0x5d6a72,0x30363c,0x9fb7a8,0xf4f4f2,0xb9bec4,0x2a4f8f,0xd9d4c7,0xb9bec4,0x8a1f24];
  for(let i=0;i<14;i++){const o=newCar(co[i],false,ty[i]);O.cars.push(o);}
  const g=new THREE.Group();g.userData.dims={len:8.2,wid:2.3,front:4.1,rear:4.1,height:3.3,tailX:1.0,tailY:1.2};g.userData.visBig=true;try{bgUpgrade(g,'t4',false,null);}catch(e){rtLog(e,'truck');const b=new THREE.Mesh(new THREE.BoxGeometry(2.3,3.1,8.1),new THREE.MeshLambertMaterial({color:0xdfe2e4}));b.position.y=1.7;g.add(b);}O.truck=g;
  try{O.moto=rtMoto();}catch(e){rtLog(e,'moto');O.moto=newCar(0x222222,false,'kei');}
  O.all=[...O.cars,O.truck,O.moto];for(const o of O.all){o.visible=false;o.rotation.order='YXZ';scene.add(o);}});return RT.O=O;}
function rtHide(){if(RT.O)for(const o of RT.O.all)o.visible=false;if(RT.used){for(const o of G19.ped)o.visible=false;if(GN.bike)GN.bike.visible=false;RT.used=false;}}
const rtObj=n=>n.o==='T'?RT.O.truck:n.o==='M'?RT.O.moto:RT.O.cars[n.o];
/* ---------- 狀態 ---------- */
function rtInit(){return{k:-1,S:null,res:[null,null,null,null,null],said:{},bl:0,blT:0,okN:0,miss:0};}
const rtPh0=t=>t==='D'?'SL':t==='E'?'RA':'G';
// ph：G 綠、Y 黃、R 紅、SL 紅燈＋直行・左轉箭頭、RA 紅燈＋右箭頭、Y2 箭頭後的黃燈
const RT_LAMP={G:['g',0],Y:['y',0],Y2:['y',0],R:['r',0],SL:['r',3],RA:['r',4]};
function rtLamps(J,ph){const S=J.sig;if(!S||S.ph===ph)return;S.ph=ph;const q=RT_LAMP[ph],set=(m,on,h,o)=>m&&m.material.color.setHex(on?h:o);set(S.L3.g,q[0]==='g',0x2fe0a0,0x0f2a22);set(S.L3.y,q[0]==='y',0xffc21a,0x2a2410);set(S.L3.r,q[0]==='r',0xff3a2a,0x3a1210);
 for(let i=0;i<3;i++)set(S.ar[i],!!(q[1]&(1<<i))&&(q[1]===3?i<2:i===2),0x39ff9a,0x333333);}
/* 進到一個路口的範圍：排好車流、行人 */
function rtEnter(st,k){const J=rtGeo()[k],N=st.rt;N.k=k;const S=N.S={ph:rtPh0(J.type),t:0,tn:0,wait:0,lineW:0,in:0,clr:0,v:[],n:[],pd:[],sp:0,seq:0,trig:0,gapT:-1,ob:0,intr:0,bl30:null,canStop:true,id:0,same:0,x:0,late:0,xw:0,warn:0};
 const P=J.path.on,add=(p,u,o,x)=>S.n.push(Object.assign({p,u,v:11,o,off:0,go:0,id:S.id++},x||{}));
 if(J.type==='E'){for(let i=0;i<2;i++)add('on',P.u.stop-2.6-i*6.8,i,{v:0});}
 else for(let i=0,u=14;u<P.u.out+(k?J.X-RT_X[k-1]-90:120)&&i<7;i++,u+=30+((i*7)%5))add('on',u,i);
 if(J.type==='C')add('opp',J.path.opp.u.mid-1.75,11,{v:0});if(J.type==='D')add('opp',J.path.opp.u.stop-2.6,11,{v:0});
 add('xL',J.path.xL.u.stop-2.5,12,{v:0});add('xR',J.path.xR.u.stop-2.6,13,{v:0});
 if(J.type==='A')S.pd.push({i:0,q:[[RT_R+5.3,-9.9],[RT_R-5.4,-9.9],[RT_R-5.4,-46]],u:0,v:0,go:0});
 if(J.type==='C')S.pd.push({i:0,q:[[RT_R-5.4,-14],[RT_R-5.4,-9.9],[RT_R+5.3,-9.9]],u:0,v:0,go:0});   // 等 6.5 秒後開始走，箭頭亮的時候還在斑馬線上
 if(J.type==='D')S.pd.push({i:0,q:[[RT_R+5.3,-9.9],[RT_R-5.4,-9.9]],u:0,v:0,go:0});
 if(J.type==='B')S.pd.push({i:0,q:[[RT_R-1,-9.9],[RT_R-5.4,-9.9],[RT_R-5.4,-46]],u:0,v:1.3,go:1},{i:1,q:[[RT_R+5.4,8],[RT_R+5.4,44]],u:0,v:1.2,go:1});
 if(J.type==='E')S.pd.push({i:'b',q:[[-17,-8.35],[2.5,-8.35],[6.2,-9.5],[RT_R+6.3,-9.5],[RT_R+9.5,-8.3],[RT_E-12,-8.3]],u:0,v:0,go:0},{i:0,q:[[RT_R+5.6,-15],[RT_R+5.6,-46]],u:0,v:1.2,go:1});
 rtLamps(J,S.ph);RT.lastPh='';}
/* ---------- 號誌：每種路口自己的順序（黃燈 3 秒；玩家還在路口裡時，其他方向都不會動） ---------- */
function rtGo(J,S,ph,P){S.ph=ph;S.t=0;if(ph==='Y'||ph==='Y2'){const d=RT_ST-P.fx,v=Math.max(0,sim.u);S.canStop=d>0&&d>v*.75+v*v/6;}if(ph==='G'||ph==='SL')S.tn=0;if(ph==='R')S.x=0;rtLamps(J,ph);}
function rtSigTick(J,S,P,dt){S.t+=dt;if(P.fx>-60)S.tn+=dt;const inn=P.fx>RT_IN&&!S.clr,stp=sim.speed<.7,ln=P.fx>RT_ST-8.3&&P.fx<=RT_IN;if(inn&&stp)S.wait+=dt;if(ln&&stp)S.lineW+=dt;const t=S.t,g=ph=>rtGo(J,S,ph,P),T=J.type;
 if(S.clr&&S.ph!=='RA'&&S.ph!=='G')return;   // 玩家轉過去了：燈停在原地就好
 if(T==='A')return;
 if(S.ph==='G'){let y=false;if(T==='B'){const n=S.n.find(q=>q.o==='T'&&q.p==='on'),d=n?J.path.on.u.stop-n.u-4.1:0;y=(inn&&S.wait>2.2&&d>27&&d<34)||(inn&&S.wait>17)||S.tn>38;}else if(T==='C')y=(inn&&S.wait>11)||S.lineW>16||S.tn>38;else y=(inn&&S.wait>13)||S.lineW>16||t>26;if(y&&t>3)g('Y');}
 else if(S.ph==='SL'){if(S.lineW>3.4||(inn&&S.wait>3)||S.tn>30)g('Y');}
 else if(S.ph==='Y'){if(t>3)g(T==='B'?'R':'RA');}
 else if(S.ph==='RA'){if(T==='E'&&!S.trig){const d=RT_ST-P.fx,v=Math.max(0,sim.u);if((d>1&&d<Math.max(9,v*.85+v*v/4.6))||S.tn>30){S.trig=1;g('Y2');}}else if(t>(T==='C'?12:9))g('Y2');}
 else if(S.ph==='Y2'){if(t>3)g('R');}
 else if(S.ph==='R'){if(t>(T==='E'?6.5:8)&&!inn&&!S.n.some(q=>(q.p==='xL'||q.p==='xR')&&q.go&&q.u<J.path[q.p].u.stop+24))g(T==='D'?'SL':'G');}}
const rtMay=(ph,p)=>p==='on'||p==='same'?ph==='G'||ph==='SL':p==='opp'?ph==='RA':false;
/* ---------- 車流：對向一台接一台（A、E 會有一個大空檔）；B 的大貨車後面跟著機車 ---------- */
const RT_SEQ={A:[[3.6],[2.4],[2.5,'',1],[12],[2.7],[2.5],[3.5],[2.5],[2.6,'',1],[12]],B:[[2.8],[2.7],[3.0,'T'],[3.9],[2.7]],C:[[2.7],[2.6],[2.8,'',1],[6.6]],D:[[2.9],[2.7],[3.1]],E:[[2.5],[3.0,'',1],[10.5],[2.7],[2.6],[2.8,'',1]]};
function rtFree(S){for(let i=0;i<11;i++)if(!S.n.some(q=>q.o===i))return i;return -1;}
function rtSpawn(J,S,P,dt){if(S.clr)return;const T=J.type;if(!S.trig&&T!=='E'&&P.fx>-100){S.trig=1;S.seq=0;}if(T==='E'&&!S.trig)return;
 S.sp-=dt;if(S.sp>0)return;const Q=RT_SEQ[T],e=S.trig||T==='B'?Q[S.seq%Q.length]:[2.8];const last=S.n.reduce((a,q)=>q.p==='on'&&(a==null||q.u<a)?q.u:a,null);if(last!=null&&last<20)return;
 if(e[1]==='T'){if(!S.n.some(q=>q.o==='T'||q.o==='M')){S.n.push({p:'on',u:9,v:11,o:'T',off:-.3,go:0,id:S.id++},{p:'on',u:4.6,v:11,o:'M',off:1.72,go:0,run:1,id:S.id++});S.seq++;}else{S.seq++;return;}}
 else{const o=rtFree(S);if(o<0){S.sp=.4;return;}S.n.push({p:'on',u:3,v:11,o,off:0,go:0,g:e[2]||0,id:S.id++});S.seq++;}
 const nx=(S.trig||T==='B'?Q[S.seq%Q.length]:[2.8])[0];S.sp=nx;}
const RT_Q={x:0,z:0,h:0},RT_A={on:0,same:1,opp:2,xL:3,xR:4};
function rtNpc(J,S,P,c,dt){const ob=P.ob,near=[];
 // 橫向的車：等在停止線後；我們這邊紅燈、路口裡沒有玩家時走一輪
 if(S.ph==='R'&&S.t>1.3&&!S.x&&!(P.fx>RT_IN-.8&&!S.clr)){S.x=1;for(const n of S.n)if(n.p==='xL'||n.p==='xR')n.go=1;}
 // 旁邊直行車道（④：只亮直行・左轉箭頭時，同方向的直行車從左邊開過去）
 if(J.type==='D'&&S.ph==='SL'&&S.same<2&&c.s>J.X-72&&c.d<-.7&&P.fx<RT_IN){S.sameT=(S.sameT||0)-dt;if(S.sameT<=0){const u=c.s-(J.X-150)-38;const o=rtFree(S);if(u>2&&o>=0&&!S.n.some(q=>q.p==='same'&&q.u<u+13)){S.n.push({p:'same',u,v:11,o,off:0,go:0,id:S.id++});S.same++;S.sameT=2.6;}}}
 for(const n of S.n){const O=rtObj(n),D=O.userData.dims,hl=D.len/2,Q=J.path[n.p],fr=n.u+hl,dl=Q.u.stop-fr;let a=1.9*(1-Math.pow(n.v/(n.run&&n.go?12.5:11),4)),gap=1e9,dv=0;
  for(const m of S.n)if(m!==n&&m.p===n.p&&m.u>n.u&&Math.abs(m.off-n.off)<1.2){const g=m.u-rtObj(m).userData.dims.len/2-fr;if(g<gap){gap=g;dv=n.v-m.v;}}
  const may=rtMay(S.ph,n.p);if(!n.go&&n.p!=='xL'&&n.p!=='xR'){
   if(n.p==='opp'){if(may&&S.t>.7&&!(P.fx>1&&P.fl>.6&&!S.clr))n.go=1;else{const g=(J.type==='C'?Q.u.mid:Q.u.stop)-fr;if(g<gap){gap=g;dv=n.v;}}}
   else if(!may&&dl>-.4){if(n.run||n.v*n.v/(2*Math.max(.2,dl))>3.4)n.go=1;else if(dl<gap){gap=Math.max(.05,dl);dv=n.v;}}}
  else if((n.p==='xL'||n.p==='xR')&&!n.go&&dl<gap){gap=Math.max(.05,dl);dv=n.v;}
  // 玩家擋在前面：半秒後開始煞車（最多 6.5 m/s²）
  rtAt(Q,n.u,n.off,RT_Q);const dx=RT_Q.x-c.x,dz=RT_Q.z-c.z,d2=dx*dx+dz*dz;n.br=0;
  if(d2<45*45&&!S.pend){let hit=-1;for(let w=.6;w<Math.min(32,4+n.v*n.v/8);w+=1.2){rtAt(Q,fr+w,n.off,RT_Q);if(inOBB(ob,RT_Q.x,RT_Q.z,D.wid/2+.25)){hit=w;break;}}
   if(hit>0){n.see=(n.see||0)+dt;if(n.see>.5){const g=hit-1.1;if(g<gap){gap=Math.max(.05,g);dv=n.v;n.br=1;}}}else n.see=0;}
  if(gap<1e8){const s0=1.8,ss=s0+Math.max(0,n.v*(n.p==='on'?.95:1.0)+n.v*dv/(2*Math.sqrt(1.9*2.4)));a=Math.min(a,1.9*(1-Math.pow(n.v/11,4)-Math.pow(ss/Math.max(.1,gap+.6),2)));if(gap<.35&&n.v<1.5)a=-6;}
  a=clamp(a,-6.5,1.9);if(n.br&&a<-3.6)S.hard=1;n.a=a;n.v=Math.max(0,n.v+a*dt);if(n.v<.12&&a<=0)n.v=0;n.u+=n.v*dt;
  if(n.p==='on'&&n.g){if(J.type==='E'&&n.u>Q.u.conf-34)S.walk=1;if(n.u>Q.u.conf-2){S.gapT=0;n.g=0;}}   // 這台後面有大空檔（⑤ 的自行車從後面來，要早一點出發）
  if(n.u>Q.len-1)n.dead=1;else if(n.p==='on'&&fr>Q.u.out){rtAt(Q,n.u,0,RT_Q);const l=locate(RT_Q.x,RT_Q.z,Math.max(0,Math.round(c.s-40)));if(l.s<c.s-46)n.dead=1;}
  if(d2<14*14)near.push(n);}
 for(let i=S.n.length-1;i>=0;i--)if(S.n[i].dead)S.n.splice(i,1);
 if(S.gapT>=0){S.gapT+=dt;if(S.gapT>.6)S.walk=1;   // ① 的行人：空檔開始後半秒踏上斑馬線（只顧著看對向就會漏看）
  if(S.gapT>12){S.gapT=-1;if(J.type==='A'&&P.fx>1&&!S.clr&&!S.late){S.late=1;rtSay('late','剛剛那個空檔夠大，可以轉。不急，等下一個','info',3.2,3);}}}
 return near;}
RTT('剛剛那個空檔夠大，可以轉。不急，等下一個','That gap was big enough. No rush, wait for the next one');
// 行人、腳踏車：沿折線走
function rtWalk(J,w,o){let u=w.u;for(let i=0;i<w.q.length-1;i++){const a=w.q[i],b=w.q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(u<=l||i===w.q.length-2){const t=clamp(u/l,0,1);o.xi=a[0]+(b[0]-a[0])*t;o.la=a[1]+(b[1]-a[1])*t;o.a=Math.atan2(b[1]-a[1],b[0]-a[0]);o.end=i===w.q.length-2&&u>=l;return o;}u-=l;}return o;}
const RT_W={xi:0,la:0,a:0,end:false};
function rtPeds(J,S,dt){if(J.type==='C'&&S.wait>6.5&&!S.pd[0].go){S.pd[0].go=1;S.pd[0].v=1.0;}
 if(S.walk)for(const w of S.pd)if(!w.go&&(w.i==='b'||J.type==='A')){w.go=1;w.v=w.i==='b'?4.1:1.35;}
 for(const w of S.pd){if(w.go&&!w.stop)w.u+=w.v*dt;rtWalk(J,w,RT_W);w.xi=RT_W.xi;w.la=RT_W.la;w.end=RT_W.end;w.h=J.h+RT_W.a;}}
const rtOnX=w=>!w.end&&w.go&&w.la<-RT_ZX[0]+.6&&w.la>-RT_ZX[1]-.6&&w.xi>RT_R-4.6&&w.xi<RT_R+4.8;
/* ---------- 每幀把狀態畫出來（重播時照重播紀錄，不跑這裡） ---------- */
function rtPose(st,dt){const N=st.rt,O=rtPool(),S=N&&N.S,J=S&&rtGeo()[N.k];for(const o of O.all)o._rt=0;
 if(S)for(const n of S.n){const o=rtObj(n);rtAt(J.path[n.p],n.u,n.off,RT_Q);o._rt=1;o._op=n.p==='opp';o.position.set(RT_Q.x,J.y,RT_Q.z);o.rotation.set(0,RT_Q.h,n.o==='M'?0:0);if(!o.visible)o.visible=true;const w=o.userData.wheels,far=o.userData.c161&&o.userData.c161.lvl>0;if(w&&dt)for(const q of w)if(q.children[0]){if(far)q.children[0].rotation.x=0;else q.children[0].rotation.x+=n.v/.33*dt;}   // 高畫質的遠距離車輪網格沒有「各輪中心」（wz）屬性，轉了會繞著車子中心飛起來 → 遠的不轉
  const tl=o.userData.tl;if(tl&&n.lit!==(n.a<-.8||n.v<.1?1:0)){n.lit=n.a<-.8||n.v<.1?1:0;tl.color.setHex(n.lit?0xff2a1a:0x5a0c0c);}}
 for(const o of O.all)if(!o._rt&&o.visible)o.visible=false;
 RT.used=true;for(const o of G19.ped)o._rt=0;if(GN.bike)GN.bike._rt=0;
 if(S)for(const w of S.pd){const o=w.i==='b'?GN.bike:G19.ped[w.i];if(!o)continue;if(w.i==='b'&&(!w.go||w.end))continue;o._rt=1;const p=J.P(w.xi==null?w.q[0][0]:w.xi,w.la==null?w.q[0][1]:w.la);o.position.set(p.x,J.y+(Math.abs(w.la)>12.5||w.xi>RT_R+4.6||w.xi<RT_R-4.4?.14:0),p.z);o.rotation.set(0,w.go||w.i==='b'?(w.h||0):J.h+Math.PI,0);o.visible=true;
   const L2=o.userData.legs;if(L2){const a=w.go&&!w.end?Math.sin(w.u*5.2)*.45:0;L2[0].rotation.x=a;L2[1].rotation.x=-a;}}
 for(const o of G19.ped)if(!o._rt)o.visible=false;if(GN.bike&&!GN.bike._rt)GN.bike.visible=false;}
/* ---------- 教練：同一件事只講第一次 ---------- */
function rtSay(k,t,kind,hold,pri){const N=L._st.rt;if(!N||N.said[k])return false;N.said[k]=1;coach(t,kind||'info',hold||3,pri||3);return true;}
function rtViol(S,k,txt,say){if(S.v.includes(k))return;S.v.push(k);RT.tk[txt]=k;RT.cq.push(stats.t);gameViol('rt_'+k,txt,say);}
/* ---------- 主迴圈 ---------- */
const RT_P={fx:0,fl:0,xc:0,lc:0,ob:null};
function rtTick(lv,st,c,dt){if(guide.quiet||FK.frz)return null;const N=st.rt||(st.rt=rtInit()),JJ=rtGeo();rtPool();
 {let k=N.k;if(k<0)k=0;while(k<4&&c.s>RT_X[k]+RT_L+26&&N.res[k]!=null)k++;if(k!==N.k)rtEnter(st,k);}
 const J=JJ[N.k],S=N.S,P=RT_P;{const q=gameRel(J.B,J.h,c.x,c.z),a=c.psi-J.h,lf=gameFront();P.xc=q[0];P.lc=q[1];P.fx=q[0]+Math.cos(a)*lf;P.fl=q[1]+Math.sin(a)*lf;P.ob=playerOBB();}
 if(RT.wm)RT.wm.visible=N.k===0&&!S.clr&&S.gapT<0&&P.fx>-75&&!(S.wait>1.2&&Math.abs(P.fx-RT_WP)<1.6);
 S.pend=!!st.pend;const W=fkWhere();
 if(!st.pend&&state==='run'&&W.b&&W.b.sp.wrong&&W.out&&W.u>=W.b.sp.commit){rtWrong(st,J,S,W.b.id);return null;}
 rtSigTick(J,S,P,dt);rtSpawn(J,S,P,dt);const near=rtNpc(J,S,P,c,dt);rtPeds(J,S,dt);rtPose(st,dt);
 if(!st.pend&&state==='run'){rtHit(J,S,near);if(!st.pend){rtJudge(st,J,S,P,c,dt);rtCoach(st,J,S,P,c,dt);}}
 rtHud(st);
 if(c.s>=RT_FIN&&!st.pend){rtUiHide();return{done:true};}return null;}
const RT_HIT={on:[RTT('右轉時撞上對向直行車','Hit an oncoming car while turning right'),[RTT('對向直行和左轉的車優先，就算你先開進路口也一樣。','Oncoming traffic going straight or turning left has priority, even if you entered first.'),RTT('在路口中間等，車身擺正，不要伸進對向車道。','Wait in the middle with the car straight; stay out of the oncoming lane.')]],
 M:[RTT('右轉時撞到對向機車','Hit an oncoming motorcycle while turning right'),[RTT('大車停下來讓你，後面還可能有機車衝出來：等大車旁邊也看清楚了再轉。','A truck stopping for you can hide a motorcycle: turn only when you can see past the truck.'),RTT('機車看起來比實際遠、比實際慢。','Motorcycles look farther away and slower than they are.')]],
 opp:[RTT('撞到對面等右轉的車','Hit the car waiting to turn right opposite you'),[RTT('在中心點前面停好，不要開到對面右轉車的位置。','Stop short of the center; leave room for the car opposite.')]],
 same:[RTT('和旁邊直行的車擦撞','Sideswiped the car going straight beside you'),[RTT('右轉車道要提早進，換車道前看旁邊。','Move into the right-turn lane early and check beside you first.')]],
 x:[RTT('在路口被橫向的車撞上','Hit by cross traffic in the junction'),[RTT('紅燈時橫向是綠燈，車會直接開過來。','On your red the cross street has green, and cars come straight through.')]],
 ped:[RTT('撞到斑馬線上的行人','Hit a pedestrian on the crosswalk'),[RTT('轉進去的斑馬線行人優先：開始轉之前就先看有沒有人。','Pedestrians on the crosswalk you turn into go first: look before you start turning.')]],
 bike:[RTT('撞到斑馬線上的自行車','Hit a bicycle on the crosswalk'),[RTT('自行車會從右後方直行過來：轉之前先看右邊。','Bicycles come straight through from behind on your right: check before turning.')]]};
function rtHit(J,S,near){for(const n of near){const o=rtObj(n),D=o.userData.dims;rtAt(J.path[n.p],n.u,n.off,RT_Q);if(gameNpcHit(o,D.len/2,D.wid/2,RT_Q.x,RT_Q.z,RT_Q.h)){const q=RT_HIT[n.o==='M'?'M':n.p==='on'?'on':n.p==='opp'?'opp':n.p==='same'?'same':'x'];g19Crash(q[0],o,Math.abs(sim.u)+n.v,q[1]);return;}}
 for(const w of S.pd){const o=w.i==='b'?GN.bike:G19.ped[w.i];if(!o||!o.visible)continue;const p=o.position;if((p.x-sim.x)**2+(p.z-sim.z)**2>64)continue;if(gameNpcHit(o,w.i==='b'?.85:.3,.3,p.x,p.z,o.rotation.y)){w.stop=1;const q=RT_HIT[w.i==='b'?'bike':'ped'];g19Crash(q[0],o,Math.max(1.5,sim.speed),q[1]);return;}}}
/* ---------- 判定 ---------- */
RTT('搶在對向車前面右轉','Turned across oncoming traffic');RTT('太早轉了！對向直行車優先，等它們過完','Too early! Oncoming traffic goes first: wait until it has passed');RTT('大車停了，後面的機車還沒過完','Truck stopped, but the motorcycle behind it hadn\'t');RTT('大車停了，後面還有機車！看清楚旁邊再轉','The truck stopped, but there\'s a motorcycle behind it! Look past it first');
RTT('只亮直行、左轉箭頭時開過停止線','Crossed the line on ↑ ← arrows only');RTT('右轉方向還是紅燈！只亮直行和左轉箭頭時，停在停止線前等','Your direction is still red! With only ↑ ← lit, wait behind the line');RTT('右箭頭滅了還衝進路口','Entered after the → arrow ended');RTT('箭頭滅了、變黃燈：停得下來就要停','The arrow is gone and it\'s yellow: if you can stop, stop');
RTT('闖紅燈右轉','Ran a red light turning right');RTT('紅燈！停在停止線前','Red! Stop behind the line');RTT('黃燈還開進路口','Entered on yellow');RTT('黃燈：還沒過停止線、停得下來就要停','Yellow: if you haven\'t crossed the line and can stop, stop');
RTT('轉進去時沒讓斑馬線上的人','Didn\'t yield on the crosswalk');RTT('斑馬線有人！停下來讓他先過','Someone on the crosswalk! Stop and let them pass');RTT('停在斑馬線上','Stopped on the crosswalk');RTT('不要停在斑馬線上：行人過不去','Don\'t stop on the crosswalk: people can\'t get by');
RTT('沒有從右轉車道右轉','Didn\'t turn from the right-turn lane');RTT('右轉要從最右邊的右轉車道：看到路面箭頭就提早換','Turn from the right-turn lane: move over as soon as you see the arrows');
function rtJudge(st,J,S,P,c,dt){const N=st.rt,a=c.psi-J.h;
 // 右轉燈：路口前 30 公尺
 if(S.bl30==null&&P.fx>RT_ST-30){S.bl30=N.bl?1:0;if(!S.bl30){N.miss++;if(!rtSay('bl30','右轉燈：路口前 30 公尺就要打','warn',2.8,3)){}}}
 if(S.bl30===0&&N.bl&&P.fx<6)S.bl30=2;
 // 開過停止線
 if(!S.in&&P.fx>RT_IN&&Math.abs(P.fl)<9){S.in=1;S.inPh=S.ph;
  if(S.ph==='SL')rtViol(S,'sl','只亮直行、左轉箭頭時開過停止線','右轉方向還是紅燈！只亮直行和左轉箭頭時，停在停止線前等');
  else if(S.ph==='R'&&!(J.ar===1&&S.t<2&&S.trig&&J.type==='E'))rtViol(S,'red','闖紅燈右轉','紅燈！停在停止線前');
  else if(S.ph==='Y'&&S.canStop)rtViol(S,'yel','黃燈還開進路口','黃燈：還沒過停止線、停得下來就要停');
  else if(S.ph==='R'||S.ph==='Y2'&&S.canStop)rtViol(S,'end','右箭頭滅了還衝進路口','箭頭滅了、變黃燈：停得下來就要停');
  if(J.rt&&P.fl>.1)rtViol(S,'lane','沒有從右轉車道右轉','右轉要從最右邊的右轉車道：看到路面箭頭就提早換');}
 // 伸進對向車道：最近的對向車幾秒會到
 if(!S.clr&&P.xc>-6){const o=P.ob,lo=J.laOn;let x1=-99,k=0;for(let i=0;i<4;i++){const s1=i<2?1:-1,s2=i&1?1:-1,x=o.x+o.fx*o.hl*s1+o.lx*o.hw*s2,z=o.z+o.fz*o.hl*s1+o.lz*o.hw*s2,q=gameRel(J.B,J.h,x,z);if(q[1]<lo+1.28&&q[1]>lo-1.9){k=1;if(q[0]>x1)x1=q[0];}}
  if(k){const f0=S.intr===0;S.intr+=dt;if(f0)S.tp=S.ph;if(f0||S.hard){for(const n of S.n){if(n.p!=='on')continue;const D=rtObj(n).userData.dims;rtAt(J.path.on,n.u,n.off,RT_Q);const q=gameRel(J.B,J.h,RT_Q.x,RT_Q.z),xf=q[0]-D.len/2,g=xf-x1;if(g<-1.5||n.v<1.5)continue;if(q[0]>RT_FS+.2&&!rtMay(S.ph,'on')&&!n.go)continue;
     if(g/n.v<2.5||n.br&&n.a<-3.6){if(n.o==='M')rtViol(S,'moto','大車停了，後面的機車還沒過完','大車停了，後面還有機車！看清楚旁邊再轉');else rtViol(S,'cut','搶在對向車前面右轉','太早轉了！對向直行車優先，等它們過完');break;}}}}
  else S.intr=0;S.hard=0;}
 // 轉進去的斑馬線
 if(!S.xw&&P.fl<-RT_ZX[0]+.15&&P.fx>RT_R-5){S.xw=1;for(const w of S.pd){if(!rtOnX(w))continue;const dir=Math.cos(w.h-J.h)>0?1:-1,d=(P.fx-w.xi)*dir;if(Math.abs(d)<2.2||(d>0&&d/w.v<1.7)){rtViol(S,'xw','轉進去時沒讓斑馬線上的人','斑馬線有人！停下來讓他先過');break;}}}
 if(!S.clr&&P.fl<-RT_ZX[0]-.5&&P.lc>-RT_ZX[1]-1.2&&c.speed<.4){S.blk=(S.blk||0)+dt;if(S.blk>1.8)rtViol(S,'blk','停在斑馬線上','不要停在斑馬線上：行人過不去');}
 // 轉完
 if(N.res[N.k]==null&&c.s>J.X+RT_L+5&&Math.abs(c.d)<BANK){S.clr=1;N.res[N.k]={v:S.v.slice(),bl:S.bl30,sh:(S.short||0)>2.5?1:0,w:Math.round(S.wait+S.lineW),ph:S.ph,tp:S.tp||S.ph};N.bl=0;if(!S.v.length){N.okN++;gameRecEv('ok',J.n);if(S.bl30)coach(rtPraise(J,S),'info',2.2,2);}}}
const RT_PR={A:RTT('等到空檔才轉：對！','You waited for the gap. Right!'),B:RTT('等對向停了才轉完：對！','You finished the turn once they stopped. Right!'),C:RTT('紅燈＋右箭頭轉：對！','You turned on red plus →. Right!'),CG:RTT('綠燈等到空檔就轉：對！','You turned in a gap on green. Right!'),D:RTT('停在線前等右箭頭：對！','You waited behind the line for →. Right!'),E:RTT('箭頭滅了就停：對！','The arrow ended and you stopped. Right!')};
const rtPraise=(J,S)=>RT_PR[J.type==='C'&&S.tp==='G'?'CG':J.type];
/* ---------- 教練的話（每件事一次；出錯才再講） ---------- */
RTT('前面路口右轉：先點「右轉燈」，靠中央線','Turning right ahead: tap the signal, keep near the center line');RTT('綠燈、沒有箭頭燈：開到路口中間等','Green, no arrow light: move to the middle and wait');RTT('車身擺正，等對向的車過完','Keep the car straight and let oncoming traffic pass');RTT('對向空了：先看斑馬線，再轉','Clear: check the crosswalk, then turn');
RTT('變黃燈了：先別動，看對向有沒有停','Yellow: don\'t move yet, see if they stop');RTT('對向都停了：你已經在路口裡，可以轉完','They\'ve stopped: you\'re already in the junction, finish the turn');RTT('有右轉車道：提早換到最右邊','Right-turn lane ahead: move to the far right early');
RTT('有箭頭燈也一樣：綠燈先到中間，有空檔就轉','Same with an arrow light: on green, move to the middle and turn in a gap');RTT('右箭頭亮了：先看斑馬線再轉','→ is lit: check the crosswalk, then turn');RTT('只亮直行和左轉箭頭：停在停止線前等','Only ↑ ← are lit: stop behind the line');RTT('右轉燈：路口前 30 公尺就要打','Signal at least 30 m before the junction');
RTT('斑馬線有人：停在斑馬線前，讓他先過','Someone\'s crossing: stop before the crosswalk, let them go first');RTT('再往前一點：車尾還在斑馬線上','A bit further: your tail is still on the crosswalk');RTT('太前面了：停在路口中心點前面就好','Too far: stop just before the center of the junction');RTT('不急：等多久都可以，後面的車會等','No rush: take your time, the cars behind will wait');RTT('綠燈可以開到路口中間等，不用停在線後面','On green you can wait in the middle, not behind the line');RTT('箭頭滅了：等下一輪','The arrow has ended: wait for the next round');
// 手機、語音用的短句（18 字內；沒登記的長句會自動截，重點會不見）
const RT_LONG=[['前面路口右轉：先點「右轉燈」，靠中央線',RTT('右轉：先打燈、靠中央線','Right turn: signal, keep near the center')],['有箭頭燈也一樣：綠燈先到中間，有空檔就轉',RTT('有箭頭燈也一樣：有空檔就轉','Same with an arrow light: turn in a gap')],['大車停了，後面還有機車！看清楚旁邊再轉',RTT('大車後面有機車！看清楚再轉','Motorcycle behind the truck! Look first')],['綠燈可以開到路口中間等，不用停在線後面',RTT('綠燈可以到路口中間等','On green, wait in the middle')],
 ['剛剛那個空檔夠大，可以轉。不急，等下一個',RTT('剛剛的空檔可以轉，等下一個','That gap was enough. Wait for the next')],['右轉要從最右邊的右轉車道：看到路面箭頭就提早換',RTT('右轉要走最右邊的車道','Turn from the far-right lane')],['右轉方向還是紅燈！只亮直行和左轉箭頭時，停在停止線前等',RTT('右轉還是紅燈！停在線前等','Right is still red! Wait behind the line')]];
try{GSHORT.unshift(...RT_LONG.map(a=>[new RegExp('^'+a[0].slice(0,9)+'.*$'),a[1]]));}catch(e){rtLog(e,'short');}
function rtCoach(st,J,S,P,c,dt){const T=J.type,inn=S.in&&!S.clr,stp=c.speed<.7;S.sayT=(S.sayT||0)-dt;
 if(P.fx>-86&&P.fx<-20&&rtSay('sig','前面路口右轉：先點「右轉燈」，靠中央線','warn',3.4))return;
 if(J.rt&&c.s>J.X-116&&P.fx<-30&&rtSay('lane','有右轉車道：提早換到最右邊','warn',3))return;
 if(S.ph==='G'&&T==='A'&&P.fx>-26&&P.fx<0&&rtSay('mid','綠燈、沒有箭頭燈：開到路口中間等','info',3))return;
 // 等的位置（RT_WP）：太後面＝車尾還在斑馬線上；太前面＝過了中心點
 if(inn&&stp&&S.ph==='G'&&S.wait>.8&&Math.abs(wrapA(c.psi-J.h))<.35){const back=P.fx-car.userData.dims.len<RT_ZN[1]+.2;if(back){S.short=(S.short||0)+dt;if(rtSay('fwd','再往前一點：車尾還在斑馬線上','warn',3,4))return;}else if(P.fx>RT_R+1&&rtSay('far','太前面了：停在路口中心點前面就好','info',3))return;}
 if(T==='A'&&inn&&stp&&S.gapT<0&&S.wait>.8&&P.fx>RT_WP-2.4&&rtSay('hold','車身擺正，等對向的車過完','info',2.6))return;
 if(inn&&!S.xw&&P.fl<J.laP-1.2&&P.fl>-RT_ZX[0]&&!st.rt.said.ped){for(const w of S.pd)if(rtOnX(w)){rtSay('ped','斑馬線有人：停在斑馬線前，讓他先過','warn',3.2,4);return;}}   // 已經開始轉、斑馬線上有人（第一次才講）
 if(T==='A'&&inn&&S.gapT>.3&&S.gapT<4&&rtSay('gap','對向空了：先看斑馬線，再轉','info',2.8,4))return;
 if(T==='B'&&inn&&S.ph==='Y'&&S.t>.25&&rtSay('yel','變黃燈了：先別動，看對向有沒有停','warn',3.4,4))return;
 if(T==='B'&&inn&&S.ph==='R'&&!S.n.some(n=>n.p==='on'&&n.v>.8&&n.u<J.path.on.u.conf+4&&n.u>J.path.on.u.stop-30)&&rtSay('red','對向都停了：你已經在路口裡，可以轉完','info',3.2,4))return;
 if(T==='C'&&S.ph==='G'&&P.fx>-32&&rtSay('arw','有箭頭燈也一樣：綠燈先到中間，有空檔就轉','info',3.4))return;
 if(T==='C'&&S.ph==='RA'&&S.t>.4&&rtSay('ra','右箭頭亮了：先看斑馬線再轉','info',3.2,4))return;
 if(T==='D'&&S.ph==='SL'&&P.fx>-52&&rtSay('sl','只亮直行和左轉箭頭：停在停止線前等','warn',3.2,4))return;
 if(T==='E'&&S.ph==='R'&&!S.in&&stp&&rtSay('end','箭頭滅了：等下一輪','info',2.4))return;
 if(S.ph==='G'&&S.lineW>5&&!S.in&&rtSay('line','綠燈可以開到路口中間等，不用停在線後面','info',3))return;
 if(S.wait+S.lineW>24&&rtSay('slow','不急：等多久都可以，後面的車會等','info',3))return;}
/* ---------- 開錯方向：重新規劃，放回路口前 ---------- */
RTT('這個路口要右轉：回到路口前再開一次','Turn right at this junction: back before it to try again');RTT('沒有右轉','Didn\'t turn right');
function rtWrong(st,J,S,bid){const N=st.rt,v=S.v.slice();N.wrong=(N.wrong||0)+1;gameRecEv('warn','沒有右轉');
 fkReroute({t:'ルートを外れました',s:'新しいルートを探索します',note:i18nT('這個路口要右轉：回到路口前再開一次'),sec:2.0,back:{s:J.X-92,d:LANE,u:26/KMH},onPlace:()=>{rtEnter(st,J.k);N.S.v=v;rtPose(st,0);},done:()=>{}});}
{const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];rtHide();const r=_sr.apply(this,arguments);try{if(rtIs(lv)&&state==='run'){trafficHide();g19Pool();gameNpcPool();lv._st.rt=rtInit();RT.clip.length=RT.cev.length=RT.cq.length=0;for(const J of rtGeo())if(J.sig){J.sig.ph='';rtLamps(J,rtPh0(J.type));}rtEnter(lv._st,0);rtPose(lv._st,0);rtHud(lv._st);}else rtUiHide();}catch(e){rtLog(e,'start');}return r;};}
{const _om=openMenu;openMenu=function(){rtHide();rtUiHide();return _om.apply(this,arguments);};}
{const _bw=buildWorld;buildWorld=function(){rtHide();RT.jm.length=0;for(const p of RT.px)p.dispose();RT.px.length=0;RT.wm=null;return _bw.apply(this,arguments);};}
// 路口裡慢慢轉的時候，不要跳「車尾往右滑」（跟規則關的路口一樣）
{const _lc=liveCoach;liveCoach=function(){if(L&&rtIs(L)&&sim.speed<8&&Math.abs(sim.beta)<.35)for(const X of RT_X)if(sim.s>X-8&&sim.s<X+RT_L+10)return;return _lc.apply(this,arguments);};}
// 開始往右轉時，追車鏡頭多往右帶一點（直拿手機的畫面窄，不然看不到要轉進去的斑馬線）
const RT_CV=new THREE.Vector3();
{const _uc=updateCamera;updateCamera=function(dt,attract){const r=_uc.apply(this,arguments);try{const N=L&&rtIs(L)&&state==='run'&&!attract&&!GR.on&&!VIEW.cockpit&&L._st&&L._st.rt,S=N&&N.S;
  const on=S&&S.in&&!S.clr&&!L._st.pend&&(sim.steer<-.22||wrapA(sim.psi-rtGeo()[N.k].h)<-.1)&&wrapA(sim.psi-rtGeo()[N.k].h)>-1.35;RT.ck=(RT.ck||0)+((on?1:0)-(RT.ck||0))*clamp((dt||.016)*(on?2.6:1.8),0,1);
  if(RT.ck>.004&&S&&!(window.__dojo&&window.__dojo.camHook)){const a=-.42*RT.ck,c=sim;RT_CV.set(camera.position.x-c.x,0,camera.position.z-c.z).applyAxisAngle(THREE.Object3D.DefaultUp,a);camera.position.x=c.x+RT_CV.x;camera.position.z=c.z+RT_CV.z;
   RT_CV.set(cam.look.x-c.x,0,cam.look.z-c.z).applyAxisAngle(THREE.Object3D.DefaultUp,a);RT_CV.x+=c.x;RT_CV.z+=c.z;RT_CV.y=cam.look.y;camera.lookAt(RT_CV);}}catch(e){rtLog(e,'cam');}return r;};}
