/* ===== [2.0-ETC] 柵欄：重播要看得到當時開到哪、撞到要看得出來 =====
   使用者（1.9.1，沖繩）：「哪裡撞到」——結果是「撞上 ETC 柵欄」，重播裡柵欄卻整根升起來，看不出撞在哪。
   原因：重播沒有記柵欄角度，畫面一直用最後的狀態（已經升完）；撞到的時候柵欄也沒有反應。
   ① 重播記下每一支柵欄（ETC、收費站、平交道）的角度，播放時照當時的畫。
   ② 撞到的那一刻：柵欄停在當時的高度，被車往前推歪。只有外觀，判定（多快、開多少算撞到）完全不動。
   ③ 結果說明寫出通過時速和柵欄開了幾成；離柵欄 45～16 公尺還超過 32，教練提醒一次。 */
const E20={err:0,push:1.25,dur:.35,warnV:32};
function e20Log(e,w){if(E20.err++<4){console.warn('[2.0-ETC]',w,e);try{__elog(e,'etc20 '+w);}catch(_){}}}
function e20Arms(){const a=[];try{for(const G of L&&L.etc||[])if(G.bars)a.push(...G.bars);}catch(e){}
 try{if(typeof G19!=='undefined')for(const o of G19.etc||[])if(o.arm)a.push(o.arm);}catch(e){}
 try{for(const g of GRU.gates||[])if(g.arm)a.push(g.arm);}catch(e){}
 try{if(L&&L.key==='icmiss17')for(const ic of EX_IC)for(const g of ic.gates||[])if(g.arm)a.push(g.arm);}catch(e){}   // 錯過交流道：兩個收費站各 3 支
 try{if(L&&L.key==='park'&&G22P.objs){const b=G22P.objs.bars||{};for(const k of['in','out'])if(b[k])a.push(b[k]);}}catch(e){}   // 停車場出入口
 return a;}
{const _o=gameRepObjs;gameRepObjs=function(){const a=_o.apply(this,arguments);try{for(const m of e20Arms())if(m.parent&&!a.includes(m))a.push(m);}catch(e){e20Log(e,'rep');}return a;};}
function e20Gate(lv){const st=lv&&lv._st;if(!st)return null;for(const G of lv.etc||[]){const g=st['etc'+G.s];if(g&&g.hit)return{G,g};}return null;}
// 撞到的瞬間：記下時間、開到幾成、哪一道
{const _t=v19Tick;v19Tick=function(lv,st,c,dt){
  try{if(!guide.demo&&!guide.quiet)for(const G of lv.etc||[]){const g=st['etc'+G.s];if(!g||g.done||g.slow20)continue;const ds=G.s-(c.s+carCorners()[0]);if(ds<45&&ds>16&&c.speed*KMH>E20.warnV){g.slow20=true;coach('太快了！ETC 柵欄前先降到 20','danger',2.2,5);}}}catch(e){e20Log(e,'warn');}
  const r=_t.apply(this,arguments);
  try{const p=st.pend;if(p&&p.reason==='撞上 ETC 柵欄'&&!p.e20){p.e20=1;for(const G of lv.etc||[]){const g=st['etc'+G.s];if(g&&g.done&&Math.abs(G.s-c.s)<12)g.hit={t:stats.t,o:g.read?clamp((stats.t-g.t0)/.7,0,1):0,k:G._sig?Math.max(0,G._sig.lane):0};}}}catch(e){e20Log(e,'hit');}
  return r;};}
function e20Push(t0){return E20.push*(1-Math.pow(1-clamp((stats.t-t0)/E20.dur,0,1),3));}
{const _f=v19Frame;v19Frame=function(){let keep=null;try{if(GR.on)keep=e20Arms().map(m=>[m,m.rotation.x,m.rotation.y,m.rotation.z]);}catch(e){}
  const r=_f.apply(this,arguments);
  try{if(keep)for(const k of keep)k[0].rotation.set(k[1],k[2],k[3]);
   else if(L)for(const G of L.etc||[]){if(!G.bars)continue;const g=L._st&&L._st['etc'+G.s],h=g&&g.hit;G.bars.forEach((b,i)=>{const me=h&&h.k===i;if(me)b.rotation.z=-h.o*1.45;b.rotation.y=me?e20Push(h.t):0;});}}catch(e){e20Log(e,'frame');}
  return r;};}
// 重來：撞歪的柵欄先扶正（高速公路關要等第一步物理才會重設，倒數時看得到還歪著）
{const _s=startRun;startRun=function(){try{for(const G of L&&L.etc||[])for(const b of G.bars||[])b.rotation.y=b.rotation.z=0;for(const o of G19.etc||[])if(o.arm)o.arm.rotation.y=o.arm.rotation.z=0;}catch(e){e20Log(e,'reset');}return _s.apply(this,arguments);};}
// 高速公路關：柵欄沒開還往前開
{const _e=G19_EV.etc;G19_EV.etc=function(sp,e,c,dt,g){const was=!!e.passed,a0=e.ang||0,r=_e.apply(this,arguments);
  try{if(!was&&e.passed&&a0<.6)e.hit20={t:stats.t,a:a0};else if(e.ang!=null&&!e.passed)e.hit20=null;const h=e.hit20;for(const o of G19.etc)if(o.sp===sp){if(h)o.arm.rotation.z=-h.a*Math.PI/2*.96;o.arm.rotation.y=h?e20Push(h.t):0;}}catch(x){e20Log(x,'g19');}return r;};}
{const _w=v19Fail;v19Fail=function(kind){const r=_w.apply(this,arguments);if(kind!=='etc')return r;
  try{let g=null;for(const G of L.etc||[]){const q=L._st&&L._st['etc'+G.s];if(q&&q.done&&q.v>0&&(!g||Math.abs(G.s-sim.s)<Math.abs(g.s-sim.s)))g={s:G.s,q};}if(!g)return r;
   const v=Math.round(g.q.v),o=Math.min(8,Math.round((g.q.read?clamp((stats.t-g.q.t0)/.7,0,1):0)*10));
   return[o>=1?'你撞上了 ETC 柵欄：通過時速 '+v+'，柵欄才打開 '+o+' 成。':'你撞上了 ETC 柵欄：通過時速 '+v+'，柵欄還沒打開。',
    // 結果頁最上面那張卡只放得下這一句：先講下次怎麼做，再講這次差在哪
    '離柵欄 20 公尺就降到 20，看到打開再過。這次時速 '+v+'，'+(o>=1?'柵欄才開 '+o+' 成。':'柵欄還沒開。'),'柵欄感應到車子之後，要再等半秒多才會升起。萬一沒開就停車，不要倒車，按對講機或聽工作人員指示。'];}catch(e){e20Log(e,'fail');return r;}};}
i18n17o('ETC20',{'太快了！ETC 柵欄前先降到 20':'Too fast! Slow to 20 before the ETC gate',
 '你撞上了 ETC 柵欄：通過時速 {0}，柵欄才打開 {1} 成。':'You hit the ETC gate: you passed at {0} km/h and the bar was only {1}0% open.',
 '你撞上了 ETC 柵欄：通過時速 {0}，柵欄還沒打開。':'You hit the ETC gate: you passed at {0} km/h and the bar was still closed.',
 '離柵欄 20 公尺就降到 20，看到打開再過。這次時速 {0}，柵欄才開 {1} 成。':'Be at 20 km/h 20 m before the gate and go once it opens. This time: {0} km/h, bar {1}0% open.',
 '離柵欄 20 公尺就降到 20，看到打開再過。這次時速 {0}，柵欄還沒開。':'Be at 20 km/h 20 m before the gate and go once it opens. This time: {0} km/h, bar still closed.',
 '柵欄感應到車子之後，要再等半秒多才會升起。萬一沒開就停車，不要倒車，按對講機或聽工作人員指示。':'After it detects your car, the bar needs another half second or so to rise. If it stays closed, stop. Do not reverse; press the intercom or follow staff instructions.'});
I18N.pats=null;I18N.memo.clear();
try{if(window.__dojo)window.__dojo.glow20={G:GLOW20,wash:glow20Wash,tex:()=>[lightTex.image,flakeTex.image]};}catch(e){}   // [2.0-GLOW]（在 canvasTex 前面）給自測用
try{if(window.__dojo)window.__dojo.etc20={E20,arms:e20Arms,gate:e20Gate};}catch(e){}
/* ===== [2.0-ETC] end ===== */
