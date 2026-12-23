/* ---------- NPC：對向大貨車（雪煙）、走在路邊的滑雪客、斑馬線行人（v19 的 ky1／ky2）、停車場的車 ---------- */
// 走在路邊的人：[id, 起點 s, 離路中心 d, 方向, 走的範圍]
const NIS_ST=[['pn6',1627.5,24.2,1],['pn7',1628.9,24.6,-1],['pn8',1652,24.4,-1]];   // 峠頂門口站著的人
const NIS_WK=[['pn1',3706,2.62,1,3700,3790],['pn2',3708.4,2.95,1,3702,3792],['pn3',3836,2.7,-1,3810,3842],['pn4',3872,-2.75,-1,3800,3880],['pn5',3874.5,-2.95,-1,3802,3882]];
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!nisIs(lv))return o;
 o.push({id:'nt1',kind:'truck',s:0,d:-1.45,dir:-1,v:0,ph:'wait',hide:1});
 for(const w of NIS_WK)o.push({id:w[0],kind:'ped',along:1,s:w[1],d:w[2],dir:w[3],v:0,ph:'wait',hide:1});
 for(const w of NIS_ST)o.push({id:w[0],kind:'ped',along:1,s:w[1],d:w[2],dir:w[3],v:0,ph:'stand',hide:1});
 o.push({id:'nk1',kind:'car',s:1622,d:18.2,dir:1,v:0,park:1,hide:1},{id:'nk2',kind:'car',s:1661,d:18.2,dir:-1,v:0,park:1,hide:1});return o;};}
{const _p=visNpcPose;visNpcPose=function(n){if(!n.along)return _p(n);const p=posAt(n.s,n.d);return{x:p.x,y:p.y,z:p.z,h:p.h+(n.dir<0?Math.PI:0)};};}
const NIS_NP={};
function nisNpc(st){for(const k in NIS_NP)NIS_NP[k]=null;const a=st&&st.npc;if(a)for(let i=0;i<a.length;i++)NIS_NP[a[i].id]=a[i];return NIS_NP;}
const NIS_GO=190;   // 大貨車在前方 190 m 出現
function nisTick(lv,st,c,dt){const E=NIS_E,[lf,lr]=carCorners(),front=c.s+lf,rear=c.s-lr,kmh=c.speed*KMH,N=nisNpc(st);
 // 除雪車：在前面帶一小段路，快到峠頂就開進路邊讓車（不會一直被擋著）
 {const q=GT.truck;if(q&&q.active&&!q.pull&&(q.s>1430||q.followT>9)){q.pull=true;coach('除雪車靠邊讓路了，照常往前開','info',2.6,4);}}
 // 防雪棚
 if(!st.shIn&&front>E.SHL[1]-125){st.shIn=1;if(kmh>32)coach('出口外面會結冰：在棚裡先減到 30','warn',2.8,4);}
 if(st.shV==null&&front>=E.SHL[1]&&front<E.SHL[1]+30){st.shV=kmh;coach(kmh<=30?'速度剛好 ✓ 冰上輕輕帶過去':'冰面！不要急煞，油門放掉、方向盤握直',kmh<=30?'info':'danger',2.4,4);}
 // 對向大貨車：遇到的地方固定在下坡最後的直線；經過之後雪煙罩過來
 const t=N.nt1;if(t){if(t.ph==='wait'&&c.s>E.TRK+40){t.ph='gone';}else if(t.ph==='wait'&&c.s>E.TRK-NIS_GO*.55){let busy=false;for(const q of TR.cars)if(q.active&&q.dir<0&&q.s>c.s&&q.s<c.s+NIS_GO+50)busy=true;if(!busy||c.s>E.TRK-60){t.ph='go';t.hide=0;t.s=c.s+NIS_GO;t.v=44/KMH;for(const q of TR.cars)if(q.active&&q.dir<0&&q.s>c.s+40)q.active=false,q.obj.visible=false,q.wait=9;}}
  if(t.ph==='go'){t.s-=t.v*dt;const x=c.s-t.s;if(!st.trSaid&&-x<150){st.trSaid=1;coach('對向大貨車捲著雪煙：先鬆油門、靠左','warn',3,4);}
   if(x>-4&&x<34){const b=nisBlast(x);if(b>.35){st.blV=Math.max(st.blV||0,kmh);if(c.d<.62)st.blX=1;if(!st.blSaid){st.blSaid=1;coach('方向盤握直，馬上就看得到了','danger',1.8,5);}}}
   if(x>75){t.ph='gone';t.hide=1;}}}
 // 走在路邊的滑雪客
 for(let i=0;i<NIS_ST.length;i++){const n=N[NIS_ST[i][0]];if(n)n.hide=Math.abs(n.s-c.s)>150?1:0;}
 let near=99;for(let i=0;i<NIS_WK.length;i++){const w=NIS_WK[i],n=N[w[0]];if(!n)continue;const far=Math.abs(n.s-c.s);n.hide=far>170?1:0;if(far<95&&n.ph==='wait')n.ph='walk';
  if(n.ph==='walk'){n.v=1.15;n.s+=n.dir*n.v*dt;if(n.dir>0&&n.s>w[5]||n.dir<0&&n.s<w[4]){n.ph='done';n.v=0;}}
  if(rear<n.s+.5&&front>n.s-.5&&n.d>0){const g=n.d-c.d-lwHalf()-.3;near=Math.min(near,g);if(kmh>26||g<.35)st.wkBad=1;}}
 if(near<98){st.wkMin=Math.min(st.wkMin==null?9:st.wkMin,near);if(st.wkBad&&!st.wkNow){st.wkNow=1;st.wkNear=(st.wkNear||0)+1;coach('離行人太近：放慢，往中線讓一點','danger',2,4);}}else{st.wkNow=0;st.wkBad=0;}
 if(nisIn(E.VIL,c.s)&&c.s>E.VIL[0]+20)st.vilMax=Math.max(st.vilMax||0,kmh);
 if(!st.vilSaid&&front>3672){st.vilSaid=1;coach('滑雪客走在車道上：放慢到 20，隔開一點過','warn',3,4);}
 if(!st.yoSaid&&c.s>3085){st.yoSaid=1;coach('羊蹄山！這一段路很直，慢慢開','info',3,3);}
 // 峠頂休息（可以不停）
 const inLot=c.d>6.5&&nisIn([1600,1680],c.s);if(inLot&&!st.rest&&kmh<1){st.rT=(st.rT||0)+dt;if(st.rT>1.2&&!guide.demo&&!guide.quiet){st.rest=1;nisCard('rest');VISW.carK=0;}}else if(!inLot)st.rT=0;
 return null;}
function lwHalf(){return car.userData.dims.wid/2;}
// 大車過去之後 x 公尺，雪煙多濃（0～1）
function nisBlast(x){return x<0?0:clamp(x/7,0,1)*clamp((44-x)/26,0,1);}
{const _t=v19Tick;v19Tick=function(lv,st,c,dt){if(!nisIs(lv))return _t(lv,st,c,dt);const T=lv.tunnel;lv.tunnel=null;let r;try{r=_t(lv,st,c,dt);}finally{lv.tunnel=T;}if(st.pend)return r;try{nisTick(lv,st,c,dt);}catch(e){nisLog(e,'tick');}return r;};}
{const _s=spawnOncoming;spawnOncoming=function(t,c){if(nisIs(L)){const n=nisNpc(L._st).nt1;if(n&&(n.ph==='go'||n.ph==='wait'&&c.s>NIS_E.TRK-420))return false;if(c.s>3420)return false;}return _s(t,c);};}   // 大貨車那一段、聚落裡不放對向車
{const _s=spawnLead;spawnLead=function(t,c){if(nisIs(L)&&(c.s>1380&&c.s<1800||c.s>3380))return false;return _s(t,c);};}
/* 教練示範 */
{const _c=v19Coach;v19Coach=function(r,lv){if(!nisIs(lv))return _c(r,lv);const T=lv.tunnel;lv.tunnel=null;let o;try{o=_c(r,lv);}finally{lv.tunnel=T;}
 try{const c=sim,st=lv._st||{},N=nisNpc(st),E=NIS_E,front=c.s+carCorners()[0];let cap=1e9,say=null,ln=null;const t=N.nt1;
  const to=(D,v,why)=>{const a=Math.sqrt(v*v+2*.9*Math.max(D,0));if(a<cap){cap=a;say=why;}};
  if(front<E.ICE[1])to(E.SHL[1]-10-front,28/KMH,'出口外面會結冰：在棚裡先慢下來');
  if(t&&t.ph==='go'){const x=c.s-t.s;if(x<46&&x>-120){to(-x-45,32/KMH,'對向大貨車：鬆油門、靠左、握直');ln=1.75;}}
  for(let i=0;i<NIS_WK.length;i++){const n=N[NIS_WK[i][0]];if(!n||n.hide||n.d<0)continue;const D=n.s-front;if(D>-7&&D<60){to(D-9,19/KMH,'路邊有人走：放慢，往中線讓一點');if(D<26)ln=.35;}}
  if(ln!=null){const look=6+Math.max(c.u,0)*.7,a=posAt(Math.min(c.s+look,totalLen-1),ln),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);o.steer=clamp(ang*2.2+(c.speed>4?c.beta*2.5:0),-1,1);}
  if(cap<1e8){const e=c.speed-cap;if(e>.25){o.thr=0;o.brk=Math.max(o.brk,clamp(e*.3,.08,.7));}else if(e>-.3)o.thr=Math.min(o.thr,.04);if(say&&cap<c.speed+.5)guide.say=say;}
 }catch(e){nisLog(e,'coach');}return o;};}
const NIS_FAIL={truck:['你和對向的大貨車撞上了。','大貨車後面的雪煙會讓你一兩秒看不到路：看到它就先鬆油門、靠左，看不見時方向盤保持不動。'],ped:['你撞到了走在路邊的行人。','聚落裡雪牆佔掉了路邊，人只能走在車道上：放慢到 20，對向沒車時往中線讓開再過。'],park:['你擦撞了停車場裡的車。','停車場的雪被壓得很滑，慢慢開、慢慢轉。']};
{const _f=v19Fail;v19Fail=function(kind){if(nisIs(L)&&NIS_FAIL[kind])return NIS_FAIL[kind];return _f(kind);};}
/* ---------- 每幀：天氣照位置變化、覆道／防雪棚的明暗、雪煙、放晴、傍晚的光 ---------- */
const _nisA=new THREE.Color(),_nisB=new THREE.Color();
function nisState(){const lv=L,st=lv._st||{},s=clamp(sim.s-(VIEW.cockpit?0:5.5),0,totalLen),E=NIS_E;let w=nisKn(NIS_WX,s);if(st.rest&&s>1780&&s<2060)w*=.5;
 NIS.wx=w;NIS.sun=nisKn(NIS_SUN,s);NIS.warm=nisKn(NIS_WARM,s);NIS.gal=clamp((s-E.GAL[0])/8,0,1)*clamp((E.GAL[1]-s)/8,0,1);NIS.tin=clamp((s-E.SHL[0])/8,0,1)*clamp((E.SHL[1]-s)/4,0,1);NIS.wxV=w*(1-Math.max(NIS.gal*.85,NIS.tin));
 const a=st.npc;let b=0;if(a)for(let i=0;i<a.length;i++)if(a[i].id==='nt1'&&a[i].ph==='go')b=nisBlast(s-a[i].s);NIS.blast=b;}
function nisFrame(P){const S=VIS3_SAVE,mu=sky.userData.mtnMat.uniforms,tu=visDome.material.uniforms.top.value,w=NIS.wx,su=NIS.sun,wa=NIS.warm,ti=NIS.tin,ga=NIS.gal,bl=NIS.blast;
 NIS.sc.copy(sun.color);S.nis=1;
 // 霧（看多遠）：雪越大越近，放晴後很遠
 let d=S.fd*(1-.6*su);d+=(.0168*QL.fogMul-d)*w;if(bl>0)d=Math.max(d,.15*bl);scene.fog.density=d;
 const f=scene.fog.color;f.lerp(_nisA.setHex(0xc9d1d9),.8*w);f.lerp(_nisA.setHex(0xc4dbf1),.72*su*(1-w));f.lerp(_nisA.setHex(0xf2c79e),.5*wa);if(bl>0)f.lerp(_nisA.setHex(0xeef2f6),bl);scene.background.copy(f);
 tu.lerp(_nisA.setHex(0x2f74c4),.78*su*(1-w));tu.lerp(_nisA.setHex(0x5f7db4),.45*wa);
 sun.intensity*=(1-.68*w)*(1+(.38-.2*wa)*su)*(1-.75*ga);hemi.intensity*=(1-.10*su-.24*wa)*(1-.5*ga);hemi.color.lerp(_nisA.setHex(0xa8b9e6),.6*wa);sun.color.lerp(_nisA.setHex(0xffb878),.75*wa);
 if(ti>0){sun.intensity*=1-.75*ti;hemi.intensity*=1-.3*ti;hemi.color.lerp(_nisA.setHex(0xaebfd0),.8*ti);hemi.groundColor.lerp(_nisA.setHex(0x59626b),.8*ti);}
 const hz=clamp((d-.0095)/.005,0,1),far=Math.min(900,(hz>0?2.8:2.35)/d);mu.haze.value=lerp(Math.max(mu.haze.value,.45+.55*hz),.45,su*(1-hz));visCloud.visible=visCloud.visible&&hz<.5;tu.lerp(f,Math.max(hz*.9,w*.85));sky.visible=hz<=.85;
 if(Math.abs(camera.far-far)>.5){camera.far=far;camera.updateProjectionMatrix();sky.scale.setScalar(Math.min(1,far*.92/700));}
 flakes.visible=NIS.wxV>.03&&bl<.6;
 if(NIS.yo){const k=nisKn([[2290,0],[2700,.18],[2960,.45],[3110,1]],sim.s);NIS.yo.visible=k>.01&&sky.visible;NIS.yoU.k.value=k;NIS.yoU.warm.value=wa;}
 if(NIS.exit){NIS.exit.visible=ti>.02;NIS.exit.material.opacity=ti*lerp(.35,.97,clamp((NIS_E.SHL[1]-sim.s-6)/60,0,1));}
 NIS.mat.glow.opacity=clamp((wa-.5)*.6,0,.26);
 const q=hqLevel();if(NIS.forestQ!==q&&NIS.forest){NIS.forestQ=q;const k=q?1:.46;for(let i=0;i<NIS.forest.length;i++){const m=NIS.forest[i];m.count=Math.ceil(m.userData.nisN*k);}}}
{const _w=visWeatherFrame;visWeatherFrame=function(P){_w(P);if(nisIs(L)&&world&&state!=='menu'&&NIS.on)try{nisState();nisFrame(P);}catch(e){nisLog(e,'frame');}};}
{const _r=visWeatherRestore;visWeatherRestore=function(){if(VIS3_SAVE.nis){VIS3_SAVE.nis=0;sun.color.copy(NIS.sc);}return _r.apply(this,arguments);};}
{const _f=visFrame3;visFrame3=function(dt,P){const on=nisIs(L)&&NIS.on&&state!=='menu';if(!on)return _f(dt,P);const W=VISW,h0=W.heavy,k=NIS.wxV;W.tipI=9;W.heavy=k>.18?1:0;try{_f(dt,P);}finally{W.heavy=h0;}
 try{const v=clamp((k-.15)/.85,0,1);if(VIS3.streak.visible){const n=VIS3.streak.geometry.drawRange.count;VIS3.streak.geometry.setDrawRange(0,Math.floor(n/6*v)*6);}if(VIS3.curt.visible)VIS3.curt.material.uniforms.k.value*=v;
  if(NIS.sun>.3)W.carK=Math.max(0,W.carK-dt*.05);nisPuff(dt);nisSkis();}catch(e){nisLog(e,'frame3');}};}
{const _c=visCkSnow;visCkSnow=function(){return nisIs(L)&&NIS.on?2.6*NIS.wxV+(NIS.blast>.3?1.5:0):_c();};}
{const _h=hqScene;hqScene=function(){const o=_h();if(nisIs(L)&&NIS.on){o.heavy=NIS.wx>.5;o.snowing=NIS.wx>.04;o.white=NIS.blast>.3?1:0;}return o;};}
// 大貨車捲起的雪煙：從車尾兩側撒出來，留在路上慢慢散
function nisPuff(dt){const Q=NIS.puff;if(!Q)return;const U=NIS.mat.puff.uniforms;Q.t+=dt;U.t.value=Q.t;U.px.value=renderer.domElement.height*.62;U.col.value.copy(scene.fog.color).lerp(_nisB.setRGB(.95,.97,1),.6);
 let t=null;const a=L._st&&L._st.npc;if(a)for(let i=0;i<a.length;i++)if(a[i].id==='nt1')t=a[i];const go=t&&t.ph==='go';if(go)Q.last=Q.t;Q.m.visible=Q.last!=null&&Q.t-Q.last<2.6;
 if(!go||state!=='run')return;Q.acc+=dt;const P=Q.m.geometry.attributes.position,V=Q.m.geometry.attributes.pv,R=Q.R;let ch=false;while(Q.acc>.026){Q.acc-=.026;const i=Q.i=(Q.i+1)%Q.n,sd=R()<.5?-1:1,p=posAt(clamp(t.s+3.2+R()*2,0,totalLen),t.d+sd*(1.1+R()*.5)),lx=Math.cos(p.h),lz=-Math.sin(p.h),bk=-t.v*.35;
  P.setXYZ(i,p.x,p.y+.35+R()*1.3,p.z);V.setXYZW(i,lx*sd*(1+R()*1.6)+Math.sin(p.h)*bk,.5+R()*.9,lz*sd*(1+R()*1.6)+Math.cos(p.h)*bk,Q.t);ch=true;}if(ch)P.needsUpdate=V.needsUpdate=true;}
const _nisM=new THREE.Matrix4(),_nisQ=new THREE.Quaternion(),_nisE=new THREE.Euler(0,0,0,'YXZ'),_nisS=new THREE.Vector3(1,1,1),_nisP=new THREE.Vector3();
function nisSkis(){const im=NIS.skis;if(!im)return;let n=0;const a=L._st&&L._st.npc;if(a)for(let i=0;i<a.length;i++){const q=a[i];if(!q.along||q.hide||q.ph==='stand')continue;const p=posAt(q.s,q.d),h=p.h+(q.dir<0?Math.PI:0);_nisE.set(-.42,h+.06,0);_nisQ.setFromEuler(_nisE);_nisP.set(p.x+Math.cos(h)*.19-Math.sin(h)*.12,p.y+1.56,p.z-Math.sin(h)*.19-Math.cos(h)*.12);im.setMatrixAt(n++,_nisM.compose(_nisP,_nisQ,_nisS));}if(im.count!==n||n){im.count=n;im.instanceMatrix.needsUpdate=true;}}
/* ---------- 卡片：開場快轉、峠頂休息 ---------- */
gameCss('#nisCard{position:absolute;left:50%;top:max(150px,22%);transform:translateX(-50%);width:min(330px,84vw);box-sizing:border-box;padding:16px 18px 14px;border-radius:16px;background:rgba(12,20,30,.86);color:#eef4fa;border:1px solid rgba(255,255,255,.16);z-index:30;pointer-events:none;transition:opacity .45s;text-align:left}'+
 '#nisCard.off{opacity:0}#nisCard .k{font-size:13px;letter-spacing:.08em;color:#ffd100;font-weight:800}#nisCard .h{font-size:21px;font-weight:800;margin:4px 0 10px;line-height:1.3}#nisCard ol{list-style:none;margin:0;padding:0;display:grid;gap:7px;font-size:15.5px}#nisCard li{display:flex;gap:10px;align-items:center}#nisCard li i{flex:none;width:11px;height:11px;border-radius:50%;background:#6f8193}#nisCard li.on i{background:#ffd100;box-shadow:0 0 0 4px rgba(255,209,0,.25)}#nisCard li.on{font-weight:800}#nisCard li small{margin-left:auto;color:#a9bccd;font-size:13px}#nisCard p{margin:0;font-size:15.5px;line-height:1.55}');
function nisCard(kind){try{let el=$('nisCard');if(!el){el=gameEl('div','off','',$('hud'));el.id='nisCard';}
 el.innerHTML=kind==='rest'?'<div class="k">中山峠</div><div class="h">休息 15 分鐘</div><p>熱的揚げいも下肚，車上的雪也清掉了。雪變小了一點，準備下山。</p>'
  :'<div class="k">快轉</div><div class="h">前面這段先跳過</div><ol><li><i></i>新千歲機場取車</li><li><i></i>往札幌市南區<small>快轉 ▶▶</small></li><li class="on"><i></i>定山渓，從這裡開</li></ol>';
 el.classList.remove('off');NIS.card=el;NIS.cardT=kind==='rest'?4.2:5.2;}catch(e){nisLog(e,'card');}}
function nisCardOff(now){const el=NIS.card;if(!el)return;NIS.cardT=0;el.classList.add('off');if(now){el.remove();NIS.card=null;}}
queueMicrotask(()=>{const _s=startRun;startRun=function(){nisCardOff(true);const r=_s.apply(this,arguments);try{if(state==='run'&&nisIs(L)&&!tut)nisCard('start');}catch(e){nisLog(e,'start');}return r;};
 const _m=openMenu;openMenu=function(){nisCardOff(true);return _m.apply(this,arguments);};const _d=startDemo;startDemo=function(){nisCardOff(true);return _d.apply(this,arguments);};});
{const _g=gameGhostStep;gameGhostStep=function(dt){const r=_g.apply(this,arguments);if(NIS.cardT>0){NIS.cardT-=dt;if(NIS.cardT<=0)nisCardOff();}return r;};}
// 這一關的人（扛雪板的、峠頂門口的）穿雪衣：顏色鮮明，不穿裙子
const NIS_WEAR=[[0xb8402f,0x2b2e33],[0x2f66a0,0x3b3f46],[0xd8a02c,0x24262b],[0x3c7d58,0x2b2e33],[0x7a4d92,0x33363c],[0x2b3346,0x24262b],[0xc9c3b6,0x3b3f46],[0x5a5e48,0x2b2e33]];
{const _p=pplGather;pplGather=function(out){const r=_p.apply(this,arguments);if(nisIs(L))for(let i=0;i<out.length;i++){const a=out[i],k=a.key;if(typeof k==='string'&&k.startsWith('v3pn')){const w=NIS_WEAR[(k.charCodeAt(4)-49)&7];a.type='down';a.c1=w[0];a.c2=w[1];a.skirt=false;}}return r;};}
/* ---------- 說明頁：路線圖（上面是路線、下面是高低起伏＋天氣）、不能改時段（這一關的天氣和光線跟著路走） ---------- */
const NIS_MK=[[398,'覆道：柱子外面是溪谷'],[600,'溪谷大彎橋：橋面會結冰'],[1300,'大雪，除雪車在前面帶一段'],[1640,'中山峠：左邊停車場可以休息'],[2175,'防雪棚：裡面乾，出口結冰'],[2900,'對向大貨車的雪煙'],[3250,'放晴，羊蹄山在正前方'],[3850,'二世谷聚落：小心路邊的人']];
const NIS_COL=['#8fb7d6','#cfd9e4','#ffffff','#9aa7ff','#7fd0ff','#ffd100','#ff9f6b'];
function nisMap(lv){const Z=lv.zones,W=340,T=totalLen,P=pts.filter((p,i)=>i%10===0),yMx=Math.max(...P.map(p=>p.y)),yMn=Math.min(...P.map(p=>p.y)),n=v=>v.toFixed(1);
 // 上：路線（轉成由左往右）
 const a0=pts[0],a1=pts[pts.length-1],an=Math.atan2(a1.x-a0.x,a1.z-a0.z),c=Math.cos(an),q=Math.sin(an),U=P.map(p=>{const dx=p.x-a0.x,dz=p.z-a0.z;return[dx*q+dz*c,dx*c-dz*q,p.s];}),u0=Math.min(...U.map(p=>p[0])),u1=Math.max(...U.map(p=>p[0])),v0=Math.min(...U.map(p=>p[1])),v1=Math.max(...U.map(p=>p[1])),k=(W-44)/(u1-u0),X=p=>22+(p[0]-u0)*k,Y=p=>74-(p[1]-(v0+v1)/2)*k,at=s=>U[Math.min(U.length-1,Math.round(s/10))];
 let o='<svg class="nismap" viewBox="0 0 '+W+' 300" width="100%" role="img" aria-label="路線圖">';
 Z.forEach((z,i)=>{const e=(Z[i+1]||{s:1e9}).s,g=U.filter(p=>p[2]>=z.s-10&&p[2]<=e+10);if(g.length>1)o+='<polyline fill="none" stroke="'+NIS_COL[i%7]+'" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" points="'+g.map(p=>n(X(p))+','+n(Y(p))).join(' ')+'"/>';});
 const mk=(x,y,i)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="8.5" fill="#0f1a26" stroke="#fff" stroke-width="1.6"/><text x="'+n(x)+'" y="'+n(y+4)+'" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">'+(i+1)+'</text>';
 NIS_MK.forEach((m,i)=>{const p=at(m[0]);o+=mk(X(p),Y(p)+(i%2?-15:15),i);});
 // 下：高低起伏（只有峠頂標高是真的，其他是遊戲裡的比例）＋雪量
 const gx=s=>16+s/T*(W-32),gy=y=>262-(y-yMn)/(yMx-yMn)*66;Z.forEach((z,i)=>{const e=Math.min(T,(Z[i+1]||{s:1e9}).s);let d='M'+n(gx(z.s))+' 276';for(let s=z.s;s<=e;s+=10)d+='L'+n(gx(s))+' '+n(gy(pts[Math.round(s)].y));o+='<path d="'+d+'L'+n(gx(e))+' 276Z" fill="'+NIS_COL[i%7]+'" opacity=".85"/>';});
 for(let s=80;s<2500;s+=88){const w=nisKn(NIS_WX,s),top=Math.abs(s-1640)<300?2:9;for(let j=0;j<Math.min(top,Math.round(w*4));j++){const x=gx(s)+(j%2)*3-1,y=158+j*8.5+((s/88)%2)*4;o+='<path d="M'+n(x-2.4)+' '+n(y)+'h4.8M'+n(x-1.2)+' '+n(y-2.1)+'l2.4 4.2M'+n(x+1.2)+' '+n(y-2.1)+'l-2.4 4.2" stroke="#dfeaf5" stroke-width="1" opacity=".9"/>';}}
 {const x=gx(3250);o+='<circle cx="'+n(x)+'" cy="172" r="9" fill="#ffd100"/>';for(let i=0;i<8;i++){const a=i*Math.PI/4;o+='<path d="M'+n(x+Math.cos(a)*12)+' '+n(172+Math.sin(a)*12)+'L'+n(x+Math.cos(a)*16)+' '+n(172+Math.sin(a)*16)+'" stroke="#ffd100" stroke-width="2.2" stroke-linecap="round"/>';}}
 o+='<text x="'+n(gx(1640))+'" y="187" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">835 m</text>';
 NIS_MK.forEach((m,i)=>{o+=mk(gx(m[0]),Math.min(262,gy(pts[m[0]].y)+13),i);});
 o+='<text x="16" y="293" font-size="12" fill="#c6d3df">定山渓</text><text x="'+n(gx(1640))+'" y="293" text-anchor="middle" font-size="12" fill="#c6d3df">中山峠</text><text x="'+(W-14)+'" y="293" text-anchor="end" font-size="12" fill="#c6d3df">二世谷</text></svg>';
 return o+'<ol class="nisleg">'+NIS_MK.map((m,i)=>'<li><b>'+(i+1)+'</b><span>'+m[1]+'</span></li>').join('')+'</ol>';}
gameCss('#gmMap svg.nismap{max-height:none;background:rgba(255,255,255,.04)}.nisleg{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:7px;font-size:14.5px;line-height:1.35}.nisleg li{display:flex;gap:9px;align-items:center}.nisleg b{flex:none;width:21px;height:21px;border-radius:50%;border:1.5px solid #fff;display:grid;place-items:center;font-size:12px}');
{const _m=gameRouteMap;gameRouteMap=function(lv){if(nisIs(lv))try{return nisMap(lv);}catch(e){nisLog(e,'map');}return _m.apply(this,arguments);};}
{const _b=gameBriefExtras;gameBriefExtras=function(lv){const r=_b.apply(this,arguments);if(nisIs(lv)){const t=$('gmTod');if(t)t.hidden=true;}return r;};}
/* ---------- 登記：關卡、地圖、英文 ---------- */
i18n17o('NIS',{'新千歲 → 二世谷（中山峠）':'New Chitose → Niseko (Nakayama Pass)','路線 · 北海道':'Route · Hokkaido',
'越往上雪越大的國道 230 號、中山峠休息、防雪棚出口的冰、連續下坡，放晴後羊蹄山就在正前方。':'Route 230 with snow that thickens as you climb, a break at Nakayama Pass, ice at the snow-shelter exit, a long descent, then clear skies with Mt. Yotei straight ahead.',
'橋 凍結注意':'Bridge: ice','前面是橋：橋上比較容易結冰':'Bridge ahead: bridges freeze first','開始下山：先換 B 檔':'Descent starts: shift to B','防雪棚：棚裡是乾的，出口會結冰':'Snow shelter: dry inside, icy at the exit','長下坡：B 檔拖住車速':'Long downhill: let B hold your speed','前面有斑馬線':'Crosswalk ahead',
'定山渓：國道 230 號':'Jozankei: Route 230','上山：雪越來越大':'The climb: heavier snow','中山峠':'Nakayama Pass','下山與防雪棚':'Descent and snow shelter','連續下坡':'Long downhill','羊蹄山':'Mt. Yotei','二世谷聚落':'Niseko village',
'從定山渓上山，目標中山峠。先慢慢開，熟悉一下雪路':'From Jozankei up to Nakayama Pass. Start gently and get a feel for the snow','雪越下越大：開大燈，看路邊上方的紅白箭頭':'Snow is getting heavier: headlights on, follow the red-and-white arrows overhead','快到中山峠了：左邊停車場可以休息，不停也行':'Nearly at the pass: you can rest in the lot on the left, or just drive on','開始下山：換 B 檔':'Heading down: shift to B','雪停了，路還很滑：B 檔慢慢下':'The snow has stopped but the road is still slippery: stay in B','放晴了，正前方是羊蹄山':'Clear skies: Mt. Yotei straight ahead','進聚落了：路邊有人走，放慢到 30 以下':'Entering the village: people walk along the road, slow to under 30','靠左開：開在中央線左邊':'Keep left of the center line',
'新千歲機場取車後，往札幌市南區這一段先快轉，你從定山渓接手：沿國道 230 號上中山峠（標高 835 公尺），越往上雪越大；峠頂可以停下來休息。下山先經過防雪棚，再來是連續下坡，過了雪雲就放晴，羊蹄山在正前方，最後開進二世谷的聚落。（路線為代表性片段，經示意壓縮，不代表該路段實況。）':'After picking up the car at New Chitose Airport, the stretch to southern Sapporo is fast-forwarded and you take over at Jozankei: up Route 230 to Nakayama Pass (835 m), with snow thickening as you climb and a place to rest at the top. On the way down there is a snow shelter, then a long descent; past the clouds it clears up with Mt. Yotei straight ahead, and you finish in a Niseko village. (Representative excerpts, compressed for the game; not the actual condition of the road.)',
'上山雪越來越大：開大燈、不急，跟著路邊上方的紅白箭頭（矢羽根）開。':'Snow gets heavier on the climb: headlights on, no rush, follow the red-and-white arrows above the roadside (yabane).','中山峠左邊的停車場可以停：休息完車上的雪清掉了，下山時雪也會小一點。':'You can stop in the lot on the left at Nakayama Pass: after a break the snow is cleared off the car and it snows a little less on the way down.','防雪棚裡是乾的，出口外面是冰：在棚裡就把速度降到 30 以下。':'The snow shelter is dry inside but icy just outside: get below 30 while still inside.','連續下坡：換 B 檔拖住車速，煞車只輕輕補。':'Long downhill: use B to hold your speed and only touch the brake lightly.','對向來大貨車：先鬆油門、靠左、方向盤握直，它後面的雪煙會讓你一兩秒看不到路。':'Oncoming big truck: ease off, keep left, hold the wheel straight. The snow it throws up will blind you for a second or two.','聚落裡雪牆佔掉路邊，人會走在車道上：放慢到 20，隔開一點再過。':'In the village the snow banks take up the roadside, so people walk in the lane: slow to 20 and give them room.',
'平安開到二世谷、沒有違規。防雪棚出口 ≤30、下坡 B 檔 50% 以上、雪煙裡不壓中線、聚落 ≤30 且禮讓行人是 A。':'Reach Niseko safely with no violations. For an A: ≤30 at the snow-shelter exit, B gear for at least 50% of the descents, stay off the center line in the snow cloud, ≤30 in the village and give way to pedestrians.',
'防雪棚出口時速 {0}。出口前就慢下來了，很好。':'Snow-shelter exit speed: {0} km/h. You slowed down before the exit. Good.','防雪棚出口時速 {0}。太快了：棚裡路是乾的，出口一出來就是冰，要在棚裡先減到 30 以下。':'Snow-shelter exit speed: {0} km/h. Too fast: it is dry inside but icy right outside, so get below 30 before the exit.','防雪棚出口時速':'Snow-shelter exit speed',
'對向大車的雪煙裡，你的車壓到中線了：看不見的時候方向盤保持不動。':'You drifted onto the center line in the truck\'s snow cloud: when you can\'t see, keep the wheel still.','對向大車的雪煙裡有放慢、開得很直，很好。':'You slowed down and stayed straight in the truck\'s snow cloud. Good.','對向大車的雪煙裡時速 {0}：看到大車就先鬆油門，不要等看不見才煞。':'{0} km/h in the truck\'s snow cloud: ease off when you see the truck, don\'t wait until you can\'t see.','雪煙裡時速':'Speed in snow cloud',
'聚落最高時速 {0}。經過走在路邊的滑雪客時太近或太快：放慢到 20，往中線讓一點。':'Top speed in the village: {0} km/h. You passed skiers walking along the road too close or too fast: slow to 20 and move toward the center line.','聚落最高時速 {0}。經過行人都有放慢、讓開，很好。':'Top speed in the village: {0} km/h. You slowed and gave pedestrians room. Good.','聚落最高時速 {0}。太快了：雪牆把路邊佔掉了，人只能走在車道上，放慢到 30 以下。':'Top speed in the village: {0} km/h. Too fast: the snow banks take up the roadside and people have to walk in the lane. Stay under 30.','聚落最高時速':'Top speed in village',
'在中山峠休息過：車上的雪清掉了，下山時雪也小了。':'You took a break at Nakayama Pass: the car was cleared of snow and it snowed less on the way down.','峠頂休息':'Break at the pass',
'出口外面會結冰：在棚裡先減到 30':'Ice outside the exit: slow to 30 in here first','速度剛好 ✓ 冰上輕輕帶過去':'Good speed ✓ Glide gently over the ice','冰面！不要急煞，油門放掉、方向盤握直':'Ice! Don\'t brake hard; off the gas, hold the wheel straight','對向大貨車捲著雪煙：先鬆油門、靠左':'Oncoming truck throwing up snow: ease off, keep left','方向盤握直，馬上就看得到了':'Hold the wheel straight, you will see again in a moment','離行人太近：放慢，往中線讓一點':'Too close to the pedestrian: slow down, move toward the center','滑雪客走在車道上：放慢到 20，隔開一點過':'Skiers walking in the lane: slow to 20 and give them room','羊蹄山！這一段路很直，慢慢開':'Mt. Yotei! A long straight, enjoy the drive','除雪車靠邊讓路了，照常往前開':'The snowplow has pulled over, carry on',
'出口外面會結冰：在棚裡先慢下來':'Ice outside the exit: slow down in here first','對向大貨車：鬆油門、靠左、握直':'Oncoming truck: ease off, keep left, wheel straight','路邊有人走：放慢，往中線讓一點':'People walking: slow down, move toward the center',
'你和對向的大貨車撞上了。':'You collided with the oncoming truck.','大貨車後面的雪煙會讓你一兩秒看不到路：看到它就先鬆油門、靠左，看不見時方向盤保持不動。':'The snow a truck throws up can blind you for a second or two: ease off and keep left when you see it, and hold the wheel still while you can\'t see.','你撞到了走在路邊的行人。':'You hit a pedestrian walking along the road.','聚落裡雪牆佔掉了路邊，人只能走在車道上：放慢到 20，對向沒車時往中線讓開再過。':'In the village the snow banks take up the roadside and people have to walk in the lane: slow to 20 and move out around them when nothing is coming.','你擦撞了停車場裡的車。':'You scraped a car in the parking lot.','停車場的雪被壓得很滑，慢慢開、慢慢轉。':'Packed snow in parking lots is slippery: go slowly, steer slowly.',
'休息 15 分鐘':'A 15-minute break','熱的揚げいも下肚，車上的雪也清掉了。雪變小了一點，準備下山。':'A hot agéimo (fried potato) later, the car is clear of snow. The snow has eased a little: time to head down.','快轉':'Fast-forward','前面這段先跳過':'Skipping ahead','新千歲機場取車':'Pick up the car at New Chitose','往札幌市南區':'Drive to southern Sapporo','快轉 ▶▶':'fast ▶▶','定山渓，從這裡開':'Jozankei: you drive from here',
'覆道：柱子外面是溪谷':'Rock shed: the valley beyond the pillars','溪谷大彎橋：橋面會結冰':'Curved valley bridge: the deck can be icy','大雪，除雪車在前面帶一段':'Heavy snow, following a snowplow','中山峠：左邊停車場可以休息':'Nakayama Pass: rest area on the left','防雪棚：裡面乾，出口結冰':'Snow shelter: dry inside, icy exit','對向大貨車的雪煙':'Snow cloud from an oncoming truck','放晴，羊蹄山在正前方':'Clear skies, Mt. Yotei straight ahead','二世谷聚落：小心路邊的人':'Niseko village: watch for people','定山渓':'Jozankei','二世谷':'Niseko'});
queueMicrotask(()=>{if(LEVELS.some(l=>l.key===NIS_KEY))return;const lv=nisRoute();LEVELS.push(lv);
 try{const R=U13_REG.find(r=>r.k==='hok');if(R&&!R.keys.includes(NIS_KEY))R.keys.splice(R.keys.indexOf('biei')+1,0,NIS_KEY);if(!U13_ROUTE.some(r=>r[0]===NIS_KEY))U13_ROUTE.push([NIS_KEY,[[141.65,42.78],[141.33,42.96],[141.10,42.86],[140.94,42.80],[140.69,42.85]],'新千歲']);}catch(e){nisLog(e,'map');}
 try{if(window.__dojo)window.__dojo.nis={NIS,E:NIS_E,H:nisH,blast:nisBlast,card:nisCard,V:NIS_V};}catch(e){}
 try{if(state==='menu'&&typeof renderLevels==='function')renderLevels();}catch(e){}});
/* ===== [1.8-NIS] end ===== */
