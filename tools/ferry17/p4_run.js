/* ---------- 狀態（L._st.fy，純資料） ----------
   ph：q 排隊 → w 等上船 → up 上坡 → deck 甲板 → park 停好步驟 → sail 航行 → wake 回車上 → off 等前車、開下船 → down 下坡 → out 出港 */
const fyOn=()=>!!(L&&L.fy17&&FYW.root&&world&&FYW.root.parent===world);
const fyQ=()=>L&&L._st&&L._st.fy;
const FY_AFT={wake:1,off:1,down:1,out:1};
/* dn＝停好後做完的步驟；lr＝左右手勢沒跟著靠的次數 */
function fyNew(){let f=63.3;const q=[],D3=FYW.cv.map(o=>o.userData.dims);for(let i=0;i<3;i++){const D=D3[i];q.push({s:+(f-D.front).toFixed(3),v:0,f:D.front,r:D.rear,go:0,pk:0,on:1,st:0});f-=D.len+1.7;}
 let r=FYS.door+FY_SLOT;for(let i=2;i>=0;i--){q[i].pk=r+q[i].r;r+=q[i].f+q[i].r+.55;}q.push({s:5.4,v:0,f:D3[3].front,r:D3[3].rear,go:1,pk:0,on:1,st:0});
 return{ph:'q',t0:0,w:0,q,gi:-1,g:'',gt:-9,pe:null,rt:[],need:null,gn:0,early:0,ef:0,wg:0,rs:0,rh:0,rx:0,rb:0,miss:0,dk:0,re:0,lr:0,vm:0,pk:0,dn:[],pm:0,pt:0,ch:0,bn:0,bt:-9,sl:0,slT:0,sv:0,ls:0,ln:0,said:{},gap:99,ff:0};}
function fySay(Q,k,txt,kind,hold,every){if(guide.quiet)return;const t=stats.t;if(Q.said[k]!=null&&(!every||t-Q.said[k]<every))return;Q.said[k]=t;if(guide.demo){guide.say=txt;return;}coach(txt,kind||'info',hold||2.6,kind==='warn'?4:3);}
// 手勢：換手勢、記時間（量反應）、哨音
function fyGes(Q,i,g){if(Q.gi===i&&Q.g===g)return;Q.gi=i;Q.g=g;Q.gt=stats.t;if(g==='come'||g==='stop'||g==='right'||g==='left'){Q.gn++;Q.need=(g==='come'&&sim.speed>.2)||(g==='stop'&&sim.speed<.2)?null:{g,t:stats.t};}else Q.need=null;if(!guide.quiet)fyWhistle(g);}
function fyReact(Q,c){const N=Q.need;if(!N)return;const t=stats.t-N.t;const ok=N.g==='come'?c.speed>.25:N.g==='stop'?(c.brk>.08||c.speed<.1):N.g==='right'?c.steer<-.05:c.steer>.05;
 if(ok){Q.need=null;Q.rt.push(+Math.max(.05,t).toFixed(2));if(!guide.quiet&&!guide.demo&&t<1.1&&t>.12)fyToast(fyF(FY_SAY.nice,[t.toFixed(1)]),'nice');}else if(t>5)Q.need=null;}
/* ---------- 車列：照順序走、停在自己的格子、跟著前車 ---------- */
function fyCvTick(Q,c,dt,rb){const aft=!!FY_AFT[Q.ph];for(let i=0;i<4;i++){const q=Q.q[i];if(!q.on)continue;let tgt;
  if(i<3){if(!q.go){q.v=Math.max(0,q.v-2*dt);q.s+=q.v*dt;continue;}tgt=aft?9999:q.pk+q.f;if(aft&&!q.st){tgt=343.5;if(q.s+q.f>343.2&&q.v<.15){q.wt=(q.wt||0)+dt;if(q.wt>.7)q.st=1;}}
   if(i>0&&Q.q[i-1].on)tgt=Math.min(tgt,Q.q[i-1].s-Q.q[i-1].r-(aft?2.5:.5));}
  else{   // 後車：離遠一點，不擋追車鏡頭
   const gp=c.s>186&&c.s<285?6.3:8.8;tgt=rb-gp;if(Q.ph==='sail')tgt=Math.max(tgt,q.s+q.f);if(q.s>318)tgt=0;}
  const fr=q.s+q.f,ds=tgt-fr,vm=q.s<136?5.4:q.s<184?3.3:q.s<290?(aft?2.9:2.7):q.s<322?3.2:5.2,want=ds<=.02?0:Math.min(vm,Math.sqrt(2*1.05*ds));q.v+=clamp(want-q.v,-3*dt,1.15*dt);if(q.v<.01&&ds<.05)q.v=0;q.s+=Math.max(0,q.v)*dt;
  if(i<3&&aft&&q.s>FYS.tot-8)q.on=0;}}
/* ---------- 每個物理幀 ---------- */
function fyTick(lv,st,c,dt){if(!FYW.root)return null;const Q=st.fy||(st.fy=fyNew()),t=stats.t,A=fyL(),cc=carCorners(),fb=c.s+cc[0],rb=c.s-cc[1],kmh=c.speed*KMH,auto=guide.quiet||guide.demo;
 fyCvTick(Q,c,dt,rb);fyReact(Q,c);const lead=Q.q[2],gap=Q.gap=lead.on?lead.s-lead.r-fb:99,zf=fb-FYS.door,side=A.L<0?'right':'left';
 if(Q.ph==='q'){fySay(Q,'q0',fyZ(FY_SAY.q0,[A.lane]),'info',4);if(kmh<.7&&gap<4.6&&gap>.2){Q.w+=dt;if(Q.w>.7){Q.ph='w';Q.t0=t;Q.w=0;fySay(Q,'q1',FY_SAY.q1,'info',2.2);if(!auto)fySnd('off');}}else{Q.w=0;if(kmh<.5&&gap>=4.6&&t>5)fySay(Q,'far',FY_SAY.far,'warn',2.4,6);}}
 else if(Q.ph==='w'){const d=t-Q.t0;if(d>1.3&&!Q.said.q2){fySay(Q,'q2',FY_SAY.q2,'info',3.2);if(!auto)fyVoice(FY_JP.board);}for(let i=0;i<3;i++)if(d>2.2+i*1.25)Q.q[i].go=1;
  if(d>6.2&&!Q.wg){Q.wg=1;fyGes(Q,0,'come');fySay(Q,'q3',FY_SAY.q3,'info',2.2);if(!auto)fySnd('on');}
  if(!Q.wg&&!Q.ef&&kmh>1.4){Q.ef=1;Q.early++;fySay(Q,'e'+Q.early,FY_SAY.early,'warn',2.6);}
  if(Q.wg&&c.s>FYS.stop-12||c.s>FYS.b1){Q.ph='up';Q.ef=0;if(!Q.wg){for(let i=0;i<3;i++)Q.q[i].go=1;}Q.wg=0;}}
 else if(Q.ph==='up'){if(fb>FYS.b1-4)fySay(Q,'road',FY_SAY.road,'info',3.4);if(fb>134)fySay(Q,'ramp',FY_SAY.ramp,'info',2.6);
  if(!Q.rs&&fb>151.5){Q.rs=1;Q.rh=0;fyGes(Q,1,'stop');fySay(Q,'rs',FY_SAY.rStop,'warn',2.4);}
  else if(Q.rs===1){if(kmh<.4){Q.rh+=dt;if(Q.rh>.5)fySay(Q,'rh',FY_SAY.rHold,'info',1.6);if(Q.rh>2.1){Q.rs=2;Q.rx=c.s;Q.rok=1;fyGes(Q,1,'come');fySay(Q,'rg',FY_SAY.rGo,'info',2.4);}}
   else if(fb>160.6){Q.rs=3;Q.miss++;Q.need=null;fyGes(Q,1,'come');fySay(Q,'rm',FY_SAY.rMiss,'warn',3);}}
  else if(Q.rs===2){Q.rb=Math.max(Q.rb,Q.rx-c.s);if(c.s>Q.rx+2.2){Q.rs=3;if(Q.rb<.35&&!auto)fyToast(fyT(FY_SAY.rNice),'nice');}}
  if(zf>-1){Q.ph='deck';Q.dk=0;}}
 else if(Q.ph==='deck'){Q.vm=Math.max(Q.vm,kmh);if(kmh>5.6)Q.ff+=dt;else Q.ff=0;if(Q.ff>1.2)fySay(Q,'fast',FY_SAY.fast,'warn',2,7);
  if(Q.dk===0&&zf>2.5){Q.dk=1;fyGes(Q,2,side);fySay(Q,'dr',side==='right'?FY_SAY.deckR:FY_SAY.deckL,'info',2.8);}
  else if(Q.dk===1){if((Math.abs(c.d-A.L)<.45&&zf>13)||zf>23){if(Math.abs(c.d-A.L)>=.45){Q.lr++;fySay(Q,'lr',fyZ(FY_SAY.side,[FY_G[side].jp]),'warn',2.8);}Q.dk=2;fyGes(Q,3,'come');fySay(Q,'dg',FY_SAY.deckGo,'info',2);}}
  else if(Q.dk===2){const e=c.d-A.L,wd=e>.4?'right':e<-.4?'left':Math.abs(e)<.2?'come':Q.g;if(wd!==Q.g&&gap>12&&t-Q.gt>.8){fyGes(Q,3,wd);Q.gn--;}   // 偏了：誘導員馬上比左／右修正
   if(gap<9.5){Q.dk=3;fyGes(Q,3,'slow');fySay(Q,'ds',FY_SAY.deckSlow,'info',1.8);}}
  if(Q.dk===3){const tr=FY_GAP+Math.max(0,c.u)*.6+c.u*c.u/3.2;if(gap<=Math.max(1.1,tr)){Q.dk=4;Q.w=0;fyGes(Q,3,'stop');}else if(kmh<.3){Q.w+=dt;if(Q.w>2.2){Q.w=0;fySay(Q,'more',FY_SAY.more,'info',1.6,3);}}}
  if(Q.dk===4){if(gap<.38&&kmh>.4)fySay(Q,'close',FY_SAY.close,'warn',1.2,1.6);if(kmh<.3){Q.w+=dt;if(Q.w>.55){if(gap>2.3){Q.dk=2;Q.re++;Q.g='';fyGes(Q,3,'come');Q.gn--;fySay(Q,'more',FY_SAY.more,'info',1.6,1);}
     else{Q.pe=+Math.abs(gap-FY_GAP).toFixed(2);Q.pd=+Math.abs(c.d-A.L).toFixed(2);Q.ph='park';Q.t0=t;Q.pt=0;fyGes(Q,3,'ok');if(!auto){const cm=Math.round(Q.pe*100);fyToast(fyF(cm<=30?FY_SAY.perfect:FY_SAY.fine,[cm]),cm<=30?'best':'nice');fySnd(cm<=30?'best':'good');}}}}else Q.w=0;}}
 else if(Q.ph==='park'){const d=t-Q.t0;if(auto){if(Q.pk<5&&d>.8+Q.pk*.7)Q.pk++;}if(Q.pk>=5&&!Q.ch){Q.ch=t;if(!auto){fySnd('chock');fyVoice(FY_JP.brake);}}if(Q.ch&&t-Q.ch>(auto?1:1.7)){Q.ph='sail';Q.t0=t;Q.g='';Q.gi=-1;Q.need=null;}}
 else if(Q.ph==='sail'){const d=t-Q.t0,T=guide.quiet?0:guide.demo?3.4:FY.sailT||10;if(d>=T||Q.sk){Q.ph='wake';Q.t0=t;}}
 else if(Q.ph==='wake'){if((auto&&t-Q.t0>.9)||Q.wk){Q.ph='off';Q.t0=t;Q.wg=0;Q.ef=0;for(let i=0;i<3;i++){Q.q[i].go=0;Q.q[i].st=0;}Q.ch=0;fyGes(Q,3,'stop');Q.need=null;Q.gn--;fySay(Q,'o0',FY_SAY.off0,'info',2.6);if(!auto)fyVoice(FY_JP.off);}}
 else if(Q.ph==='off'){const d=t-Q.t0;Q.vm=Math.max(Q.vm,c.s<FYS.stern?kmh:0);if(c.s<FYS.stern&&kmh>5.6)Q.ff+=dt;else Q.ff=0;if(Q.ff>2.4)fySay(Q,'fast2',FY_SAY.fast,'warn',2,9);
  for(let i=0;i<3;i++)if(d>1.2+i*1.5)Q.q[i].go=1;
  if(!Q.wg){if(Q.q[2].s>Q.q[2].pk+3.2||!Q.q[2].on){Q.wg=1;fyGes(Q,3,'come');fySay(Q,'o1',FY_SAY.q3,'info',2);}else if(!Q.ef&&kmh>1.4){Q.ef=1;Q.early++;fySay(Q,'e2'+Q.early,FY_SAY.early,'warn',2.6);}}
  if(zf>66&&zf<112){if(!Q.ox){Q.ox=1;fyGes(Q,4,side==='right'?'left':'right');fySay(Q,'oc',FY_SAY.offC,'info',2.6);}else if(Q.ox===1&&(Math.abs(c.d)<.8||zf>101)){if(Math.abs(c.d)>=.8)Q.lr++;Q.ox=2;fyGes(Q,4,'come');Q.gn--;Q.need=null;}}
  if(c.s>FYS.trans){Q.ph='down';Q.g='';Q.gi=-1;Q.need=null;fySay(Q,'dn',FY_SAY.down,'info',2.4);}}
 else if(Q.ph==='down'){if(c.s>FYS.rb-1){Q.ph='out';fySay(Q,'out',FY_SAY.out,'info',4);}}
 else if(Q.ph==='out'){if(!Q.sl&&fb>340.2&&fb<FYS.line+.7&&kmh<.6){Q.slT+=dt;if(Q.slT>.35)Q.sl=1;}if(!Q.sl&&!Q.sv&&fb>FYS.line+1){Q.sv=1;fySay(Q,'lv',FY_SAY.lineV,'warn',3);}
  if(fb>FYS.line-2&&(Q.sl||Q.sv))fySay(Q,'lf',FY_SAY.left,'info',3);if(c.s>372&&c.s<398){Q.ls+=c.d*dt;Q.ln+=dt;if(c.s>390&&Q.ln>0&&Q.ls/Q.ln>.2&&!auto&&!Q.said.lok){Q.said.lok=1;fyToast(fyT(FY_SAY.leftOk),'nice');}}
  if(c.s>=FYS.fin)return{done:true};}
 return null;}
/* ---------- 碰撞：自己登記的盒子＋誘導員（在 n5Frame 之後；車列由 N5 處理，這裡只記擦撞） ---------- */
// 風吹雪、雪牆揚雪：港口和船上沒有雪
{const _p=visPuffUpdate;visPuffUpdate=function(dt,wk,wx,wz,no){return _p(dt,wk,wx,wz,no||!!(L&&L.fy17));};}
// 排隊、甲板上前車只有一公尺：頭燈調弱，不要把前車照成全白
{const _h=visHeadlight;visHeadlight=function(P){const r=_h.apply(this,arguments);if(L&&L.fy17)visHL.intensity*=lerp(.4,.12,FY.k||0);return r;};}
// 路肩以外預設是雪地：港口、甲板整片都是乾的路面
{const _s=surfAt;surfAt=function(){return L&&L.fy17?'dry':_s.apply(this,arguments);};}
const fyLive=()=>state==='run'&&!guide.quiet&&!tut&&!GR.on;
function fyBump(Q,kind,vn,o){const c=sim,t=stats.t,kmh=vn*KMH;if(guide.demo||(L._st&&L._st.pend))return;if(kmh>=20){gameRecEv('hit',FY_FAIL.hard);pendFail(FY_FAIL.hard,FY_FAIL.hardL.slice());return;}
 const fresh=t-Q.bt>1.5;Q.bt=t;if(!fresh)return;Q.bn++;c.hitVn=Math.max(c.hitVn,Math.max(1.05,vn));c.hitKind='car';if(o){c.hitX=o.px;c.hitZ=o.pz;c.hitY=c.y+.6;}
 coach(kind==='car'?FY_SAY.bumpCar:FY_SAY.bumpWall,'danger',2,5);try{gameRecEv('hit',kind==='car'?FY_FAIL.bumpC:FY_FAIL.bumpW);gameHaptic('warn');}catch(e){}}
function fyHits(){if(!fyOn()||!fyLive())return;const Q=fyQ();if(!Q||FY.cineOn)return;const c=sim,aft=!!FY_AFT[Q.ph],k0=Math.floor((c.s-7)/10),k1=Math.floor((c.s+7)/10);FY.fid=(FY.fid||0)+1;let hit=null;
 for(let k=k0;k<=k1;k++){const a=FYW.cb.get(k);if(!a)continue;for(const B of a){if(B._f===FY.fid)continue;B._f=FY.fid;if(B.ph&&(B.ph==='b')!==aft)continue;const dx=B.x-c.x,dz=B.z-c.z,r=B.r+3.2;if(dx*dx+dz*dz>r*r)continue;
   const h=n5Solve(B,Infinity,0,0,.1);if(h&&(!hit||h.vn>hit.vn)){hit=h;hit.k=B.k;}}}
 if(hit&&hit.vn>.08){n5Mark(hit,'static');FY.lastHit={t:stats.t,k:hit.k,vn:hit.vn};fyBump(Q,hit.k,hit.vn,hit);}
 // 車列（newCar）：N5 已經擋住，這裡記一次擦撞
 const A=playerOBB();for(let i=0;i<4;i++){const o=FYW.cv[i],q=Q.q[i];if(!q.on)continue;const dx=o.position.x-c.x,dz=o.position.z-c.z;if(dx*dx+dz*dz>90)continue;const B=n5CarOBB(o,o.position.x,o.position.z,o.rotation.y);B.hl+=.02;B.hw+=.02;const h=obbHit(A,B);if(h){const[vx,vz]=playerVW(),e=posAt(q.s,0).h,vn=Math.max(0,-((vx-Math.sin(e)*q.v)*h.nx+(vz-Math.cos(e)*q.v)*h.nz));if(vn>.05||c.speed>.3)fyBump(Q,'car',vn,{px:(o.position.x+c.x)/2,pz:(o.position.z+c.z)/2});}}
 // 誘導員
 for(const m of FYW.mk){if(!m.visible)continue;const dx=m.position.x-c.x,dz=m.position.z-c.z;if(dx*dx+dz*dz>36)continue;const B=mkOBB(m.position.x,m.position.z,c.psi,.26,.26),h=obbHit(A,B);if(!h)continue;
  if(guide.demo){continue;}if(!L._st.pend){FY.dim=1;N5.softT=stats.t;fyWhistle('alarm');gameRecEv('fail','碰到誘導員');pendFail(FY_FAIL.crew,FY_FAIL.crewL.slice());}n5Solve(B,Infinity,0,0,0);N5.softT=stats.t;}}
{const _n=n5Frame;n5Frame=function(dt){const r=_n.apply(this,arguments);try{fyHits();}catch(e){fyLog(e,'hits');}return r;};}
{const _b=n5StatBuild;n5StatBuild=function(){if(L&&L.fy17){N5.stat=[];N5.statB=new Map();N5.statW=world;N5.statL=L;N5.statT=stats.t||0;N5.statKids=world?world.children.length:-1;N5.statN=0;return;}return _b.apply(this,arguments);};}

/* ---------- 聲音 ---------- */
function fyWhistle(g){const bus=n5Bus();if(!bus||guide.quiet)return;try{const t=audio.ctx.currentTime+.01,ch=(t0,n,p)=>{for(let i=0;i<n;i++)n5Tone(bus,t0+i*.03,'square',i%2?2960:2720,i%2?2940:2700,p||.035,.036);};
 if(g==='stop')ch(t,30,.045);else if(g==='alarm')for(let k=0;k<4;k++)ch(t+k*.2,5,.05);else if(g==='come'){ch(t,4);ch(t+.24,4);}else if(g==='right'||g==='left'){ch(t,3);ch(t+.16,3);ch(t+.32,3);}else if(g==='slow')ch(t,8,.025);else if(g==='ok'){ch(t,3);ch(t+.18,9);}}catch(e){fyLog(e,'whistle');}}
function fySnd(k){const bus=n5Bus();if(!bus||guide.quiet)return;try{const t=audio.ctx.currentTime+.01;
 if(k==='beep')n5Tone(bus,t,'square',1180,1180,.03,.05);else if(k==='bump'){n5Noise(bus,t,'lowpass',95,0,.34,.004,.16);n5Tone(bus,t,'triangle',150,62,.16,.14);n5Noise(bus,t+.01,'bandpass',900,1.4,.05,.003,.07);}
 else if(k==='off'){n5Tone(bus,t,'triangle',110,40,.1,.45);}else if(k==='on'){n5Tone(bus,t,'sawtooth',55,120,.05,.35);n5Noise(bus,t,'lowpass',260,0,.12,.05,.35);}
 else if(k==='good'){n5Tone(bus,t,'triangle',784,784,.07,.16);n5Tone(bus,t+.12,'triangle',1046,1046,.07,.25);}else if(k==='best'){[784,988,1175,1568].forEach((f,i)=>n5Tone(bus,t+i*.09,'triangle',f,f,.075,.28));}
 else if(k==='p'){n5Noise(bus,t,'bandpass',420,1,.16,.003,.05);n5Tone(bus,t,'triangle',190,120,.07,.07);}else if(k==='hb'){for(let i=0;i<6;i++)n5Noise(bus,t+i*.05,'bandpass',1700+i*110,3,.12,.002,.022);}else if(k==='en')n5Tone(bus,t,'triangle',105,38,.12,.5);
 else if(k==='mi'){n5Tone(bus,t,'sawtooth',210,240,.03,.5);n5Noise(bus,t+.48,'bandpass',800,1,.08,.002,.04);}else if(k==='ba'){n5Noise(bus,t,'lowpass',240,0,.3,.004,.14);}else if(k==='bad')n5Tone(bus,t,'square',190,150,.04,.22);
 else if(k==='chock'){n5Noise(bus,t,'lowpass',300,0,.2,.003,.06);n5Noise(bus,t+.16,'lowpass',300,0,.2,.003,.06);}else if(k==='horn')for(const d of[0,2.1]){n5Tone(bus,t+d,'sawtooth',98,96,.11,1.7);n5Tone(bus,t+d,'sawtooth',123,121,.07,1.7);}}catch(e){fyLog(e,'snd');}}
function fyVoice(jp){try{if(guide.quiet||guide.demo||!audio||!audio.on)return;if(typeof fkSayJa==='function'){fkSayJa(jp);return;}if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(jp);u.lang='ja-JP';u.rate=1;try{u.volume=Math.min(1,fxVol('volSfx'));}catch(e){}speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function fyHum(k){const A=audio;if(!A.ctx||!A.on||!A.buf)return;if(!FY.hum){if(k<=0)return;const bus=n5Bus();if(!bus)return;const s=A.ctx.createBufferSource();s.buffer=A.buf;s.loop=true;const f=A.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=150;const g=A.ctx.createGain();g.gain.value=0;s.connect(f).connect(g).connect(bus);s.start();FY.hum={g,v:0,ctx:A.ctx};}
 const H=FY.hum;if(H.ctx!==A.ctx){FY.hum=null;return;}const w=k*.16;if(Math.abs(H.v-w)>.005){H.v=w;H.g.gain.setTargetAtTime(w,A.ctx.currentTime,.25);}}

/* ---------- 每幀畫面：從狀態推出車列、誘導員、門、輪擋 ---------- */
const FY_JOINT=[149.2,166,181.9,288,304];
// 港口、門、跳板、甲板：依「第幾段＋位置」決定畫哪些（開車、重播共用）
function fyShow(ph,x,cine){const aft=!!FY_AFT[ph],sail=ph==='sail',S=FYW.sh,back=VIEW.cockpit||GR.on||sim.gear==='R';S.V1.visible=!aft&&!sail;S.V0.visible=!S.V1.visible;S.D0.visible=aft||sail;S.D1.visible=!aft;const far=x<96&&!aft,deep=!cine&&x>197&&x<(aft?262:290);S.ext.visible=!deep;
 FYW.A.visible=FYW.RA.visible=!aft&&!sail&&(x<204||back);FYW.B.visible=FYW.RB.visible=aft;FYW.deck.visible=!cine;FYW.deckCars.visible=!far;if(FYW.dkA!==aft){FYW.dkA=aft;for(const m of FYW.deckCars.children)m.geometry.setDrawRange(0,aft?m.userData.n1:Infinity);}}   // 看不到的一側不畫
// 誘導員：面向玩家的車；只有現在負責的那位（gi）比手勢（g）
function fyMen(aft,gi,g,cine,dt){const c=sim;for(let i=0;i<FYW.mk.length;i++){const m=FYW.mk[i],dx=c.x-m.position.x,dz=c.z-m.position.z,D=Math.hypot(dx,dz);m.visible=!cine&&(i===3||(i===4)===aft)&&D<(i===0?70:52)&&c.s<m.userData.s+14;if(!m.visible)continue;
  const pa=posAt(m.userData.s,m.userData.d),ty=(D<.5||c.s>m.userData.s+3)?pa.h+Math.PI:Math.atan2(dx,dz);m.rotation.y+=wrapA(ty-m.rotation.y)*(dt?1-Math.exp(-5*dt):1);fyCrewPose(m,gi===i&&g||'rest',VIS.t,dt||1);}}
function fyChock(on){const ck=FYW.chock,c=sim;ck.visible=on;if(!on)return;const u=car.userData.c161,rW=u&&u.Q?u.Q.rW:.33,aF=u&&u.Q?u.Q.axF:VEH.a,aR=u&&u.Q?u.Q.axR:-VEH.b,w=car.userData.dims.wid/2-.2;ck.position.set(c.x,c.y,c.z);ck.rotation.y=c.psi;for(let k=0;k<4;k++)ck.children[k].position.set(k%2?-w:w,0,k<2?aF+rW+.1:aR-rW-.1);}
function fyFrame(dt){if(!fyOn())return;const st=L._st||{},Q=st.fy||FY.q0||(FY.q0=fyNew()),c=sim,aft=!!FY_AFT[Q.ph],cine=FY.cineOn;
 fyShow(Q.ph,c.s,cine);
 // 車列
 for(let i=0;i<4;i++){const o=FYW.cv[i],q=Q.q[i];o.visible=!!q.on&&!cine;if(!o.visible)continue;const d=fyLat(q.s),d0=i===3&&aft?d:d,p=posAt(clamp(q.s,0,totalLen-1),d0);o.position.set(p.x,p.y,p.z);o.rotation.set(-Math.atan((posAt(q.s+1.3,0).y-posAt(Math.max(0,q.s-1.3),0).y)/2.6),p.h+Math.atan((fyLat(q.s+.8)-fyLat(q.s-.8))/1.6),0);
  const w=o.userData.wheels;if(w&&dt)for(const h of w)if(h.children[0])h.children[0].rotation.x+=q.v/.33*dt;const tl=o.userData.tl;if(tl){const br=q.v<(o.userData.fyv||0)-.002||(q.v<.05&&Q.ph!=='sail'&&!(i<3&&Q.ph==='park'));o.userData.fyv=q.v;tl.color.setHex(br?0xff2a1a:0x5a0c0c);}}
 fyMen(aft,Q.gi,Q.g,cine,dt);fyChock(!!Q.ch&&!cine);
 const run=state==='run'&&!guide.quiet;
 // 跳板接縫「咚」一下：前輪、後輪各一次
 if(run){const a=c.s+VEH.a,b=c.s-VEH.b;if(FY.pa!=null&&Math.abs(a-FY.pa)<2&&c.speed>.3)for(const j of FY_JOINT){for(const[p,n]of[[FY.pa,a],[FY.pb,b]])if((p<j)!==(n<j)){susp.hv-=clamp(.12+c.speed*.09,.12,.55);susp.pv+=(n===a?-1:1)*clamp(c.speed*.05,.03,.2);fySnd('bump');try{if(!VIEW.cockpit)cam.shake=Math.max(cam.shake||0,.035);}catch(e){}}}FY.pa=a;FY.pb=b;}else FY.pa=null;
 // 前車距離嗶嗶聲
 if(run&&Q.ph==='deck'&&Q.dk>=2&&Q.gap<5&&!L._st.pend){FY.bpT=(FY.bpT||0)-dt;if(FY.bpT<=0){fySnd('beep');FY.bpT=Q.gap<.6?.09:lerp(.14,.8,clamp((Q.gap-.6)/4.2,0,1));}}
 if(!FY.humT||VIS.t-FY.humT>.2||VIS.t<FY.humT){FY.humT=VIS.t;fyHum(run&&!cine?FY.k||0:0);}
 try{V19_SEA_N.offset.set((VIS.t*.004)%1,(VIS.t*.009)%1);}catch(e){}
 if(FY.dim>0){FY.dim=state==='run'?FY.dim:0;}
 fyHud(Q,dt);fyOverlay(Q);}
/* ---------- 重播：每一筆多記「第幾段、手勢、輪擋」，重播時照那一筆決定港口／坡道／甲板、誘導員（原本停在最後一刻的樣子，往前看像開在空中） ---------- */
{const _g=gameRecSample;gameRecSample=function(){const r=_g.apply(this,arguments);if(L&&L.fy17){const Q=fyQ(),b=GR.buf[GR.buf.length-1];if(Q&&b)b.fy=[Q.ph,Q.gi,Q.g,!!Q.ch];}return r;};}
function fyRepNear(v){if(v){if(!FY.near)FY.near=camera.near;camera.near=v;}else if(FY.near){camera.near=FY.near;FY.near=0;}else return;camera.updateProjectionMatrix();}
function fyRep(){const b=GR.buf[GR.lastApplied],f=b&&b.fy,x=sim.s,ph=f?f[0]:x<FYS.door?'up':x<FYS.stern?'deck':'down';fyShow(ph,x,false);fyMen(!!FY_AFT[ph],f?f[1]:-1,f?f[2]:'',false,.016);fyChock(!!(f&&f[3]));}
{const _g=gameRepApply;gameRepApply=function(){const r=_g.apply(this,arguments);if(fyOn())try{fyRep();}catch(e){fyLog(e,'replay');}return r;};}
{const _g=gameRepClose;gameRepClose=function(){const r=_g.apply(this,arguments);fyRepNear(0);if(fyOn()&&!GR.on)try{fyFrame(0);}catch(e){fyLog(e,'replay end');}return r;};}
// 重播鏡頭：船裡有天花板和牆 → 俯視把 4 m 以上切掉（只看甲板），側面改成靠近、從高處看，不穿到牆外
{const _g=gameRepCam;gameRepCam=function(){const r=_g.apply(this,arguments);if(!fyOn())return r;const F=FYW.FD,c=sim,z=fyInv(F,c.x,c.z)[1],inn=z>-26&&z<FYS.Z+12,top=GR.view==='top'&&inn;
 fyRepNear(top?19.9:0);
 if(GR.view==='side'&&z>-1&&z<FYS.Z+1){const sx=fyInv(F,c.x,c.z)[0]>0?-1:1,lx=Math.cos(c.psi)*sx,lz=-Math.sin(c.psi)*sx;camera.position.set(c.x+lx*4.4,c.y+4.05,c.z+lz*4.4);camera.lookAt(c.x,c.y+.4,c.z);camera.fov=72;camera.updateProjectionMatrix();sky.position.copy(camera.position);}
 return r;};}
/* ---------- 光：進船艙換成室內燈色，出艙恢復；航行快轉照時間變色 ---------- */
const FYSV={on:false,hc:new THREE.Color(),hg:new THREE.Color(),sc:new THREE.Color(),amb:0,st:0},_fyc=new THREE.Color(),_fyc2=new THREE.Color();
const FY_SKY=[[0,'#e09a72','#ffd9b8',.72,.55,0],[.16,'#4a4f78','#b9b2d8',.42,.18,.35],[.3,'#0e1830','#7f93c4',.24,.05,1],[.68,'#0b1428','#7f93c4',.22,.05,1],[.84,'#5b5f86','#c9b8d4',.42,.15,.3],[1,'#f0b98c','#ffe6c8',.8,.6,0]];
const _fySk={bg:new THREE.Color(),hc:new THREE.Color(),h:0,s:0,n:0};
function fySky(u){let i=1;while(i<FY_SKY.length-1&&u>FY_SKY[i][0])i++;const a=FY_SKY[i-1],b=FY_SKY[i],k=clamp((u-a[0])/(b[0]-a[0]),0,1);const o=_fySk;o.bg.set(a[1]).lerp(_fyc2.set(b[1]),k);o.hc.set(a[2]).lerp(_fyc2.set(b[2]),k);o.h=lerp(a[3],b[3],k);o.s=lerp(a[4],b[4],k);o.n=lerp(a[5],b[5],k);return o;}
function fyInK(){const F=FYW.FD;if(!F)return 0;const zc=fyInv(F,camera.position.x,camera.position.z),zp=fyInv(F,sim.x,sim.z),f=q=>Math.abs(q[0])<9.9?fySS(-5,5,q[1])*(1-fySS(99,109,q[1])):0;return state==='run'||state==='pause'||state==='result'||state==='replay'||state==='demoend'?.45*f(zc)+.55*f(zp):0;}
function fyLight(){const k=FY.k=FY.cineOn?0:fyInK();FYSV.on=true;FYSV.hc.copy(hemi.color);FYSV.hg.copy(hemi.groundColor);FYSV.sc.copy(sun.color);FYSV.amb=visAmb?visAmb.intensity:0;
 flakes.visible=false;if(FYW.veilM){FYW.veilM.opacity=.52*(1-k);const zc=fyInv(FYW.FD,camera.position.x,camera.position.z)[1];FYW.veil.forEach((m,i)=>{m.visible=k<.97&&(i?zc>FYS.Z-.35:zc<.35);});}
 if(FY.cineOn){const u=clamp(FY.cineU,0,1),K=fySky(u);scene.fog.color.copy(K.bg);scene.background.copy(K.bg);scene.fog.density=.0042;hemi.color.copy(K.hc);hemi.groundColor.copy(K.bg).multiplyScalar(.6);hemi.intensity=K.h;sun.intensity=K.s;sun.color.copy(K.hc);sky.visible=false;if(visAmb)visAmb.intensity=.02+.06*(1-K.n);
  if(FYW.win){FYW.win.visible=K.n>.02;FYW.win.material[0].opacity=K.n*.95;}if(FYW.stars)FYW.stars.material.opacity=K.n;FYW.seaM.color.setScalar(lerp(1,.35,K.n));return;}
 if(FYW.win&&FYW.win.visible)FYW.win.visible=false;if(FYW.seaM)FYW.seaM.color.setScalar(1);
 if(k<=.001)return;const F=FYW.FD,z=fyInv(F,sim.x,sim.z)[1],Q=fyQ(),aft=Q&&FY_AFT[Q.ph],nr=aft?fySS(55,100,z):1-fySS(4,40,z);   // 靠近開著的門：外面的亮度還看得到
 sun.intensity*=1-k;hemi.color.lerp(_fyc.setRGB(1,.955,.86),k);hemi.groundColor.lerp(_fyc.setRGB(.4,.43,.42),k);hemi.intensity=lerp(hemi.intensity,.92,k);if(visAmb)visAmb.intensity=lerp(visAmb.intensity,.1,k);
 _fyc.setRGB(.125,.14,.145).lerp(scene.fog.color,nr*.45);scene.fog.color.lerp(_fyc,k);scene.background.lerp(_fyc,k*(1-nr*.6));scene.fog.density=lerp(scene.fog.density,.0098,k);}
{const _w=visWeatherFrame;visWeatherFrame=function(P){const r=_w.apply(this,arguments);if(fyOn())try{fyLight();}catch(e){fyLog(e,'light');}return r;};}
{const _w=visWeatherRestore;visWeatherRestore=function(){const r=_w.apply(this,arguments);if(FYSV.on){FYSV.on=false;hemi.color.copy(FYSV.hc);hemi.groundColor.copy(FYSV.hg);sun.color.copy(FYSV.sc);if(visAmb)visAmb.intensity=FYSV.amb;}return r;};}
// 室內沒有太陽：陰影改用車底暗影
{const _s=visShadowFrame;visShadowFrame=function(P){const r=_s.apply(this,arguments);if(fyOn())try{const ind=(FY.k||0)>.45;for(const o of VIS2.shObjs){const ci=o&&o.userData&&o.userData.visCast;if(ci&&ci.blob)ci.blob.visible=ind||!ci.on;}}catch(e){fyLog(e,'shadow');}return r;};}
// 地面反光層（練習場那套）：這關不用
{const _g=visGroundFill;visGroundFill=function(){if(L&&L.fy17){VISG.s0=sim.s;VISG.dirty=false;VISG.x0=Math.round(sim.x/2)*2-60;VISG.z0=Math.round(sim.z/2)*2-60;return;}return _g.apply(this,arguments);};}
// 船艙裡車漆反射的是天花板和燈管，不是天空（原本引擎蓋會反白）
function fyEnvIn(){if(FY.envIn)return FY.envIn;const f=t=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');if(t==='py'){g.fillStyle='#4e5252';g.fillRect(0,0,32,32);g.fillStyle='#e9e6d6';for(const x of[7,15,23])for(let y=1;y<32;y+=8)g.fillRect(x,y,2,5);}else if(t==='ny'){g.fillStyle='#39423d';g.fillRect(0,0,32,32);}
  else{const G=g.createLinearGradient(0,0,0,32);G.addColorStop(0,'#565a5a');G.addColorStop(.42,'#6d716f');G.addColorStop(.52,'#3f4543');G.addColorStop(1,'#39423d');g.fillStyle=G;g.fillRect(0,0,32,32);}return c;};
 const t=new THREE.CubeTexture(['px','nx','py','ny','pz','nz'].map(f));t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return FY.envIn=t;}
const _fyM=[],_fyM2=[];   // 每幀重用
function fyEnvMats(){const o=_fyM;o.length=0;for(const k in CAR_PAINT)o.push(CAR_PAINT[k]);if(CAR_SH&&CAR_SH.glass)o.push(CAR_SH.glass);if(hqOn()){for(const k in HQC.paint)o.push(HQC.paint[k]);if(HQC.glass)o.push(HQC.glass);if(!HQ2.uCube.value){for(const k in HQ2.paintP)o.push(HQ2.paintP[k]);if(HQ2.glassP)o.push(HQ2.glassP);}}return o;}
function fyEnv(){if(!((FY.k||0)>.5)){fyEnvOff();return;}const E=fyEnvIn();if(!FY.envOn)FY.envOn=new Map();for(const m of fyEnvMats())if(m.envMap&&m.envMap!==E){FY.envOn.set(m,m.envMap);m.envMap=E;}}
function fyEnvOff(){if(!FY.envOn)return;const E=FY.envIn,sk=TOD.P&&TOD.P.envN?VIS_ENV_N:V22.env||ENV;for(const[m,e]of FY.envOn)if(m.envMap===E)m.envMap=m.userData.v22env?sk:e;FY.envOn=null;for(const m of fyEnvMats())if(m.envMap===E)m.envMap=sk;}   // 在船艙裡才新建的車漆一開始就是船艙反射 → 一起換回天空
// 室內後照鏡：原本是一張固定的「天空＋馬路」圖，船艙裡不對 → 換成真的往後看的畫面（256×64；車子每走 35 公分或每秒才重畫一次，只在車內視角）
function fyMirMats(){const o=_fyM2;o.length=0;for(const m of window.__hqMir||[])o.push(m);if(typeof CK14!=='undefined'&&CK14.mir&&!o.includes(CK14.mir))o.push(CK14.mir);return o;}
function fyMirror(){const on=!!(L&&L.fy17&&FYW.root&&VIEW.cockpit&&car&&!FY.cineOn&&(state==='run'||state==='pause'||state==='replay'));let R=FY.mir;
 if(!on){if(FY.mirOn){for(const[m,t]of FY.mirOn){m.map=t;m.needsUpdate=true;}FY.mirOn=null;if(R)R.pl.visible=false;}return;}
 if(!R){const rt=new THREE.WebGLRenderTarget(256,64,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,encoding:THREE.sRGBEncoding});rt.texture.generateMipmaps=false;rt.texture.repeat.x=-1;rt.texture.offset.x=1;
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.186,.0385),new THREE.MeshBasicMaterial({map:rt.texture,color:0xd8d8d8,depthTest:false,depthWrite:false}));pl.renderOrder=101;pl.frustumCulled=false;pl.visible=false;VCK.grp.add(pl);R=FY.mir={rt,pl,cam:new THREE.PerspectiveCamera(15,4,.4,220),x:1e9,z:1e9,t:-9,n:0};}
 if(!FY.mirOn)FY.mirOn=new Map();for(const m of fyMirMats())if(m.map!==R.rt.texture){FY.mirOn.set(m,m.map);m.map=R.rt.texture;m.needsUpdate=true;}
 const F=!hqOn()&&typeof F24!=='undefined'&&F24.ck&&F24.ck.F;R.pl.visible=!!F;if(F){const v=Math.hypot(F.gV[0],F.gV[1]),tY=F.gB+F.gV[0]/v*.75,tZ=-.985+F.gV[1]/v*.75;R.pl.position.set((F.pil[0]+F.pil[1])/2-.07,tY-.06,tZ+.0985);R.pl.rotation.set(.08,.12,0);}
 const c=sim,t=stats.t||0;if(Math.hypot(c.x-R.x,c.z-R.z)<.35&&Math.abs(t-R.t)<1&&R.n)return;R.x=c.x;R.z=c.z;R.t=t;R.n++;
 const D=car.userData.dims,b=D.rear||2;R.cam.position.set(c.x-Math.sin(c.psi)*(b-.5),c.y+1.45,c.z-Math.cos(c.psi)*(b-.5));R.cam.rotation.set(0,c.psi,0);R.cam.updateMatrixWorld(true);
 const hid=[],hide=o=>{if(o&&o.visible){o.visible=false;hid.push(o);}};hide(car);hide(VCK.grp);const sm=renderer.shadowMap,au=sm.autoUpdate,nu=sm.needsUpdate,prt=renderer.getRenderTarget();sm.autoUpdate=false;sm.needsUpdate=false;
 try{renderer.setRenderTarget(R.rt);renderer.clear();_visRender(scene,R.cam);}finally{renderer.setRenderTarget(prt);sm.autoUpdate=au;sm.needsUpdate=nu;for(const o of hid)o.visible=true;}}
// 船身的字左右各一份：只畫鏡頭這一側的
const fyNmV=new THREE.Vector3();function fyNames(){const g=FYW.ship;if(!g)return;const L=FYW.nm||(FYW.nm=(()=>{const o=[];g.traverse(m=>{if(m.userData.fyName){if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();o.push([m,Math.sign(m.geometry.boundingSphere.center.x)]);}});return o;})());if(!L.length)return;fyNmV.copy(camera.position);L[0][0].parent.worldToLocal(fyNmV);for(const[m,q]of L)m.visible=!q||fyNmV.x*q>-1;}
{const _v=visFrame;visFrame=function(){const on=fyOn();const r=_v.apply(this,arguments);if(on){if(VISG.mesh)VISG.mesh.visible=false;fyNames();fyEnv();fyMirror();if(V23.flareEl&&(FY.cineOn||FY.k>.2))V23.flareEl.style.opacity=0;if(FY.cineOn)for(const o of scene.children)if(o.isPoints&&o.visible&&o.layers.mask){FY.hid=FY.hid||[];FY.hid.push([o,o.layers.mask]);o.layers.mask=0;}}if(FY.hid&&!(on&&FY.cineOn)){for(const[o,m]of FY.hid)o.layers.mask=m;FY.hid=null;}if(!on){if(FY.envOn)fyEnvOff();if(FY.mirOn)fyMirror();}return r;};}
{const _u=updateCarVisual;updateCarVisual=function(dt,now){const r=_u.apply(this,arguments);if(L&&L.fy17&&!GR.on)try{fyFrame(state==='pause'?0:dt);}catch(e){fyLog(e,'frame');}return r;};}
/* ---------- 鏡頭：甲板上靠近一點、不碰到樑；航行時繞著船看 ---------- */
{const _u=updateCamera;updateCamera=function(dt,attract){if(FY.near&&!(GR.on&&GR.view==='top'))fyRepNear(0);const r=_u.apply(this,arguments);try{if(!fyOn()||(window.__dojo&&window.__dojo.camHook)||(GR.on&&GR.view!=='chase'))return r;
  if(FY.cineOn){fyCineCam(dt||.016);return r;}
  if(VIEW.cockpit||state==='menu'||state==='brief')return r;const F=FYW.FD,c=sim,z=fyInv(F,c.x,c.z)[1],k=fySS(-3,9,z)*(1-fySS(101,113,z));if(k<=.002)return r;
  const cp=camera.position,m=lerp(1,camera.aspect<.9?.7:.86,k);cp.x=c.x+(cp.x-c.x)*m;cp.z=c.z+(cp.z-c.z)*m;cp.y=lerp(cp.y,c.y+3.2,k);const q=fyInv(F,cp.x,cp.z);if(q[1]>-.5){const lx=clamp(q[0],-8.7,8.7),w=fyW(F,lx,q[1]);cp.x=w[0];cp.z=w[1];}
  if(!LOOK.applied)camera.lookAt(cam.look.x,cam.look.y+.15*k,cam.look.z);sky.position.copy(cp);}catch(e){fyLog(e,'cam');}return r;};}
const _fyv=new THREE.Vector3(),_fyv2=new THREE.Vector3();
function fyCineCam(dt){const Q=fyQ(),T=guide.demo?3.4:FY.sailT||10,u=FY.cineU=Q?clamp((stats.t-Q.t0)/T,0,1):FY.cineU||0,e=u*u*(3-2*u);const g=FYW.ship;g.updateMatrixWorld(true);_fyv.set(lerp(-66,-158,e),lerp(15,44,e),lerp(166,-44,e));_fyv2.set(lerp(-5,0,e),lerp(12,9,e),lerp(86,60,e));g.localToWorld(_fyv);g.localToWorld(_fyv2);
 camera.position.copy(_fyv);camera.up.set(0,1,0);camera.lookAt(_fyv2);camera.fov=camera.aspect<.9?64:44;camera.far=700;camera.updateProjectionMatrix();camera.updateMatrixWorld();cam.init=false;
 if(!FYW.stars){const n=260,P=new Float32Array(n*3),R=rng(77);for(let i=0;i<n;i++){const a=R()*6.283,h=.06+R()*.9;P[i*3]=Math.cos(a)*Math.cos(h)*520;P[i*3+1]=Math.sin(h)*520;P[i*3+2]=Math.sin(a)*Math.cos(h)*520;}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));
  FYW.stars=new THREE.Points(G,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));FYW.stars.frustumCulled=false;FYW.root.add(FYW.stars);
  // 船首、船側的浪花
  const f=canvasTex(128,256,(c,w,h)=>{const q=rng(5);c.clearRect(0,0,w,h);for(let i=0;i<420;i++){const y=q()*h,x=q()*w*(.35+.65*y/h);c.fillStyle='rgba(255,255,255,'+(.05+.3*q()*(1-y/h)).toFixed(2)+')';c.beginPath();c.ellipse(x,y,2+q()*7,1+q()*3,0,0,7);c.fill();}});f.wrapT=THREE.RepeatWrapping;FYW.foamT=f;const fm=new THREE.MeshLambertMaterial({map:f,transparent:true,depthWrite:false,side:THREE.DoubleSide});FYW.foam=new THREE.Group();
  for(const s of[1,-1]){const G2=new THREE.PlaneGeometry(16,130);G2.rotateX(-Math.PI/2);const m=new THREE.Mesh(G2,fm);m.position.set(s*17.5,.12,52);m.rotation.y=s*-.06;m.scale.x=-s;FYW.foam.add(m);}{const G3=new THREE.PlaneGeometry(26,110);G3.rotateX(-Math.PI/2);const m=new THREE.Mesh(G3,fm);m.position.set(0,.1,-52);FYW.foam.add(m);}FYW.ship.add(FYW.foam);}
 FYW.stars.visible=true;FYW.stars.position.copy(camera.position);FYW.foam.visible=true;FYW.foamT.offset.y=(VIS.t*.16)%1;V19_SEA_N.offset.y=(VIS.t*.05)%1;}
function fyCineEnd(){if(FYW.stars)FYW.stars.visible=false;if(FYW.foam)FYW.foam.visible=false;cam.init=false;}

/* ---------- 教練（示範、測試） ---------- */
function fyCoach(){const c=sim,Q=fyQ()||{ph:'q',q:[],rs:0,dk:0},f={thr:0,brk:0,steer:0,analog:true,steerAnalog:true};if(!FYW.root)return f;const cc=carCorners(),fb=c.s+cc[0],ld=Q.q[2],gap=ld&&ld.on?ld.s-ld.r-fb:99,look=3.4+Math.max(0,c.u)*.75;
 const lat=s=>s<240?fyLat(s):s<322?fyLat(s):1.5*fySS(322,334,s),a=posAt(Math.min(c.s+look,totalLen-1),lat(c.s+look)),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);f.steer=clamp(Math.atan2(2*VEH.L*Math.sin(ang),look)/.55,-1,1);
 const stopIn=(d,a)=>d<=.03?0:Math.sqrt(2*(a||.7)*d);let v=0,hill=false;const say=t=>{guide.say=t;};
 if(Q.ph==='q'){v=Math.min(14/KMH,stopIn(gap-2.1));say(fyZ(FY_SAY.q0,[fyL().lane]));}
 else if(Q.ph==='w'){v=Q.wg?9/KMH:0;say(Q.wg?FY_SAY.q3:FY_SAY.off0);}
 else if(Q.ph==='up'){v=c.s<100?15/KMH:c.s<118?16/KMH:c.s<146?12/KMH:9/KMH;v=Math.min(v,stopIn(gap-5,.8));if(Q.rs===0&&fb>140)v=Math.min(v,9/KMH);if(Q.rs===1){v=0;say(FY_SAY.rStop);}else if(Q.rs===2){say(FY_SAY.rGo);hill=true;}else say(c.s>140?FY_SAY.ramp:FY_SAY.road);if(fb>176)v=Math.min(v,5/KMH);}
 else if(Q.ph==='deck'){v=Math.min(4.7/KMH,stopIn(gap-FY_GAP-.02,.32));say(Q.dk<2?(fyL().L<0?FY_SAY.deckR:FY_SAY.deckL):Q.dk===2?FY_SAY.deckGo:Q.dk===3?FY_SAY.deckSlow:FY_G.stop.zh);if(Q.dk===4&&gap<1.15)v=Math.min(v,stopIn(gap-FY_GAP,.5));}
 else if(Q.ph==='off'){v=Q.wg?Math.min((fb>FYS.stern-6?6:8)/KMH,stopIn(gap-4,.6)):0;say(Q.wg?FY_SAY.offC:FY_SAY.off0);}
 else if(Q.ph==='down'){v=9/KMH;say(FY_SAY.down);}
 else if(Q.ph==='out'){v=c.s<330?14/KMH:c.s<368?11/KMH:22/KMH;if(!Q.sl&&fb<FYS.line+.5){v=Math.min(v,stopIn(FYS.line-.6-fb,.8));if(FYS.line-.6-fb<.12)v=0;}say(Q.sl?FY_SAY.left:FY_SAY.out);}
 const g=L.grade(c.s),err=c.speed-v,ff=Math.max(0,g)*9.81*VEH.m/VEH.Fmax;
 if(v<=.02){f.brk=c.speed>.3?clamp(.25+err*.35,.2,.7):.6;}
 else if(hill&&c.speed<.25){f.thr=.3+ff*1.25;f.brk=c.engF<VEH.m*9.81*g*.85?.45:0;}
 else if(err<-.05){f.thr=clamp(ff+.05-err*.34,.04,.62);}else if(err>.12){const dn=Math.max(0,-g)*9.81*VEH.m/VEH.brakeF;f.brk=clamp(dn+err*.42,.04,.85);}else{f.thr=ff*.98;if(g<0)f.brk=-g*9.81*VEH.m/VEH.brakeF*.95;}
 return f;}
{const _c=coachPolicy;coachPolicy=function(){if(L&&L.fy17)try{return fyCoach();}catch(e){fyLog(e,'coach');}return _c.apply(this,arguments);};}
// 畫面開著（停好步驟、航行、回車上）：車子踩住煞車不動
{const _r=runFrame;runFrame=function(dt,inp){if(L&&L.fy17){const Q=fyQ();if(Q&&(Q.ph==='park'||Q.ph==='sail'||Q.ph==='wake'))inp={thr:0,brk:.8,steer:0,analog:true,steerAnalog:true};}return _r.call(this,dt,inp);};}
