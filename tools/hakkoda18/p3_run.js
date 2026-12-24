/* ---------- 遠山：八甲田群山（tools/hakkoda18/mtn.py 自己算的高度場畫成的一張圖），天空層一片弧面，1 個 draw call ---------- */
const HD_MTN_SRC='__HD_MTN__';
function hdMtn(){if(HD18.mt)return HD18.mt;const n=32,az=48*Math.PI/180,R=520,e0=-3*Math.PI/180,e1=16*Math.PI/180,P=[],U=[],I=[];
 for(let i=0;i<=n;i++){const a=lerp(az,-az,i/n);for(const[e,v]of[[e0,0],[e1,1]]){P.push(Math.sin(a)*R,Math.tan(e)*R,Math.cos(a)*R);U.push(i/n,v);}if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const tx=new THREE.Texture();tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;const im=new Image();im.onload=()=>{tx.image=im;tx.needsUpdate=true;HD18.mtOk=true;};im.src=HD_MTN_SRC;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{map:{value:tx},hor:{value:scene.fog.color},k:{value:1}},vertexShader:'varying vec2 vU;varying float vE;void main(){vU=uv;vE=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;uniform vec3 hor;uniform float k;varying vec2 vU;varying float vE;void main(){vec4 t=texture2D(map,vU);if(t.a<.01)discard;vec3 c=mix(t.rgb,hor,(1.-k)*.5+.30*smoothstep(.34,.12,vE));gl_FragColor=linearToOutputTexel(vec4(c,t.a));}'}));
 m.renderOrder=-1.93;m.frustumCulled=false;m.visible=false;m.material.userData.shared=true;sky.add(m);return HD18.mt=m;}
// 山的方位：迴廊之前看到的是前方遠遠一排（低一點）；進了雪牆看不到的時候換成傘松峠看過去的位置（左前方）
function hdMtnFrame(){const m=HD18.mt;if(!m)return;const on=hdIs(L)&&world&&state!=='menu'&&HD18.mtOk;m.visible=!!on;if(HD18.ringOff!==!!on){HD18.ringOff=!!on;(FJ.rings||[]).forEach((r,i)=>{if(i<2)r.visible=!on&&!(r.renderOrder===-2.1&&typeof NIS!=='undefined'&&NIS.ringOff);});}if(!on)return;   // 遠山三圈只留最遠一圈（前面兩圈被這張圖擋住）；離開就還原
 const near=sim.s>HD_P.TOP;if(m.userData.near!==near){m.userData.near=near;m.rotation.y=near?1.16:.03;m.scale.y=near?1:.98;m.material.uniforms.k.value=near?1:.90;}}
// 4 月上午的晴天：天空深一點、雲少一點（每幀疊上去，畫完由 visWeatherRestore 還原，不累積）
const _hdSk=new THREE.Color();
{const _w=visWeatherFrame;visWeatherFrame=function(P){_w(P);if(!hdIs(L)||!world||state==='menu'||P.key!=='day')return;try{visDome.material.uniforms.top.value.lerp(_hdSk.setHex(0x2563b4),.72);scene.fog.color.lerp(_hdSk.setHex(0xbcd3ec),.62);scene.background.copy(scene.fog.color);sun.intensity*=1.12;hemi.intensity*=.94;}catch(e){hdLog(e,'sky');}};}
{const _h=hqSkyFrame;hqSkyFrame=function(){const r=_h.apply(this,arguments);if(hdIs(L)&&TOD.key==='day'&&HQ.dome)try{const u=HQ.dome.uniforms;u.mid.value.lerp(_hdSk.setHex(0x5a93d8),.72);u.top.value.lerp(_hdSk.setHex(0x1b55ae),.55);u.cov.value*=.72;}catch(e){hdLog(e,'hq sky');}return r;};}
/* ---------- 樹：山下闊葉（還沒長葉）、往上青森トドマツ；傘松峠一帶是雪原，樹少 ---------- */
{const _t=nkTrees;nkTrees=function(lv){if(!hdIs(lv))return _t(lv);const R=rng(18181),P=nkProf(lv),mp=[],G=new Map(),key=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
 for(let k=0;k<pts.length;k+=2){const q=pts[k],kk=key(q.x,q.z);let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(q);}
 const far=(x,z)=>{const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const A=G.get(a+','+b);if(A)for(const q of A)if((q.x-x)**2+(q.z-z)**2<72)return false;}return true;};
 for(let s=6;s<totalLen-4;s+=3.2+R()*3.2)for(const sd of[1,-1]){const r=clamp(Math.round(s),0,pts.length-1),F=P[sd>0?0:1][r],dm=Math.min(F.D[11]-1,58);if(dm<12)continue;
  const hi=CM.ss(500,1300,s),open=s>HD_P.G+40?(sd>0?.12:.34):s>HD_P.F?.55:1,cl=.45+.9*vnoise(s*.02,sd*3.1,861);if(sd>0&&s>HD_LOT[0]-20)continue;
  for(let n=0;n<2;n++){if(R()>open*cl)continue;const u=R(),d=sd*(9.2+u*u*(dm-9.2)),pp=posAt(s,d);if(!far(pp.x,pp.z))continue;if(Math.abs(d)<30&&(s>900&&s<1012&&sd>0)||sd>0&&s>288&&s<318&&d<25)continue;if(sd<0&&hdStrE(s)>.05&&Math.abs(d-hdStrD(s))<3)continue;if(s>1060&&s<1270&&(Math.hypot(pp.x-HD_POND.x,pp.z-HD_POND.z)<HD_POND.R+5||sd>0&&s>1080&&s<1215&&d<22))continue;
   const w=hdW(s,sd);mp.push({x:pp.x,y:v19TerrAt(lv,s,d)-.15-Math.min(1.4,w*.18),z:pp.z,s,sc:(.72+R()*.55)*(1-.22*hi),sp:R()<lerp(.22,.86,hi)?'hdfir':'hdbare'});}}
 NK.trees=mp.length;return mp;};}
/* ---------- 路邊的東西：酸ヶ湯ゲート、溫泉旅館、傘松峠的牌子、雪標桿、牆腳掉下來的小雪塊 ---------- */
const HD_JP='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Noto Sans TC",sans-serif';
let HD_TXA=null;
function hdSignTex(){if(HD_TXA)return HD_TXA;return HD_TXA=canvasTex(1024,512,g=>{g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f4f5f2';g.fillRect(0,0,512,512);g.fillStyle='#c42a22';g.fillRect(0,0,512,132);g.fillStyle='#fff';g.font='900 78px '+HD_JP;g.fillText('夜間通行止',256,70);
  g.fillStyle='#16181b';g.font='900 80px '+HD_JP;g.fillText('18:00',136,208);g.fillText('9:00',398,208);g.font='900 44px '+HD_JP;g.fillText('～',272,208);g.font='700 36px '+HD_JP;g.fillText('翌日',398,268);g.font='700 44px '+HD_JP;g.fillText('4月1日～4月21日',256,336);
  g.fillStyle='#2c4a78';g.fillRect(24,384,464,104);g.fillStyle='#fff';g.font='900 56px '+HD_JP;g.fillText('酸ヶ湯ゲート',256,438);
  g.fillStyle='#1f4f8a';g.fillRect(512,0,512,256);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(524,12,488,232);g.fillStyle='#fff';g.font='900 104px '+HD_JP;g.fillText('傘松峠',768,92);g.font='700 58px '+HD_JP;g.fillText('標高 1,040 m',768,192);
  g.fillStyle='#1f4f8a';g.fillRect(512,256,512,256);g.strokeStyle='#fff';g.strokeRect(524,268,488,232);g.fillStyle='#fff';g.fillRect(552,304,150,150);g.fillStyle='#1f4f8a';g.font='900 130px Arial,sans-serif';g.fillText('P',627,384);g.fillStyle='#fff';g.font='900 74px '+HD_JP;g.fillText('睡蓮沼',866,344);g.font='700 50px '+HD_JP;g.fillText('300m 左',866,430);});}
function hdBuild(lv){const b=new CM.Buf(),R0=CM.lin,R=rng(18211),GAL=R0(0x9aa1a8),YL=R0(0xe9b21a),BK=R0(0x23262a),RED=R0(0xc8322f),WH=R0(0xf2f4f6),SN=R0(0xeef2f8);
 const at=(s,d)=>{const p=posAt(s,d);return[p.x,p.y,p.z,p.h];},BX=(w,h,l,s,d,y,ry,col)=>{const[x,Y,z,H]=at(s,d);b.geo(CM.T(new THREE.BoxGeometry(w,h,l),x,Y+y,z,0,H+(ry||0),0),col);};
 const P=[],U=[],I=[],board=(s,d,y,w,h,u0,v0,u1,v1,ry)=>{const[x,Y,z,H]=at(s,d),a=H+Math.PI+(ry||0),cs=Math.cos(a),sn=Math.sin(a),o=P.length/3;for(const[lx,ly,u,v]of[[-w/2,-h/2,u0,v0],[w/2,-h/2,u1,v0],[w/2,h/2,u1,v1],[-w/2,h/2,u0,v1]]){P.push(x+lx*cs+sn*.045,Y+y+ly,z-lx*sn+cs*.045);U.push(u,v);}I.push(o,o+1,o+2,o,o+2,o+3);b.geo(CM.T(new THREE.BoxGeometry(w+.06,h+.06,.05),x,Y+y,z,0,a,0),GAL);};
 // 酸ヶ湯ゲート：兩側的柱子、打開靠牆的橫桿（黃黑）、上面的夜間通行止牌
 const g0=HD_P.GATE;for(const sd of[1,-1]){const f=hdF(g0,sd);BX(.24,3.3,.24,g0,sd*(f+.02),1.65,0,YL);BX(.3,.5,.3,g0,sd*(f+.02),.25,0,BK);BX(.34,.5,.5,g0,sd*(f+.02),1.15,0,GAL);for(let k=0;k<7;k++)BX(.1,.16,.5,g0+.4+k*.5,sd*(f-.03),1.15,0,k%2?BK:YL);BX(.2,.2,.2,g0,sd*(f+.02),3.4,0,RED);}
 {const f=hdF(g0,1);for(const dd of[-1,1])BX(.12,4.2,.12,g0+.14,f+1.55+dd,2.1,0,GAL);board(g0,f+1.55,3.05,2.7,2.7,0,0,.5,1,-.12);BX(2.8,.2,.3,g0,f+1.55,4.5,-.12,SN);}
 // 傘松峠
 {const s=HD_P.PASS+4,f=hdF(s,1);for(const dd of[-.75,.75])BX(.1,2.6,.1,s+.12,f+1.35+dd,1.5+1.3,0,GAL);board(s,f+1.35,3.1,2.2,1.1,.5,.5,1,1,-.12);}
 {const s=HD_LOT[0]-262,f=hdF(s,1);BX(.1,2.6,.1,s+.12,f+.9,2.0,0,GAL);board(s,f+.9,2.75,2.0,1.0,.5,0,1,.5,-.1);}
 const m=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true}));m.userData.hdProp=1;world.add(m);
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const q=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:hdSignTex()}));q.userData.hdProp=2;world.add(q);}
 // 雪標桿：傘松峠之後的雪原，站在牆後的雪上（每 200 m 一組）
 {const by=new Map();for(let s=HD_P.G+60;s<totalLen-4;s+=34)for(const sd of[1,-1]){if(sd>0&&s>HD_LOT[0]-10&&s<HD_LOT[1]+10)continue;const k=Math.floor(s/200);let a=by.get(k);if(!a)by.set(k,a=[]);a.push([s,sd]);}const g0=new THREE.CylinderGeometry(.045,.045,.55,5,1,true),M=new THREE.Matrix4(),C=new THREE.Color(),V=new THREE.Vector3();
  for(const a of by.values()){const g=new THREE.BufferGeometry();for(const n in g0.attributes)g.setAttribute(n,g0.attributes[n]);g.setIndex(g0.index);const im=new THREE.InstancedMesh(g,MAT.white,a.length*5),bx=new THREE.Box3();let k=0;for(const[s,sd]of a){const w=hdW(s,sd),p=posAt(s,sd*(hdF(s,sd)+HD_BAT*w+.75));for(let j=0;j<5;j++){M.makeTranslation(p.x,p.y+w+.1+j*.55,p.z);im.setMatrixAt(k,M);im.setColorAt(k++,C.set(j%2?0xffffff:0xd8282f));bx.expandByPoint(V.setFromMatrixPosition(M));}}
   g.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());g.boundingSphere.radius+=1;im.userData.hdProp=3;im.userData.g8=true;world.add(im);}}
 // 牆腳的小雪塊（高 12 cm 以下、離白線外，壓過去沒感覺）
 {const g=new THREE.OctahedronGeometry(1,0),by=new Map();for(let s=1180;s<2330;s+=1){for(const sd of[1,-1]){const w=hdW(s,sd),n=vnoise(s*.08,sd*5,871)>.55?3:1;for(let i=0;i<n;i++){if(R()>.42*Math.min(1,w/5))continue;const f=hdF(s,sd),r=.035+R()*R()*.10,ck=Math.floor(s/60);let a=by.get(ck);if(!a)by.set(ck,a=[]);a.push([s+R(),sd*(f-.02-R()*R()*.42),r,R()*6,R()*6]);}}}
  const mt=new THREE.MeshLambertMaterial({color:0xdfe7f1}),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3();
  for(const a of by.values()){const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);const im=new THREE.InstancedMesh(q,mt,a.length),bx=new THREE.Box3();a.forEach(([s,d,r,e1,e2],i)=>{const p=posAt(s,d);E.set(e1,e2,0);Q.setFromEuler(E);S.set(r*1.3,r*.8,r);V.set(p.x,p.y+.06+r*.35,p.z);M.compose(V,Q,S);im.setMatrixAt(i,M);bx.expandByPoint(V);});q.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());q.boundingSphere.radius+=.5;im.userData.hdProp=4;im.userData.g8=true;world.add(im);HD18.lump.push(im);}}}
{const _b=nkBuild;nkBuild=function(lv){const r=_b(lv);if(hdIs(lv)){try{hdWallBuild();}catch(e){hdLog(e,'wall');}try{hdOvBuild();}catch(e){hdLog(e,'overlay');}try{hdBuild(lv);}catch(e){hdLog(e,'props');}hdFullBuild(lv);}return r;};}
/* ---------- NPC：對向觀光巴士、停在凹處的車、拍照的人、停車場裡的車 ---------- */
const HD_NPC=['hdb','hdp1','hdp2','hdp3','phd1','phd2','phd3','phd4','phd5'];
const HD_FACE={phd1:-Math.PI/2,phd2:Math.PI/2,phd3:Math.PI*.8,phd4:.75,phd5:.5};
{const _p=visNpcPose;visNpcPose=function(n){if(hdIs(L)&&HD_FACE[n.id]!=null){const p=posAt(clamp(n.s,0,totalLen),n.d);return{x:p.x,y:p.y,z:p.z,h:p.h+HD_FACE[n.id]};}return _p(n);};}
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!hdIs(lv))return o;const i=o.findIndex(n=>n.id==='nkb1');if(i>=0)o.splice(i,1);
 o.push({id:'hdb',kind:'bus',s:1e5,d:-LANE,dir:-1,v:0,ph:'wait',hide:1},{id:'hdp1',kind:'car',s:HD_PK[0]+15,d:-5.15,dir:-1,v:0,park:1,hide:1},{id:'hdp2',kind:'car',s:3021,d:6.5,dir:1,v:0,park:1,hide:1},{id:'hdp3',kind:'car',s:3031,d:6.4,dir:1,v:0,park:1,hide:1},
  {id:'phd1',kind:'ped',s:HD_P.PPL,d:3.2,v:0,ph:'pose',hide:1},{id:'phd2',kind:'ped',s:HD_P.PPL-.4,d:-4.3,v:0,ph:'pose',hide:1},{id:'phd3',kind:'ped',s:HD_P.PPL+7,d:-3.75,v:0,ph:'pose',hide:1},{id:'phd4',kind:'ped',s:3014.6,d:8.55,v:0,ph:'pose',hide:1},{id:'phd5',kind:'ped',s:3015.8,d:8.7,v:0,ph:'pose',hide:1});return o;};}
{const _t=v23GTake;v23GTake=function(out,o,key){const n=out.length;_t(out,o,key);if(out.length>n&&/^v3phd/.test(key||''))out[n].type='down';};}
{const _s=spawnOncoming;spawnOncoming=function(t,c){const r=_s(t,c);if(!r||!hdIs(L))return r;const st=L._st,b=st&&st.npc&&nkNpcMap(st).hdb,P=HD_P;
  const bad=(b&&b.ph==='go')||(b&&b.ph==='wait'&&c.s>P.BUS-420&&c.s<P.BUS+20)||(c.s>P.PPL-330&&c.s<P.PPL+15)||t.s>HD_LOT[0]-30;if(bad){t.active=false;if(t.obj)t.obj.visible=false;return false;}return r;};}
{const _a=aiSpeedCap;aiSpeedCap=function(s,dir,vmax){const cap=_a(s,dir,vmax);return hdIs(L)&&s>HD_P.E&&s<HD_P.G?Math.min(cap,25/KMH):cap;};}
function hdBus(st,c,dt,npc,front,rear){const b=npc.hdb,X=HD_P.BUS;if(!b)return;
 if(b.ph==='wait'&&front>X-135){if(front>X-20){b.ph='gone';return;}b.ph='go';b.hide=0;b.s=X+120;b.d=-1.62;b.v=20/KMH;st.busSeen=1;}
 if(b.ph!=='go')return;const gap=b.s-5.45-front,meet=gap<16&&b.s+5.45>rear;let vt=22/KMH;
 if(b.s>X+16&&front<X-20){const tP=(X-20-front)/Math.max(c.speed,4);vt=clamp((b.s-X-8)/Math.max(tP,1),3,7);}         // 和玩家對時間：在最高的那一段會車
 if(meet)vt=11/KMH;if(gap>-1.5&&gap<9&&c.d-.95<b.d+1.3)vt=0;                                                          // 玩家擋在中間就停，不會穿過去
 b.v+=clamp(vt-b.v,-2.6*dt,1*dt);if(b.v<0)b.v=0;b.s-=b.v*dt;
 if(!st.busSaid&&gap<72){st.busSaid=1;coach(hd18T('對向來了觀光巴士：靠左、放到 20 以下','A tour bus is coming: keep left, below 20'),'warn',3.2,4);}
 if(gap<1&&b.s+5.45>rear){st.busMax=Math.max(st.busMax||0,c.speed*KMH);st.busGap=Math.min(st.busGap??9,c.d-.85-(b.d+1.25));}
 if(!st.busOk&&b.s+6<rear){st.busOk=1;if((st.busMax||0)<=21)coach(hd18T('剛剛好，過了','Nicely done'),'info',1.8,3);}
 if(b.s<c.s-70||b.s<60){b.ph='gone';b.hide=1;b.v=0;}}
// 拍照的人：靠左邊牆站著擺姿勢，對面的人拿手機往前走兩步取景；玩家停下來或慢慢過都可以
function hdPeople(st,c,dt,npc,front,rear){const a=npc.phd1,p=npc.phd2;if(!a||!p)return;const s=HD_P.PPL;
 if(p.ph==='pose'&&front>s-58&&front<s){p.ph='step';}
 if(p.ph==='step'){const to=front>s-24&&c.d<.4?-3.4:-2.75;p.v=(to>p.d?.55:-.55);p.d+=clamp(to-p.d,-.55*dt,.55*dt);if(Math.abs(to-p.d)<.02)p.v=0;if(rear>s+5){p.ph='back';}}
 if(p.ph==='back'){p.v=-.6;p.d=Math.max(-4.3,p.d-.6*dt);if(p.d<=-4.3){p.v=0;p.ph='done';}}
 if(!st.pplSaid&&front>s-75){st.pplSaid=1;coach(hd18T('前面有人下車拍照，慢慢過','People out taking photos ahead: go slowly'),'warn',3,4);}
 if(front>s-10&&rear<s+3)st.pplMax=Math.max(st.pplMax||0,c.speed*KMH);}
/* ---------- 每幀：事件、評分數字 ---------- */
function hdTick(lv,st,c,dt){const E=lv.nk,P=HD_P,npc=nkNpcMap(st),[lf,lr]=carCorners(),front=c.s+lf,rear=c.s-lr,kmh=c.speed*KMH;
 hdBus(st,c,dt,npc,front,rear);hdPeople(st,c,dt,npc,front,rear);
 const sf=surfAt(c.s,c.d);if(sf==='ice'&&c.speed>1)st.iceMax=Math.max(st.iceMax||0,kmh);
 if(!st.iceSaid&&hdIceZ(clamp(Math.round(front+32),0,HD18.N-1))){st.iceSaid=1;coach(hd18T('陰影裡泛白的是冰：現在就放慢','That pale patch in the shade is ice: slow down now'),'warn',3,4);}
 if(!st.inSaid&&front>P.IN+36){st.inSaid=1;coach(hd18T('抬頭看：只剩一條天空','Look up: just a strip of sky'),'info',3.2,2);}
 if(!st.passSaid&&front>P.PASS+22){st.passSaid=1;coach(hd18T('左前方就是八甲田的山','There they are: the Hakkoda peaks, ahead on the left'),'info',3.4,2);}
 // 停在路上（迴廊、峠的頂上）超過 4 秒，前面又沒有巴士或人要等
 const b=npc.hdb,wait=(b&&b.ph==='go'&&b.s>c.s-8)||(front>P.PPL-26&&rear<P.PPL+2);
 if(c.s>P.E&&c.s<E.LOT[0]-12&&c.speed<.3&&!wait){st.stopT=(st.stopT||0)+dt;if(st.stopT>4&&!st.stopCnt){st.stopCnt=1;st.badStop=(st.badStop||0)+1;coach(hd18T('這裡不要停：後面的車看不到你，前面有停車場','Don\'t stop here: cars behind can\'t see you. There\'s a car park ahead'),'warn',3,5);}}else if(c.speed>1){st.stopT=0;st.stopCnt=0;}
 const S=lv.slot;if(!st.slotSaid&&front>S.s-95){st.slotSaid=1;coach(hd18T('左邊進停車場，停進黃色框','Turn into the car park on the left and stop in the yellow box'),'info',3.4,4);}
 const inS=Math.abs(c.s-S.s)<1.6&&Math.abs(c.d-S.d)<.8&&Math.abs(wrapA(c.psi-c.roadH))<.35;
 if(st.parked)return hdPhotoTick(st,dt);
 if(inS&&kmh<.5){st.inT=(st.inT||0)+dt;if(st.inT>.9){st.parked=1;st.phT=0;return hdPhotoTick(st,dt);}}else st.inT=0;
 if(c.s>S.s+17){st.parkMiss=1;st.nkDone=1;return true;}
 return false;}
{const _nt=nkTick;nkTick=function(lv,st,c,dt){if(hdIs(lv)){try{return hdTick(lv,st,c,dt);}catch(e){hdLog(e,'tick');return false;}}return _nt(lv,st,c,dt);};}
/* ---------- 停好之後：按一下拍一張（引擎當下畫面），貼成一張拍立得，結果頁也看得到 ---------- */
let hdBtn=null,hdCard=null;
function hdUi(){if(hdBtn)return;const host=document.getElementById('app')||document.body;hdBtn=gameEl('button','hd18-shot','<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M9 4 7.4 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.400L15 4H9Zm3 4.500a4.700 4.700 0 1 1 0 9.400 4.700 4.700 0 0 1 0-9.400Zm0 2a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400Z"/></svg><span>'+hd18T('拍一張','Take a photo')+'</span>',host);hdBtn.type='button';hdBtn.hidden=true;
 hdBtn.addEventListener('click',()=>{const st=L&&L._st;if(hdIs(L)&&st&&st.parked&&!st.phTk)hdShoot(st);});
 hdCard=gameEl('div','hd18-card','<div class="hd18-fl"></div><figure><img alt=""><figcaption><b>'+hd18T('睡蓮沼・八甲田','Suirennuma, Hakkoda')+'</b><small>'+hd18T('4 月，八甲田的雪','April snow on Hakkoda')+'</small></figcaption></figure>',host);hdCard.hidden=true;
 gameCss('.hd18-shot{position:absolute;left:50%;bottom:24%;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:10px;padding:14px 26px;border:0;border-radius:999px;background:#ffd21f;color:#14181d;font-size:20px;font-weight:800;white-space:nowrap;box-shadow:0 8px 26px rgba(0,0,0,.35)}.hd18-shot[hidden],.hd18-card[hidden]{display:none}'+
  '.hd18-card{position:absolute;inset:0;z-index:41;pointer-events:none;display:flex;align-items:center;justify-content:center}.hd18-fl{position:absolute;inset:0;background:#fff;animation:hd18f .5s ease-out forwards}@keyframes hd18f{to{opacity:0}}'+
  '.hd18-card figure,.hd18-res{margin:0;background:#fbfaf6;padding:10px 10px 12px;border-radius:4px;box-shadow:0 18px 50px rgba(0,0,0,.45);color:#1b1f24}.hd18-card figure{width:min(74vw,46vh);transform:rotate(-2.5deg);animation:hd18p .45s cubic-bezier(.2,1.3,.4,1) both}@keyframes hd18p{from{transform:rotate(-9deg) scale(.6);opacity:0}}'+
  '.hd18-card img,.hd18-res img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#9fc0e0}.hd18-card figcaption,.hd18-res figcaption{display:flex;flex-direction:column;gap:2px;padding:9px 4px 0}.hd18-card b,.hd18-res b{font-size:17px}.hd18-card small,.hd18-res small{font-size:13px;color:#5b6470}.hd18-res{max-width:340px;width:100%;box-sizing:border-box;margin:14px auto 4px;transform:rotate(-1deg)}#result.u13-fold .sheet>#hd18Res{display:block!important}.hd18-res .hd18-save{width:100%;margin-top:10px;background:#1f2a34;color:#fff;border-color:#1f2a34}.hd18-res .hd18-note{margin:6px 2px 0;color:#5b6470;min-height:0}.hd18-res .hd18-note:empty{display:none}');}
const _hdV=new THREE.Vector3(),_hdT=new THREE.Vector3();
function hdPhoto(){const c=sim,W=720,H=540,cv=renderer.domElement,k0=camera.aspect,f0=camera.fov,p0=camera.position.clone(),q0=camera.quaternion.clone(),k1=sky.position.clone();let url=null;
 const ck=VIEW.cockpit;if(ck)visSetView(false);updateCarVisual(0,performance.now());car.updateMatrixWorld(true);_hdV.set(-3.2,1.9,-7.6);car.localToWorld(_hdV);_hdT.set(1.9,2.0,5);car.localToWorld(_hdT);
 try{camera.position.copy(_hdV);camera.fov=camera.aspect<1?58:40;camera.lookAt(_hdT);camera.updateProjectionMatrix();sky.position.copy(camera.position);renderer.render(scene,camera);
  const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d'),cw=cv.width,ch=cv.height,r=W/H;let sw=cw,sh=cw/r,sy=(ch-sh)*.5;if(sh>ch){sh=ch;sw=ch*r;sy=0;}g.drawImage(cv,(cw-sw)/2,Math.max(0,sy),sw,sh,0,0,W,H);url=o.toDataURL('image/jpeg',.86);}
 finally{camera.position.copy(p0);camera.quaternion.copy(q0);camera.fov=f0;camera.aspect=k0;camera.updateProjectionMatrix();sky.position.copy(k1);if(ck)visSetView(true);}
 return url;}
function hdShoot(st){st.phTk=1;st.phAt=st.phT||0;if(guide.quiet||guide.demo)return;hdUi();hdBtn.hidden=true;try{HD18.photo=hdPhoto();}catch(e){hdLog(e,'photo');}
 hdCard.querySelector('img').src=HD18.photo||'';hdCard.hidden=false;for(const el of hdCard.querySelectorAll('.hd18-fl,figure')){el.style.animation='none';void el.offsetWidth;el.style.animation='';}try{gameSfx('tap');}catch(e){}}
function hdPhotoTick(st,dt){if(guide.quiet)return true;st.phT=(st.phT||0)+dt;if(guide.demo){st.nkDone=1;return true;}hdUi();
 if(!st.phTk){if(hdBtn.hidden){hdBtn.hidden=false;coach(hd18T('停好了，拍一張吧','Parked. Take a photo!'),'info',3,4);}if(st.phT>14)hdShoot(st);return false;}
 if(st.phT-st.phAt>3){hdCard.hidden=true;st.nkDone=1;return true;}return false;}
function hdUiOff(){if(hdBtn){hdBtn.hidden=true;hdCard.hidden=true;}}
{const _s=startRun;startRun=function(){hdUiOff();hdDentReset();HD18.photo=null;return _s.apply(this,arguments);};}
{const _m=openMenu;openMenu=function(){hdUiOff();return _m.apply(this,arguments);};}
{const _b=openBrief;openBrief=function(){hdUiOff();return _b.apply(this,arguments);};}
{const _f=finish;finish=function(){hdUiOff();const r=_f.apply(this,arguments);try{let el=$('hd18Res');if(el)el.remove();if(hdIs(LEVELS[levelIdx])&&HD18.photo&&!guide.demo&&state==='result'){el=gameEl('figure','hd18-res','<img alt=""><figcaption><b>'+hd18T('睡蓮沼・八甲田','Suirennuma, Hakkoda')+'</b><small>'+hd18T('4 月，八甲田的雪','April snow on Hakkoda')+'</small></figcaption>');el.id='hd18Res';el.querySelector('img').src=HD18.photo;const b=gameEl('button','btn hd18-save',hd18T('儲存或分享','Save or share'),el),n=gameEl('p','fine hd18-note','',el);b.type='button';b.id='hd18Save';n.setAttribute('aria-live','polite');b.addEventListener('click',()=>{if(b.disabled)return;b.disabled=true;hdPhotoShare(n).finally(()=>{b.disabled=false;});});{const k=$('result').querySelector('.u13-key');(k||$('rsStats')).after(el);}}}catch(e){hdLog(e,'result');}return r;};}
/* ---------- 教練（示範） ---------- */
function hdCoach(r,lv){const c=sim,st=lv._st||{},E=lv.nk,npc=nkNpcMap(st),[lf]=carCorners(),front=c.s+lf;if(c.s>E.SLOT.s-55)return r;
 let ln=1.6;const b=npc.hdb,near=b&&b.ph==='go'&&b.s-front<45&&b.s>c.s-9;if(near)ln=2.05;else if(front>HD_P.PPL-22&&c.s<HD_P.PPL+6)ln=1.0;else if(c.s>HD_P.E&&c.s<HD_P.G)ln=1.75;
 const look=Math.min(3.5+Math.max(c.u,0)*.4,10),a=posAt(Math.min(c.s+look,totalLen-1),ln),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi),kp=nkCurvAvg(c.s+1,2+Math.max(c.u,0)*.6),kl=kp/Math.max(.3,1-ln*kp),ff=Math.atan(VEH.L*kl)/.6;
 r.steer=clamp(ff+ang*1.5+(c.speed>4?c.beta*2:0),-1,1);
 const cap=near?14/KMH:1e9;if(c.speed>cap+.3){r.thr=0;r.brk=Math.max(r.brk,clamp((c.speed-cap)*.22,.05,.35));if(!guide.quiet)guide.say=hd18T('靠左，讓巴士先過','Keep left and let the bus through');}
 return r;}
{const _nc=nkCoach;nkCoach=function(r,lv){const o=_nc(r,lv);if(!hdIs(lv))return o;try{return hdCoach(o,lv);}catch(e){hdLog(e,'coach');return o;}};}
/* ---------- 評分 ---------- */
function HDE_ice(st){if(!st.iceMax)return null;const m=st.iceMax;return{line:m<=31?hd18T('陰影裡的冰有先放慢，很好（A：冰上 30 以下）。','You slowed down before the ice in the shade. Good (A: 30 or less on ice).'):hd18T('結冰的地方太快了：陰影裡泛白就是冰，先放慢再進去（A：冰上 30 以下）。','Too fast on the ice: a pale patch in the shade is ice, so slow down before it (A: 30 or less on ice).'),stat:[hd18T('冰上最高時速','Top speed on ice'),m.toFixed(0)],a:m<=31,b:m<=40};}
function HDE_bus(st){if(st.busMax==null)return null;const m=st.busMax;return{line:m<=21?hd18T('和觀光巴士會車有靠左放慢，很好（A：20 以下）。','You kept left and slowed down for the bus. Good (A: 20 or less).'):hd18T('和觀光巴士會車太快了：雪牆中間沒有地方閃，放到 20 以下才是 A。','Too fast when meeting the bus: there\'s nowhere to go between the walls, so drop below 20 for an A.'),stat:[hd18T('會車時速','Speed meeting the bus'),m.toFixed(0)],a:m<=21,b:m<=30};}
function HDE_ppl(st){if(st.pplMax==null)return null;const m=st.pplMax;return{line:m<=21?hd18T('經過拍照的人有放慢，很好（A：20 以下）。','You passed the people taking photos slowly. Good (A: 20 or less).'):hd18T('經過拍照的人太快了：他們隨時會往後退一步，20 以下才是 A。','Too fast past the people taking photos: they may step back at any moment. 20 or less for an A.'),stat:[hd18T('經過拍照的人','Past the photo-takers'),m.toFixed(0)],a:m<=21,b:m<=30};}
function HDE_stop(st){const n=st.badStop||0;return n?{line:hd18T('在路上停下來了：雪牆中間和峠的頂上都不要停，前面有停車場。','You stopped on the road: not between the walls or on the crest. There\'s a car park ahead.'),stat:[hd18T('停在路上','Stopped on the road'),n+' 次'],a:false,b:n<=1}:null;}
function HDE_photo(st){return{line:null,stat:[hd18T('紀念照','Photo'),st.phTk?hd18T('拍到了 ✓','Taken ✓'):'—'],a:true};}
const HD_FAIL={bus:[hd18T('你撞上了對向的觀光巴士。','You hit the oncoming tour bus.'),hd18T('看到大車就先靠左放慢，在雪牆旁邊等它過來。','When you see something big, keep left, slow down and wait by the wall.')],ped:[hd18T('你撞到了拍照的人。','You hit someone taking photos.'),hd18T('路邊有人就放到 20 以下，離遠一點過。','Drop below 20 when people are by the road, and give them space.')]};
{const _f=v19Fail;v19Fail=function(kind){return hdIs(L)&&HD_FAIL[kind]?HD_FAIL[kind]:_f(kind);};}
{const _f=visLvFail;visLvFail=function(kind){return hdIs(L)&&HD_FAIL[kind]?HD_FAIL[kind]:_f(kind);};}
/* ---------- 世界建好後、每幀、離開還原 ---------- */
function hdSunSet(){if(!hdIs(L)||TOD.key!=='day'||!HD18.sun)return;VIS.sunDir=HD18.sun.clone();sun.position.copy(sun.target.position).addScaledVector(VIS.sunDir,110);visDome.material.uniforms.sunD.value.copy(VIS.sunDir);VIS_SPK.spSun.value.copy(VIS.sunDir);}
{const _s=setTimeOfDay;setTimeOfDay=function(k){const r=_s(k);try{hdSunSet();}catch(e){hdLog(e,'sun');}return r;};}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const h=hdIs(lv);if(h){hdTab();HD18.build=true;}let r;try{r=_bw.apply(this,arguments);}finally{HD18.build=false;}try{if(h)hdPost(lv);}catch(e){hdLog(e,'post');}return r;};});
function hdPost(lv){if(!world)return;hdMtn();try{hdMarkSplit();hdRoadTone();hdSurfLod();}catch(e){hdLog(e,'mark');}try{hdTreeDress(lv);}catch(e){hdLog(e,'tree dress');}HD18.mt.userData.near=null;for(const m of FJ.rings||[])m.scale.y=.42;
 if(scene.fog&&fogBase>.004){fogBase*=HD18.fogK;scene.fog.density*=HD18.fogK;}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if(hdIs(L)&&HD18.mesh.length)hdLod();hdMtnFrame();if(hdIs(L)&&HD18.ovMat){const u=HD18.ovMat.uniforms;u.fogC.value.copy(scene.fog.color);u.fogD.value=scene.fog.density;u.tm.value=VIS.t||0;if(HD_WAT){const w=HD_WAT.uniforms;w.fogC.value.copy(scene.fog.color);w.fogD.value=scene.fog.density;w.tm.value=VIS.t||0;}}hdShadeFrame();hdAudFrame();}catch(e){hdLog(e,'frame');}return r;};}
// 車後視角：鏡頭不鑽進雪牆
{const _u=updateCamera;updateCamera=function(dt,at){const r=_u.apply(this,arguments);if(hdIs(L)&&!VIEW.cockpit&&!at&&HD18.W&&pts.length&&!(window.__dojo&&window.__dojo.camHook)){const p=camera.position,lc=locate(p.x,p.z,Math.max(0,sim.i-9)),sd=lc.d>0?1:-1,w=hdW(lc.s,sd);if(w>1){const ov=Math.abs(lc.d)-(hdF(lc.s,sd)-.35);if(ov>0&&ov<3){const q=pts[lc.i];p.x-=sd*ov*Math.cos(q.h);p.z+=sd*ov*Math.sin(q.h);}}}return r;};}
// 重播：遊覽車、停著的車、拍照的人也要錄；側面視角在雪牆裡（牆高 2.4 m 以上）改站到牆腳往車子看
{const _g=gameRepObjs;gameRepObjs=function(){const a=_g.apply(this,arguments);if(hdIs(L)&&typeof VIS3!=='undefined')for(const k of HD_NPC){const o=VIS3.objs[k];if(o&&!a.includes(o))a.push(o);}return a;};}
{const _p=visLvPose;visLvPose=function(npcs,lv){if(GR.on&&hdIs(L))return;return _p.apply(this,arguments);};}   // 重播時照錄到的位置，不要被「現在」的位置蓋掉
{const _u=updateCamera;updateCamera=function(dt,at){const r=_u.apply(this,arguments);if(hdIs(L)&&GR.on&&GR.view==='side'&&HD18.W&&pts.length){const c=sim,l=hdShLoc(c.x,c.z,HDS.i),s=l.s;if(Math.min(hdW(s,1),hdW(s,-1))>2.4||hdW(s,1)>2.4){const sd=l.d>0?-1:1,s2=clamp(s+1.4,0,totalLen),p=posAt(s2,sd*(hdF(s2,sd)-.5));camera.up.set(0,1,0);camera.position.set(p.x,p.y+1.7,p.z);camera.lookAt(c.x,c.y+.75,c.z);camera.fov=camera.aspect<1?74:58;camera.updateProjectionMatrix();sky.position.copy(camera.position);}}return r;};}
// 時段固定白天：夜間封閉（說明頁不出現時段選擇）
{const _b=gameBriefExtras;gameBriefExtras=function(lv){const r=_b(lv);const td=$('gmTod');if(td&&hdIs(lv)){td.hidden=false;td.innerHTML='<h2>'+hd18T('時段','Time of day')+'</h2><p class="fine" style="margin-top:4px">'+hd18T('白天。這段路每年 4 月 1 日左右開通，到 4 月 21 日為止，每天 18:00 到隔天 9:00 夜間封閉。實際開放情況以青森縣公告為準。','Daytime. This stretch opens around April 1 each year, and until April 21 it is closed every night from 18:00 to 9:00. For the actual status, check the Aomori Prefecture notices.')+'</p>';}return r;};}
{const _b=v19BriefExtra;v19BriefExtra=function(lv){const r=_b(lv);try{if(hdIs(lv)){const p=document.querySelector('#v19Opt p.fine');if(p)p.textContent=hd18T('4 月的八甲田山上還是冬天的路，預設雪胎。青森縣規定：積雪或結冰的路要用雪胎，或在驅動輪裝雪鏈。夏季胎不能開上去。','In April the road up Hakkoda is still a winter road, so snow tires are the default. On snowy or icy roads, Aomori Prefecture requires snow tires, or chains on the drive wheels. Summer tires are not allowed up there.');}}catch(e){}return r;};}
{const _c=hqCkCluster;hqCkCluster=function(g,w,h,o){if(hdIs(L)&&o&&o.temp)o.temp='外気 '+(sim.s>1000?2:9)+'°C';return _c.apply(this,arguments);};}   // 儀表的外氣溫度
/* ---------- 導航、地圖、加進 LEVELS ---------- */
// 導航地圖的地景：lv.land 在有雪的路段回 'coast'（給街景系統跳過用），導航會畫成海 → 建導航時改回雪地／草地
{const _b=n1Build0;n1Build0=function(lv,C){if(!hdIs(lv))return _b(lv,C);const l=lv.land;lv.land=s=>s>470?'snow':'grass';try{return _b(lv,C);}finally{lv.land=l;}};}
N1NAV_DB[HD_KEY]={dest:['睡蓮沼 駐車場','Suirennuma parking'],roads:[[0,1e5,'nat',['国道103号','Route 103'],'103']],pts:[],fac:[{s:HD_P.GATE,n:['酸ヶ湯','Sukayu']},{s:1240,n:['地獄沼','Jigokunuma']},{s:HD_P.PASS,n:['傘松峠','Kasamatsu Pass']},{s:HD_LOT[0],n:['睡蓮沼','Suirennuma']}]};
// 圖釘放在日本海上、北海道左邊（引線指回八甲田）：直拿橫拿、中英文的地名都排得下；往南會擋到橫拿時「輕井澤」唯一放得下的位置
U13_REG.splice(1,0,{k:HD_KEY,n:hd18T('青森・八甲田','Aomori・Hakkoda'),ssn:'春',pin:[138.3,41.7],at:[140.87,40.65],dir:'',keys:[HD_KEY]});
U13_ROUTE.push([HD_KEY,[[140.80,40.74],[140.85,40.65],[140.90,40.64]]]);
queueMicrotask(()=>{if(LEVELS.some(l=>l.key===HD_KEY))return;const A=hdRoute();LEVELS.push(A);if(window.__dojo)Object.assign(window.__dojo,{HD18,hdLv:A,hdTick,hdW,hdF,hdE});
 try{if(state==='menu'&&typeof renderLevels==='function')renderLevels();}catch(e){}});
/* ===== [1.8-HKD] end ===== */
