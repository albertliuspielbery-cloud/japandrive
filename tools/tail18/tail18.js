/* ===== [1.8-TAIL] 後車看得到前面的冰（使用者以前反映車子會撞上來、穿過去） =====
   原因：[GAME] v24 的跟車防護（g24Guard）算煞車距離只看後車「腳下」的路面。後車在壓雪（μ 0.40）上以為煞得住，開 45 km/h 靠近，
     玩家停在黑冰橋／鏡面冰路口（μ 0.065～0.08，煞車力只剩五、六分之一），後車一開上冰就來不及，以 5～19 km/h 追撞；玩家不動，下一台後車又撞一次，每次都算玩家事故。
   改法（包一層，原函式不動；車流 TR、一般駕駛 G19、路線 NPC 都適用，救護車照舊）：
     ① 從後車車頭到停車點，每 4 m 查一次路面，照各段的摩擦往回推「這一刻最多能開多快」：平常用舒服的力道（≤2.5 m/s²），來不及才用到 0.9·μ·g。路面都一樣時和原本相同。
     ② 玩家隨時可能急停：車速也不超過「玩家現在就踩死、後車仍停得住」的速度（玩家開出冰面到雪上停得快、後車還在冰上，冰上跟車要拉開）。
     ③ 後車剛出現的那一刻就照 ①② 限速。
     ④ 超完車切回來：玩家同時起步、兩車並排或玩家正追上來就先不切，加速拉開；拉不開就退到後面再回車道（原本固定 21.6 km/h 直接切進來）。
        超車途中玩家開走了，也退回玩家後面，不一直開在對向車道。
   真的停不住（沒有這種空間）照樣是物理碰撞＋「被後車追撞」，不會穿過去。測試 tools/suites/ttail18.js、統計 tools/tail18/survey.js。 */
const T18={on:true,n:0,hold:0,c:0,e:0,err:0,hard:false};
function t18Sum(s0,s1){let c=0,e=0;const L0=s1-s0;if(L0>0){const n=Math.min(40,Math.ceil(L0/4)),h=L0/n;let m0=g22Mu(s0);for(let k=1;k<=n;k++){const m1=g22Mu(s0+k*h),a=Math.min(.9*Math.min(m0,m1)*G,8);c+=Math.min(2.5,.6*a)*h;e+=a*h;m0=m1;}}T18.c=c;T18.e=e;}
// 玩家現在踩死，照前面一路的路面與上坡，最快幾公尺停住（玩家先開出冰面、停在雪上時，後車還在冰上）
function t18Stop(P,vp){let v2=vp*vp,d=0,s=P.s;for(let k=0;k<40&&v2>.01;k++){let g=0;try{g=L.grade?L.grade(s):0;}catch(e){}const b=(1.05*g22Mu(s)+Math.max(0,g||0))*G+.2;if(v2<=6*b)return d+v2/(2*b);v2-=6*b;d+=3;s+=3;}return d;}
function t18Lim(F,P,vp,v){const nose=F.s+F.hl,tail=P.s-P.hl;   // 回傳這一刻的速度上限；T18.hard＝已經超過用力煞才停得住的線
 t18Sum(nose,tail-3-.8*v);const l1=Math.sqrt(vp*vp+2*T18.c),h1=Math.sqrt(vp*vp+2*.95*T18.e);
 t18Sum(nose,tail-1.5+t18Stop(P,vp));const l2=Math.sqrt(2*.92*T18.e);
 T18.hard=v>Math.min(h1,l2);return Math.min(l1,l2);}
const t18Slow=(F,v,m,dt)=>{const a=Math.min(.9*g22Mu(F.s)*G,8);return Math.max(0,m,v-(T18.hard?a:Math.min(2.5,.6*a)*1.2)*dt);};
function t18Otk(F,P,vp,p0,dt,list){const o=F.o,K=o.g24otk,ahead=(F.s-F.hl)-(P.s+P.hl),back=(P.s-P.hl)-(F.s+F.hl),d0=o.t18d==null?o.d:o.t18d;
 if(K.ph==='out'&&back>3&&vp>o.v+1)K.ph='back';
 if(K.ph!=='back')return;const top=aiSpeedCap(F.s,1,45/KMH);let v=p0.v;
 if(back>0){const m=Math.min(top,t18Lim(F,P,vp,v));v=v>m?t18Slow(F,v,m,dt):Math.min(m,v+dt);}   // 已經在玩家後面：照一般跟車
 else if(ahead>12||F.s>P.s&&vp<top-.5&&(o.t18h||0)<3)v=Math.min(top,v+1.5*dt);else v=Math.max(0,v-Math.min(2.5,.54*g22Mu(F.s)*G)*dt);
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
{const _g=g24Guard;g24Guard=function(pre,dt){const r=_g.apply(this,arguments);try{t18Tail(pre,dt);}catch(e){if(T18.err++<3)__elog(e,'t18 tail');}return r;};}
try{if(window.__dojo)window.__dojo.t18=T18;}catch(e){}
/* ===== [1.8-TAIL] end ===== */
