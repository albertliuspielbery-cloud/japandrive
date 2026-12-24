/* ===== [1.8-TAIL] 後車看得到前面的冰（使用者以前反映車子會撞上來、穿過去） =====
   原因：[GAME] v24 的跟車防護（g24Guard）算煞車距離只看後車「腳下」的路面。後車在壓雪（μ 0.40）上以為煞得住，開 45 km/h 靠近，
     玩家停在黑冰橋／鏡面冰路口（μ 0.065～0.08，煞車力只剩五、六分之一），後車一開上冰就來不及，以 5～19 km/h 追撞；玩家不動，下一台後車又撞一次，每次都算玩家事故。
   改法（包一層，原函式不動；車流 TR、一般駕駛 G19、路線 NPC 都適用，救護車照舊）：
     ① 從後車車頭到停車點，每 4 m 查一次路面，照各段的摩擦往回推「這一刻最多能開多快」：平常用舒服的力道（≤2.5 m/s²），來不及才用到 0.9·μ·g。路面都一樣時和原本相同。
     ② 玩家隨時可能急停：車速也不超過「玩家現在就踩死、後車仍停得住」的速度（玩家開出冰面到雪上停得快、後車還在冰上，冰上跟車要拉開）。
     ③ 後車剛出現的那一刻就照 ①② 限速。
     ④ 超完車切回來：玩家同時起步、兩車並排或玩家正追上來就先不切，加速拉開；拉不開就退到後面再回車道（原本固定 21.6 km/h 直接切進來）。
        超車途中玩家開走了，也退回玩家後面，不一直開在對向車道。
     ⑤ 超車到一半被回收的車，下一次會出現在對向車道、跟你同方向開：重新出現時放回自己的車道。
     ⑥ 重來同一關時，除雪車、公車的「上一格位置」還留著上一場的（時間倒退）：剛好碰到時會算出幾千 m/s 的速度，把玩家彈飛幾十公尺。時間倒退就重新量，超過 216 km/h 當作沒有速度。
   真的停不住（沒有這種空間）照樣是物理碰撞，不會穿過去。講評看是誰的錯：撞上那一刻問教練「這時候該不該停」——該停（紅燈、止まれ、平交道、前車停著、剛被拖回車道）
     就是後車的錯，不算事故、繼續開（停得比停止線早幾公尺也算，見 t18Why）；不該停的分「停在行車道、急煞、開太慢、倒車」四種講評。測試 tools/suites/ttail18.js、統計 tools/tail18/survey.js。 */
const T18={on:true,n:0,hold:0,c:0,e:0,err:0,hard:false,u:0,bk:0,gr:8,s:null,log:[],okN:0,okT:-9,why:''};
function t18Sum(s0,s1){let c=0,e=0;const L0=s1-s0;if(L0>0){const n=Math.min(40,Math.ceil(L0/4)),h=L0/n;let m0=g22Mu(s0);for(let k=1;k<=n;k++){const m1=g22Mu(s0+k*h),a=Math.min(.9*Math.min(m0,m1)*G,8);c+=Math.min(2.5,.6*a)*h;e+=a*h;m0=m1;}}T18.c=c;T18.e=e;}
// 玩家現在踩死，照前面一路的路面與上坡，最快幾公尺停住（玩家先開出冰面、停在雪上時，後車還在冰上）
function t18Stop(P,vp){let v2=vp*vp,d=0,s=P.s;for(let k=0;k<40&&v2>.01;k++){let g=0;try{g=L.grade?L.grade(s):0;}catch(e){}const b=(1.05*g22Mu(s)+Math.max(0,g||0))*G+.2;if(v2<=6*b)return d+v2/(2*b);v2-=6*b;d+=3;s+=3;}return d;}
function t18Lim(F,P,vp,v){const nose=F.s+F.hl,tail=P.s-P.hl;   // 回傳這一刻的速度上限；T18.hard＝已經超過用力煞才停得住的線
 t18Sum(nose,tail-3-.8*v);const l1=Math.sqrt(vp*vp+2*T18.c),h1=Math.sqrt(vp*vp+2*.95*T18.e);
 t18Sum(nose,tail-2+t18Stop(P,vp));const l2=Math.sqrt(2*.9*T18.e);
 T18.hard=v>Math.min(h1,l2);return Math.min(l1,l2);}
const t18Slow=(F,v,m,dt)=>{const a=Math.min(.9*g22Mu(F.s)*G,8);return Math.max(0,m,v-(T18.hard?a:Math.min(2.5,.6*a)*1.2)*dt);};
function t18Otk(F,P,vp,p0,dt,list){const o=F.o,K=o.g24otk,ahead=(F.s-F.hl)-(P.s+P.hl),back=(P.s-P.hl)-(F.s+F.hl),d0=o.t18d==null?o.d:o.t18d;
 if(K.ph==='out'&&back>3&&vp>o.v+1)K.ph='back';
 if(K.ph!=='back')return;const top=aiSpeedCap(F.s,1,45/KMH);let v=p0.v;
 if(back>0){const m=Math.min(top,t18Lim(F,P,vp,v));v=v>m?t18Slow(F,v,m,dt):Math.min(m,v+dt);}   // 已經在玩家後面：照一般跟車
 else if(ahead>0||F.s>P.s&&vp<top-.5&&(o.t18h||0)<3)v=Math.min(top,v+1.5*dt);   // 車尾已經過了玩家車頭：只往前開，不在玩家前面煞車
 else v=Math.max(0,v-Math.min(2.5,.54*g22Mu(F.s)*G)*dt);
 if(back<2.5&&ahead<3+Math.max(0,vp-v)*3){T18.hold++;o.t18h=(o.t18h||0)+dt;o.d=g24OncFree(F.s,F.s+30,list)?Math.max(K.dt,Math.min(o.d,d0)-1.2*dt):Math.min(o.d,d0);if(!o.g24otk)o.g24otk=K;}else o.t18h=0;   // 並排或玩家正追上來：先不切回去
 o.v=v;o.s=p0.s+v*dt;}
function t18Tail(pre,dt){if(!T18.on||state!=='run'||!L||L.quiz||L.pad||tut)return;const P=g22PlayerP(),vp=Math.max(0,G22.vp);
 const list=g24FolList();for(const F of list){if(F.dir<0||F.sys==='amb')continue;const o=F.o,p0=pre.get(o);
  if(F.sys==='tr'){if(o.g24otk){if(p0)t18Otk(F,P,vp,p0,dt,list);o.t18d=o.d;continue;}o.t18d=o.d;}
  const gap=(P.s-P.hl)-(F.s+F.hl);if(!(gap>-1.5&&gap<160)||(F.hw+P.hw)-Math.abs(P.d-F.d)<=-.3)continue;
  if(!p0){if(o.g24tail){const m=t18Lim(F,P,vp,F.v);if(o.v>m)o.v=m;}continue;}
  if(F.v<.05)continue;const m=t18Lim(F,P,vp,Math.min(F.v,p0.v));if(F.v<=m)continue;
  const nv=t18Slow(F,p0.v,m,dt);if(nv>=F.v-1e-9)continue;
  if(!o.g24slow){o.g24slow=1;o.g24v0=Math.max(p0.v,F.v);}g24SetV(F,nv,p0.s+F.dir*nv*dt);T18.n++;}}
{const _g=g24Guard;g24Guard=function(pre,dt){const r=_g.apply(this,arguments);try{const c=sim;if(T18.s==null||Math.abs(c.s-T18.s)>3)T18.gr=8;else T18.gr=Math.max(0,T18.gr-dt);T18.s=c.s;T18.u=c.u;T18.bk=c.brk>.3?1.5:Math.max(0,T18.bk-dt);}catch(e){}
  try{t18Tail(pre,dt);}catch(e){if(T18.err++<3)__elog(e,'t18 tail');}return r;};}
{const _v=n5Vel;n5Vel=function(o){const p=N5.trk.get(o);if(p&&stats.t<p.t)N5.trk.delete(o);const r=_v.apply(this,arguments);if(r[0]*r[0]+r[1]*r[1]>3600){const q=N5.trk.get(o);if(q)q.vx=q.vz=0;return[0,0];}return r;};}
{const _s=spawnLead;spawnLead=function(t){t.d=LANE;t.t18d=null;t.t18h=0;return _s.apply(this,arguments);};}
/* 被後車撞到：是誰的錯 */
const T18_L={stop:['你停在行車道上，後車來不及停，撞上來了。','要停車：先看後照鏡、打方向燈，提早慢慢減速，開到路邊或停車場再停。雪地、結冰路面，後車要好幾倍的距離才停得住。'],
 brake:['你突然急煞，後車煞不住撞上來了。','前面沒有狀況就不要急煞：先看後照鏡，分幾次輕輕煞，讓後車看到你的煞車燈、有時間反應。'],
 slow:['你開得比車流慢很多，後車追撞上來了。','想慢慢開，先看後照鏡；後面跟了車，就找安全的地方靠邊，讓他先過。'],
 rev:['你倒車撞到後面的車了。','車道上不要倒車。一定要倒的時候，先看後照鏡和車尾後方，確認沒有車、沒有人，再慢慢倒。']};
const T18_B={stop:'後車碰到你的車尾了：不要停在行車道，先打方向燈、開到路邊再停',brake:'後車碰到你的車尾了：煞車前先看後照鏡，分幾次輕輕煞',slow:'後車碰到你的車尾了：想慢慢開，就靠邊讓後車先過',rev:'倒車碰到後面的車了：倒車前先看後方'};
const T18_OK='被後車追撞：你停得沒錯，是後車的責任，不算你的事故';
i18n17o('TAIL',{[T18_L.stop[0]]:"You were stopped in the travel lane, and the car behind couldn't stop in time.",[T18_L.stop[1]]:'To stop: check your mirrors, signal, slow down early and gently, and pull over to the roadside or a parking area first. On snow or ice, the car behind needs several times the distance to stop.',
 [T18_L.brake[0]]:"You braked hard all of a sudden, and the car behind couldn't stop in time.",[T18_L.brake[1]]:"Don't brake hard when nothing is ahead: check your mirror, then brake lightly a few times so the car behind sees your brake lights and has time to react.",
 [T18_L.slow[0]]:'You were driving much slower than traffic, and the car behind ran into you.',[T18_L.slow[1]]:'If you want to go slowly, check your mirror first. When cars line up behind you, pull over somewhere safe and let them pass.',
 [T18_L.rev[0]]:'You backed into the car behind you.',[T18_L.rev[1]]:"Don't reverse in a travel lane. If you must, check your mirrors and behind the car, make sure no one is there, then back up slowly.",
 [T18_B.stop]:"The car behind bumped you: don't stop in the lane. Signal and pull over first",[T18_B.brake]:'The car behind bumped you: check your mirror, then brake lightly a few times',[T18_B.slow]:'The car behind bumped you: if you want to go slowly, pull over and let it pass',[T18_B.rev]:'You backed into the car behind: look behind you before reversing',
 [T18_OK]:"Rear-ended: you were right to stop. It's the other driver's fault and doesn't count against you",'倒車擦撞後車':'Backed into the car behind','正常停等時被後車追撞 {0} 次：是後車的責任，沒有算進你的事故。':"Rear-ended {0} time(s) while properly stopped: the other driver's fault, not counted against you."});
function t18Fault(){const c=sim;if(T18.u<-.2)return'rev';if(T18.gr>0)return'ok';const K=['gear','snow','beta','r','over','speed','u','absOn'],k0=K.map(k=>c[k]),say=guide.say,nb=guide.noBrk,su=stats.snowUsed;let f=null;
 try{c.beta=0;c.r=0;c.over=false;c.absOn=false;c.u=T18.u;c.speed=Math.abs(T18.u);guide.noBrk=0;f=coachPolicy();}catch(e){}finally{K.forEach((k,i)=>{c[k]=k0[i];});guide.say=say;guide.noBrk=nb;stats.snowUsed=su;}
 const still=T18.u<1.5;if(f&&(still?f.thr<.02:f.brk>.25)||t18Why())return'ok';return still?'stop':T18.bk>0?'brake':'slow';}
// 前面有沒有該停的理由（紅燈、止まれ、警報、讓行人、前車、緊急車輛…）：玩家停得比停止線早幾公尺，教練會往前補油門，不能因此說不該停。
//   假設車子以 20 km/h 開過來，在這裡、往前 4 m、往前 8 m，教練會不會踩煞車：越往前要踩得越重才算 → 停在離停止線約 10～14 m 內都算有理由；前面沒事的路上教練完全不踩
function t18Why(){const c=sim,K=['gear','snow','beta','r','over','speed','u','absOn','s','x','z','y','i'],k0=K.map(k=>c[k]),say=guide.say,nb=guide.noBrk,su=stats.snowUsed;let ok=false;
 try{for(const[d,lim]of[[0,.1],[4,.5],[8,.7]]){const s=Math.min(k0[8]+d,totalLen-1),p=posAt(s,c.d);Object.assign(c,{s,x:p.x,z:p.z,y:p.y,i:clamp(Math.round(s),0,pts.length-1),beta:0,r:0,over:false,absOn:false,gear:'D',u:5.5,speed:5.5});guide.noBrk=0;if(coachPolicy().brk>=lim){ok=true;break;}}}catch(e){}
 finally{K.forEach((k,i)=>{c[k]=k0[i];});guide.say=say;guide.noBrk=nb;stats.snowUsed=su;}return ok;}
function t18Stuck(){const P=g22PlayerP();for(const F of g24FolList()){if(F.dir<0||F.sys==='tr'||F.sys==='amb')continue;const gap=(P.s-P.hl)-(F.s+F.hl);if(gap>-3&&gap<.2&&(F.hw+P.hw)-Math.abs(P.d-F.d)>0)g24SetV(F,0,F.s+Math.min(0,gap));}}   // 路線車、一般駕駛沒有物理推擠：停在車尾，不要開進來
// 回傳 true＝處理完了（不算事故）；否則把這一種的講評準備好，照原本的流程走
function t18Rear(why,run){if(why!=='追撞前車'||state!=='run'||guide.demo||guide.quiet||!L||!L._st)return run(why);const hd=g24HitDir();
 if(hd==='front'&&T18.okT>0&&stats.t-T18.okT<2.5)return;   // 停得好好的被後車推去撞前車：也是後車的責任
 if(hd!=='rear')return run(why);
 const w=T18.why=t18Fault(),st=L._st;if(w==='ok'){t18Stuck();if(typeof CRX!=='undefined'){CRX.lastContactT=stats.t;CRX.contactKind='car';}
  if(stats.t-T18.okT>2){T18.okN++;coach(T18_OK,'warn',3,6);try{gameRecEv('hit','被後車追撞');}catch(e){}}T18.okT=stats.t;return;}
 const a=G24_REAR_LINES.slice(),w0=st.wreck>0,p0=st.pend,b0=typeof CRX!=='undefined'?CRX.bumpN:0;G24_REAR_LINES.splice(0,9,...T18_L[w]);let r;try{r=run(w==='rev'?'倒車擦撞後車':why);}finally{G24_REAR_LINES.splice(0,9,...a);}
 if(st.wreck>0&&!w0||st.pend&&!p0)T18.log.push(w);else if(typeof CRX!=='undefined'&&CRX.bumpN>b0){t18Stuck();coach(T18_B[w],'warn',3,6);}return r;}
{const _e=endlessAccident;endlessAccident=function(why){const A=arguments;return t18Rear(why,w=>{A[0]=w;return _e.apply(this,A);});};}
{const _p=pendFail;pendFail=function(why,lines){const A=arguments;return t18Rear(why,w=>{A[0]=w;if(w==='倒車擦撞後車')A[1]=T18_L.rev.slice();return _p.apply(this,A);});};}
{const _i=endlessInit;endlessInit=function(){T18.log=[];T18.okN=0;T18.okT=-9;T18.s=null;return _i.apply(this,arguments);};}
{const E=byKey('endless'),_v=E.evaluate;E.evaluate=function(){const r=_v.apply(this,arguments);try{if(r&&r.lines){const l=T18.log;if(l.length)r.lines=r.lines.concat(T18_L[l[l.length-1]]);if(T18.okN)r.lines=r.lines.concat(['正常停等時被後車追撞 '+T18.okN+' 次：是後車的責任，沒有算進你的事故。']);}}catch(e){}return r;};}
try{if(window.__dojo)window.__dojo.t18=Object.assign(T18,{fault:()=>t18Fault(),lines:T18_L,bump:T18_B,okText:T18_OK});}catch(e){}
/* ===== [1.8-TAIL] end ===== */
