/* ===== [1.8-TAIL] 後車看得到前面的冰（使用者以前反映車子會撞上來、穿過去） =====
   原因：[GAME] v24 的跟車防護（g24Guard）算煞車距離只看後車「腳下」的路面。後車在壓雪（μ 0.40）上以為煞得住，開 45 km/h 靠近，
     玩家停在黑冰橋／鏡面冰路口（μ 0.065～0.08，煞車力只剩五、六分之一），後車一開上冰就來不及，以 5～19 km/h 追撞；玩家不動，下一台後車又撞一次，每次都算玩家事故。
   改法（包一層，原函式不動；車流 TR、一般駕駛 G19、路線 NPC 都適用，救護車照舊）：
     ① 從後車車頭到停車點，每 4 m 查一次路面，照各段的摩擦往回推「這一刻最多能開多快」：平常用舒服的力道（≤2.5 m/s²），來不及才用到 0.9·μ·g。路面都一樣時和原本相同。
     ② 玩家隨時可能急停：車速也不超過「玩家現在就踩死、後車仍停得住」的速度（玩家在雪上停得快、後車還在冰上時才會用到）。
     ③ 後車剛出現的那一刻就照 ①② 限速。
     ④ 超完車切回來：玩家同時起步、兩車並排就先不切，加速拉開；拉不開就退到後面再回車道。超車途中玩家開走了，也退回玩家後面，不一直開在對向車道。
   真的停不住（沒有這種空間）照樣是物理碰撞＋「被後車追撞」，不會穿過去。測試 tools/suites/ttail18.js、統計 tools/tail18/survey.js。 */
const T18={on:true,n:0,hold:0,c:0,e:0,err:0};
function t18Sum(s0,s1){let c=0,e=0;const L0=s1-s0;if(L0>0){const n=Math.min(40,Math.ceil(L0/4)),h=L0/n;let m0=g22Mu(s0);for(let k=1;k<=n;k++){const m1=g22Mu(s0+k*h),a=Math.min(.9*Math.min(m0,m1)*G,8);c+=Math.min(2.5,.6*a)*h;e+=a*h;m0=m1;}}T18.c=c;T18.e=e;}
function t18Lim(F,P,vp,v){const nose=F.s+F.hl,tail=P.s-P.hl;   // 回傳這一刻的速度上限；T18.hard＝已經超過用力煞才停得住的線
 t18Sum(nose,tail-3-.8*v);const l1=Math.sqrt(vp*vp+2*T18.c),h1=Math.sqrt(vp*vp+2*.95*T18.e);
 t18Sum(nose,tail-1.5+vp*vp/(2*Math.max(g22Mu(P.s)*G,.5)));const l2=Math.sqrt(2*.92*T18.e);
 T18.hard=v>Math.min(h1,l2);return Math.min(l1,l2);}
function t18Otk(F,P,vp,p0,dt){const o=F.o,K=o.g24otk,ahead=(F.s-F.hl)-(P.s+P.hl),back=(P.s-P.hl)-(F.s+F.hl),d0=o.t18d;
 if(K.ph==='out'&&back>3&&vp>o.v+1)K.ph='back';
 if(K.ph==='back'&&d0!=null&&Math.max(ahead,back)<2.5&&(F.hw+P.hw)-Math.abs(P.d-o.d)>-.35){   // 並排：先不切回去
  T18.hold++;o.t18h=(o.t18h||0)+dt;o.d=Math.min(o.d,d0);const top=aiSpeedCap(F.s,1,45/KMH),go=ahead>back&&o.t18h<2.5&&vp<top-.5;
  o.v=go?Math.min(top,p0.v+1.5*dt):Math.max(0,p0.v-Math.min(2.5,.6*.9*g22Mu(F.s)*G)*dt);o.s=p0.s+o.v*dt;}
 else o.t18h=0;}
function t18Tail(pre,dt){if(!T18.on||state!=='run'||!L||L.quiz||L.pad||tut)return;const P=g22PlayerP(),vp=Math.max(0,G22.vp);
 for(const F of g24FolList()){if(F.dir<0||F.sys==='amb')continue;const o=F.o,p0=pre.get(o);
  if(F.sys==='tr'){if(o.g24otk){if(p0)t18Otk(F,P,vp,p0,dt);o.t18d=o.d;continue;}o.t18d=o.d;}
  const gap=(P.s-P.hl)-(F.s+F.hl);if(!(gap>-1.5&&gap<160)||(F.hw+P.hw)-Math.abs(P.d-F.d)<=-.3)continue;
  if(!p0){if(o.g24tail){const m=t18Lim(F,P,vp,F.v);if(o.v>m)o.v=m;}continue;}
  if(F.v<.05)continue;const m=t18Lim(F,P,vp,Math.min(F.v,p0.v));if(F.v<=m)continue;
  const a=Math.min(.9*g22Mu(F.s)*G,8),nv=Math.max(0,m,p0.v-(T18.hard?a:Math.min(2.5,.6*a)*1.2)*dt);if(nv>=F.v-1e-9)continue;
  if(!o.g24slow){o.g24slow=1;o.g24v0=Math.max(p0.v,F.v);}g24SetV(F,nv,p0.s+F.dir*nv*dt);T18.n++;}}
{const _g=g24Guard;g24Guard=function(pre,dt){const r=_g.apply(this,arguments);try{t18Tail(pre,dt);}catch(e){if(T18.err++<3)__elog(e,'t18 tail');}return r;};}
try{if(window.__dojo)window.__dojo.t18=T18;}catch(e){}
/* ===== [1.8-TAIL] end ===== */
