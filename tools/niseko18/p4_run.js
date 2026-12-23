/* ---------- NPC：對向大貨車（雪煙）、走在路邊的滑雪客、斑馬線行人（v19 的 ky1／ky2）、停車場的車 ---------- */
// 走在路邊的人：[id, 起點 s, 離路中心 d, 方向, 走的範圍]
const NIS_ST=[['pn6',1627.5,24.2,1],['pn7',1628.9,24.6,-1],['pn8',1652,24.4,-1],['pn9',3773.6,-9.1,1],['pn0',3774.9,-9.4,-1]];   // 峠頂門口、接駁巴士站牌後面（院子裡，車子開進開口也碰不到）站著的人
const NIS_WK=[['pn1',3706,2.62,1,3700,3790],['pn2',3708.4,2.95,1,3702,3792],['pn3',3836,2.7,-1,3810,3842],['pn4',3872,-2.75,-1,3800,3880],['pn5',3874.5,-2.95,-1,3802,3882]];
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!nisIs(lv))return o;
 o.push({id:'nt1',kind:'truck',s:0,d:-1.45,dir:-1,v:0,ph:'wait',hide:1});
 o.push({id:'nb1',kind:'bus',s:0,d:-1.5,dir:-1,v:0,ph:'wait',hide:1});
 for(const w of NIS_WK)o.push({id:w[0],kind:'ped',along:1,s:w[1],d:w[2],dir:w[3],v:0,ph:'wait',hide:1});
 for(const w of NIS_ST)o.push({id:w[0],kind:'ped',along:1,s:w[1],d:w[2],dir:w[3],v:0,ph:'stand',hide:0});
 o.push({id:'nk1',kind:'car',s:1622,d:18.2,dir:1,v:0,park:1,hide:1},{id:'nk2',kind:'car',s:1661,d:18.2,dir:-1,v:0,park:1,hide:1});return o;};}
{const _p=visNpcPose;visNpcPose=function(n){if(!n.along)return _p(n);const p=posAt(n.s,n.d);if(n.ph==='stand'&&n.gy==null)n.gy=Math.max(0,sngNewH(n.d>0?1:-1,n.s,Math.abs(n.d))-p.y);return{x:p.x,y:p.y+(n.gy||0),z:p.z,h:p.h+(n.dir<0?Math.PI:0)};};}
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
 let near=99;for(let i=0;i<NIS_WK.length;i++){const w=NIS_WK[i],n=N[w[0]];if(!n)continue;const far=Math.abs(n.s-c.s);n.hide=far>170?1:0;if(far<95&&n.ph==='wait')n.ph='walk';
  if(n.ph==='walk'){n.v=1.15;n.s+=n.dir*n.v*dt;if(n.dir>0&&n.s>w[5]||n.dir<0&&n.s<w[4]){n.ph='done';n.v=0;}}
  if(rear<n.s+.5&&front>n.s-.5&&n.d>0){const g=n.d-c.d-lwHalf()-.3;near=Math.min(near,g);if(kmh>26||g<.35)st.wkBad=1;}}
 if(near<98){st.wkMin=Math.min(st.wkMin==null?9:st.wkMin,near);if(st.wkBad&&!st.wkNow){st.wkNow=1;st.wkNear=(st.wkNear||0)+1;coach('離行人太近：放慢，往中線讓一點','danger',2,4);}}else{st.wkNow=0;st.wkBad=0;}
 if(nisIn(E.VIL,c.s)&&c.s>E.VIL[0]+20)st.vilMax=Math.max(st.vilMax||0,kmh);
 if(!st.vilSaid&&front>3672){st.vilSaid=1;coach('滑雪客走在車道上：放慢到 20，隔開一點過','warn',3,4);}
 if(!st.yoSaid&&c.s>3085){st.yoSaid=1;coach('羊蹄山！這一段路很直，慢慢開','info',3,3);}
 nisBusTick(st,c,dt,N.nb1,N,front,rear);nisFoxTick(st,c,dt,front);
 // 度假村停車格：停住就算到（偏一點也算）；開過頭提醒倒回來
 {const S=E.SLOT,hd=Math.abs(wrapA(c.psi-posAt(clamp(c.s,0,totalLen),0).h));if(!st.slSaid&&c.s>E.LOT2[0]-34){st.slSaid=1;coach('左邊黃框就是你的停車格：慢慢開進去停住','info',3.6,4);}
  if(Math.abs(c.s-S.s)<3.4&&Math.abs(c.d-S.d)<1.8&&hd<.6&&kmh<1.2){st.inT=(st.inT||0)+dt;if(st.inT>.5){st.parked=1;gameRecEv('trig','停進度假村停車格');}}else st.inT=0;
  if(!st.slBack&&c.s>S.s+7){st.slBack=1;coach('開過頭了：停下來，換 R 慢慢倒回黃框','warn',3.4,4);}}
 // 峠頂休息（可以不停）
 const inLot=c.d>6.5&&nisIn([1600,1680],c.s);if(inLot&&!st.rest&&kmh<1){st.rT=(st.rT||0)+dt;if(st.rT>1.2&&!guide.demo&&!guide.quiet){st.rest=1;nisCard('rest');VISW.carK=0;}}else if(!inLot)st.rT=0;
 return null;}
function lwHalf(){return car.userData.dims.wid/2;}
/* 接駁巴士：你快追上走在車道上的人時，對向來一台巴士——路只夠一個人過，先跟在人後面等它過 */
function nisBusTick(st,c,dt,b,N,front,rear){if(!b)return;const E=NIS_E;if(b.ph==='wait'){const w=N.pn1,w2=N.pn2,a=w&&w2?Math.min(w.s,w2.s):0;if(c.s>E.VIL[0]+150&&(!w||c.s>w.s)){b.ph='gone';return;}
  if(w&&w.ph==='walk'&&c.s>E.VIL[0]&&a-front<30&&a>front){b.ph='go';b.hide=0;b.s=c.s+92;b.v=24/KMH;b.lv=0;}return;}
 if(b.ph!=='go')return;const gap=b.s-5.5-front,in0=c.d-lwHalf()<-.1,x=c.s-b.s;   // in0：你的車壓過中線、擋在巴士前面
 if(!st.bmSaid&&gap<70){st.bmSaid=1;coach('接駁巴士來了：先跟在行人後面，等它過再繞','warn',3.2,4);}
 const tgt=in0&&gap>-10&&gap<26?clamp((gap-5)*.35,0,24/KMH):24/KMH;b.v+=clamp(tgt-b.v,-3.4*dt,1.4*dt);b.s-=b.v*dt;
 if(in0&&gap>-10&&gap<24&&!st.bmBad){st.bmBad=1;coach('巴士過不來：退回自己的車道，讓它先過','danger',2.6,5);}
 if(x>8&&!st.bmN){st.bmN=1;if(!st.bmBad)coach('巴士過了 ✓ 對向沒車，現在慢慢繞過行人','info',2.8,4);}
 if(x>70||b.s<E.VIL[0]-60){b.ph='gone';b.hide=1;}}
/* 北狐：大約一半的機會出現，地點和動作每次不一樣（在前面很遠的地方過馬路、或蹲在雪牆上看你）；不會朝車子跑 */
const NIS_FXS=[[870,1],[2470,1],[2610,-1],[2680,1],[3095,-1],[3190,1],[3330,-1],[3420,1],[3560,-1]];
function nisFoxOff(){if(NIS.fox){try{g23Rm(NIS.fox.id);}catch(e){}NIS.fox=null;}}
// 狐狸腳下的高度：出現時先量好一排（離路 −8～8 m、每 0.4 m），之後每幀只查表
function nisFoxH(s){const H=new Float32Array(41);for(let i=0;i<41;i++){const d=-8+i*.4,ad=Math.abs(d),y=posAt(s,d).y;H[i]=ad<3.7?y:lerp(y,sngNewH(d>0?1:-1,s,ad),clamp((ad-3.7)/.6,0,1));}return H;}
function nisFoxY(d){const H=NIS.fox.H,u=clamp((d+8)/.4,0,39.999),i=u|0;return H[i]+(H[i+1]-H[i])*(u-i);}
function nisFoxTick(st,c,dt,front){if(guide.quiet)return;let f=st.fx;if(!f){const r=Math.random(),F=NIS.foxForce,q=NIS_FXS[Math.floor(Math.random()*NIS_FXS.length)];f=st.fx={m:F?F[0]:r<.45?0:r<.78?1:2,s:F?F[1]:q[0],sd:q[1],ph:0,t:0,d:0};f.d=f.sd*5.4;nisFoxOff();
  if(f.m){const id=g23Spawn('animal','fox',{visible:false});if(id<0)f.m=0;else{const e=G23.ents.get(id);NIS.fox={id,obj:e.obj,H:nisFoxH(f.s)};}}}
 if(!f.m||f.ph===3||!NIS.fox)return;const D=f.s-front;let an='idle',h=0;f.t+=dt;
 if(f.ph===0){if(D<-20){f.ph=3;return;}if(D>(f.m===1?Math.max(58,c.speed*4.4):110))return;if(f.m===1&&D<48){f.ph=3;return;}f.ph=1;f.t=0;}
 const p=posAt(f.s,0);
 if(f.m===1){const v=f.d*f.sd<-3.6?2.2:4.2;f.d-=f.sd*v*dt;an=v>3?'run':'walk';h=p.h-f.sd*Math.PI/2;if(!st.fxSaid){st.fxSaid=1;coach('北狐過馬路！輕輕放慢，不要急轉方向盤','info',2.6,4);}if(f.d*f.sd<-7.6)f.ph=3;}
 else{if(f.ph===1&&(D<9||f.t>30)){f.ph=2;f.t=0;}if(f.ph===2){f.d+=f.sd*2.4*dt;an='run';h=p.h+f.sd*Math.PI/2;if(Math.abs(f.d)>9.5)f.ph=3;}else{h=Math.atan2(c.x-posAt(f.s,f.d).x,c.z-posAt(f.s,f.d).z);if(!st.fxSaid&&D<38){st.fxSaid=1;coach('雪牆上有一隻北狐在看你','info',2.4,2);}}}
 const q=posAt(f.s,f.d);g23Upd(NIS.fox.id,{x:q.x,y:nisFoxY(f.d),z:q.z,h,anim:an,dt,visible:f.ph!==3});
 if(f.m===1&&!f.hit&&Math.abs(f.d)<3.2&&state==='run'&&gameNpcHit(null,.36,.14,q.x,q.z,h)){f.hit=1;g23Viol('animal23','撞到狐狸','看到動物就先放慢；小動物衝出來時穩住方向盤煞車，不要猛打方向盤衝出路面');}}
// 大車過去之後 x 公尺，雪煙多濃（0～1）
function nisBlast(x){return x<0?0:clamp(x/7,0,1)*clamp((44-x)/26,0,1);}
{const _t=v19Tick;v19Tick=function(lv,st,c,dt){if(!nisIs(lv))return _t(lv,st,c,dt);const T=lv.tunnel;lv.tunnel=null;let r;try{r=_t(lv,st,c,dt);}finally{lv.tunnel=T;}if(st.pend)return r;try{nisTick(lv,st,c,dt);}catch(e){nisLog(e,'tick');}return st.parked?{done:true}:r;};}
function nisOncOk(s){const n=nisNpc(L._st).nt1;return !(n&&(n.ph==='go'||n.ph==='wait'&&s>NIS_E.TRK-420)||s>3420);}
function nisLeadOk(s){return !(s>1380&&s<1800||s>3380);}

{const _s=spawnOncoming;spawnOncoming=function(t,c){return nisIs(L)&&!nisOncOk(c.s)?false:_s(t,c);};}   // 大貨車那一段、聚落裡不放對向車
{const _s=spawnLead;spawnLead=function(t,c){return nisIs(L)&&!nisLeadOk(c.s)?false:_s(t,c);};}
// 大貨車現在在哪裡：平常看 NPC；重播時看畫面上那台車（重播只還原物件的位置）
const NIS_TR={go:false,s:0,d:-1.45,v:0};
function nisTruck(){const q=NIS_TR,n=nisNpc(L._st).nt1,o=VIS3.objs&&VIS3.objs.nt1;q.go=false;if(GR.on){if(o&&o.visible){const l=locate(o.position.x,o.position.z,clamp(Math.round(sim.s),0,pts.length-1));q.go=true;q.s=l.s;q.d=l.d;q.v=44/KMH;}}else if(n&&n.ph==='go'){q.go=true;q.s=n.s;q.d=n.d;q.v=n.v;}return q;}
{const _ro=gameRepObjs;gameRepObjs=function(){const a=_ro.apply(this,arguments);if(nisIs(L)){for(const k in VIS3.objs)a.push(VIS3.objs[k]);if(NIS.fox)a.push(NIS.fox.obj);}return a;};}   // 重播也要看得到大貨車、巴士、行人、狐狸
{const _v=visLvPose;visLvPose=function(){if(GR.on&&nisIs(L))return;return _v.apply(this,arguments);};}
{const _r=g23RouteEv;g23RouteEv=function(lv){if(!nisIs(lv))return _r.apply(this,arguments);const s0=lv.signs,a=_r.apply(this,arguments);lv.signs=s0;return a.filter(e=>e.k!=='animal'&&!NIS_BUSY.some(b=>e.s>b[0]&&e.s<b[1]));};}   // 隨機事件避開這一關自己的重點段落；動物用自己的北狐
const NIS_BUSY=[[250,760],[1180,1720],[1980,2430],[2700,3060],[3560,4200]];
/* 教練示範 */
{const _c=v19Coach;v19Coach=function(r,lv){if(!nisIs(lv))return _c(r,lv);const T=lv.tunnel;lv.tunnel=null;let o;try{o=_c(r,lv);}finally{lv.tunnel=T;}
 try{const c=sim,st=lv._st||{},N=nisNpc(st),E=NIS_E,front=c.s+carCorners()[0];let cap=1e9,say=null,ln=null;const t=N.nt1;
  const to=(D,v,why)=>{const a=Math.sqrt(v*v+2*.9*Math.max(D,0));if(a<cap){cap=a;say=why;}};
  if(front<E.ICE[1])to(E.SHL[1]-10-front,28/KMH,'出口外面會結冰：在棚裡先慢下來');
  if(t&&t.ph==='go'){const x=c.s-t.s;if(x<46&&x>-120){to(-x-45,32/KMH,'對向大貨車：鬆油門、靠左、握直');ln=1.75;}}
  const b=N.nb1,wait=b&&b.ph==='go'&&b.s+6>c.s;if(wait)for(let i=0;i<2;i++){const n=N[NIS_WK[i][0]],D=n?n.s-front:-9;if(D>0&&D<60)to(D-6.5,1.1,'接駁巴士來了：先跟在行人後面，等它過');}
  for(let i=0;i<NIS_WK.length;i++){const n=N[NIS_WK[i][0]];if(!n||n.hide||n.d<0)continue;const D=n.s-front;if(D>-7&&D<60){to(D-9,19/KMH,'路邊有人走：放慢，往中線讓一點');if(D<26&&!wait)ln=.35;}}
  const S=E.SLOT;if(c.s>S.s-46){to(S.s-.2-c.s,0,'左邊黃框：慢慢開進去停住');if(c.s>S.s-30)ln=0;}
  if(ln!=null){const look=c.s>S.s-30?4.5+Math.max(c.u,0)*.5:6+Math.max(c.u,0)*.7,ls=Math.min(c.s+look,totalLen-1);if(c.s>S.s-30){const k=clamp((ls-(S.s-22))/16,0,1);ln=1.5+(S.d-1.5)*k*k*(3-2*k);}const a=posAt(ls,ln),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);o.steer=clamp(ang*2.2+(c.speed>4?c.beta*2.5:0),-1,1);}
  if(cap<.35&&c.s>S.s-3&&c.speed<1.2){o.thr=0;o.brk=.5;}else if(cap<1e8){const e=c.speed-cap;if(e>.25){o.thr=0;o.brk=Math.max(o.brk,clamp(e*.3,.08,.7));}else if(e>-.3)o.thr=Math.min(o.thr,.04);if(say&&cap<c.speed+.5)guide.say=say;}
 }catch(e){nisLog(e,'coach');}return o;};}
const NIS_FAIL={truck:['你和對向的大貨車撞上了。','大貨車後面的雪煙會讓你一兩秒看不到路：看到它就先鬆油門、靠左，看不見時方向盤保持不動。'],ped:['你撞到了走在路邊的行人。','聚落裡雪牆佔掉了路邊，人只能走在車道上：放慢到 20，對向沒車時往中線讓開再過。'],bus:['你和接駁巴士撞上了。','聚落的路被雪牆擠窄了：對向有巴士時先跟在行人後面，等它過去再往中線繞。'],park:['你擦撞了停車場裡的車。','停車場的雪被壓得很滑，慢慢開、慢慢轉。']};
{const _f=v19Fail;v19Fail=function(kind){if(nisIs(L)&&NIS_FAIL[kind])return NIS_FAIL[kind];return _f(kind);};}
/* ---------- 每幀：天氣照位置變化、覆道／防雪棚的明暗、雪煙、放晴、傍晚的光 ---------- */
const _nisA=new THREE.Color(),_nisB=new THREE.Color();
function nisState(){const lv=L,st=lv._st||{},s=clamp(sim.s-(VIEW.cockpit?0:5.5),0,totalLen),E=NIS_E;let w=nisKn(NIS_WX,s);if(st.rest&&s>1780&&s<2060)w*=.5;
 NIS.wx=w;NIS.sun=nisKn(NIS_SUN,s);NIS.warm=nisKn(NIS_WARM,s);NIS.gal=clamp((s-E.GAL[0])/8,0,1)*clamp((E.GAL[1]-s)/8,0,1);NIS.tin=clamp((s-E.SHL[0])/8,0,1)*clamp((E.SHL[1]-s)/4,0,1);NIS.wxV=w*(1-Math.max(NIS.gal*.98,NIS.tin));
 const t=nisTruck();NIS.blast=t.go?nisBlast(s-t.s):0;}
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
function nisPuff(dt){const Q=NIS.puff;if(!Q)return;const U=NIS.mat.puff.uniforms;Q.t+=dt;U.t.value=Q.t;U.px.value=renderer.domElement.height*.62;if(NIS.smoke){const V=NIS.mat.smoke.uniforms;V.t.value=Q.t;V.px.value=U.px.value;V.far.value=Math.min(320,camera.far);NIS.smoke.visible=NIS.wx<.9;}U.col.value.copy(scene.fog.color).lerp(_nisB.setRGB(.95,.97,1),.6);
 const t=nisTruck(),go=t.go;if(go)Q.last=Q.t;Q.m.visible=Q.last!=null&&Q.t-Q.last<2.6;
 if(!go||state!=='run'&&!GR.on)return;Q.acc+=dt;const P=Q.m.geometry.attributes.position,V=Q.m.geometry.attributes.pv,R=Q.R;let ch=false;while(Q.acc>.026){Q.acc-=.026;const i=Q.i=(Q.i+1)%Q.n,sd=R()<.5?-1:1,p=posAt(clamp(t.s+3.2+R()*2,0,totalLen),t.d+sd*(1.1+R()*.5)),lx=Math.cos(p.h),lz=-Math.sin(p.h),bk=-t.v*.35;
  P.setXYZ(i,p.x,p.y+.35+R()*1.3,p.z);V.setXYZW(i,lx*sd*(1+R()*1.6)+Math.sin(p.h)*bk,.5+R()*.9,lz*sd*(1+R()*1.6)+Math.cos(p.h)*bk,Q.t);ch=true;}if(ch)P.needsUpdate=V.needsUpdate=true;}
const _nisM=new THREE.Matrix4(),_nisQ=new THREE.Quaternion(),_nisE=new THREE.Euler(0,0,0,'YXZ'),_nisS=new THREE.Vector3(1,1,1),_nisP=new THREE.Vector3();
function nisSkis(){const im=NIS.skis;if(!im)return;let n=0;const a=L._st&&L._st.npc;if(a)for(let i=0;i<a.length;i++){const q=a[i];if(!q.along||q.hide||q.ph==='stand')continue;const o=VIS3.objs[q.id];if(!o||GR.on&&!o.visible)continue;const p=o.position,h=o.rotation.y;_nisE.set(-.42,h+.06,0);_nisQ.setFromEuler(_nisE);_nisP.set(p.x+Math.cos(h)*.19-Math.sin(h)*.12,p.y+1.56,p.z-Math.sin(h)*.19-Math.cos(h)*.12);im.setMatrixAt(n++,_nisM.compose(_nisP,_nisQ,_nisS));}if(im.count!==n||n){im.count=n;im.instanceMatrix.needsUpdate=true;}}
