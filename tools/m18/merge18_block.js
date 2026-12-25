/* ===== [1.8-MERGE] 1.8 整合：各段落之間要互相配合的地方（一定放在最後一段） =====
   ① 英文：很短的樣板（「{0} 號」「換{0}」「{0}到了」…，字面只有 1～2 個字）不能跨過「｜」和句號去套整串。
      原本 HUD 的「路線名｜路段名」剛好以「號」結尾時，整串被渡輪的「{0} 號」（No. {0}）吃掉，變成「No. New Chitose → Sapporo | 新千歲機場 → 國道 36」。
      改了以後照原本的分段翻譯走，每一段都用自己的英文。
   ② 「拿 A」的分子：自由練習沒有等級，成績不會存「—」，只記在「練過」（snowdojo.done）→ 原本永遠差一關湊不滿（37／38）；練過就算。
   ③ 大補帖「冬季規制」加三條雪路重點（二世谷路線會遇到的）：隧道／防雪棚出入口、對向大貨車的雪煙、矢羽根。
   ④ 追車鏡頭的「路邊物件」清單每關重來：有的關（二世谷）不蓋一般街景，清單沒有清掉，會留著上一關（例如市區）的房子，
      鏡頭被看不見的東西擋住、拉到車頂上。
   ⑤ 對向車和救護車一出現就疊在一起（1.7 就有的），兩邊都要看：
      a 箱根：救護車原本有找空位，但接著被拉回「平交道前」的固定位置（約前方 150 m），那裡剛好有對向車就疊上去 → 在允許的範圍裡挑離別的車最遠的位置。
      b 對向車在前方 220～320 m 隨機放回時，也先看那裡有沒有救護車、警車、消防車、巴士：會疊到就換位置（最多 5 次），還是不行就晚 1 秒。
   ⑥ 小螢幕橫拿（667 寬）：教練的話一長（約 13 個字以上）就蓋到「視角」「雪地模式」按鈕，每一關都會（1.7 就有的）→ 最寬只到按鈕列左邊，放不下就折成兩行。只動橫拿。
   ⑦ 開車中跳出來的卡片（結果卡、結果頁、卡住、加油、小題、收費站對話、拍照鈕、突擊危險預知…）常常就在踏板、方向盤的位置：手指還沒放開就按到。
      手指是從踏板、方向盤、畫面上按下去的，放開時不算按到卡片；剛放開踏板 0.6 秒內再點的（分段踩煞車）也不算；整頁的結果卡是 0.9 秒，還要等手指全部放開。
   ⑧ 箱根、八甲田有結冰的路：用夏季胎最高給 B（跟其他雪地路線一樣；日本除了沖繩，積雪、結冰的路都規定要雪胎或雪鏈）。
   原始碼 tools/m18/merge18_block.js，python3 tools/m18/merge18.py block 放進 index.html。測試 tools/suites/tmerge18.js。 */
const M18={err:0};
function m18Log(e,w){if(M18.err++<8){console.warn('[1.8-MERGE]',w,e);try{__elog(e,'m18 '+w);}catch(_){}}}
/* ---------- ① 短樣板 ---------- */
{const _c=i18nCompile;i18nCompile=function(){_c.apply(this,arguments);for(const p of I18N.pats)if(p.w<=2&&!p.html)p.re=new RegExp(p.re.source.split('([\\s\\S]+?)').join('([^。｜]+?)'));};I18N.pats=null;I18N.memo.clear();}
/* ---------- ② 拿 A 的分子 ---------- */
m17A=function(){try{const n=LEVELS.filter(l=>best[l.key]==='A'||l.free&&gameIsDone(l.key)).length,t=gameProg().all[1],a=document.querySelector('#gmHomeX .u26-certs .u26-ch span'),b=document.querySelector('#gmPane_levels .u26-acount');if(a)u26Txt(a,'全部 '+n+'／'+t+' 關');if(b)u26Txt(b,'拿 A：'+n+'／'+t);}catch(e){m18Log(e,'count');}};
/* ---------- ③ 大補帖：雪路重點 ---------- */
// 出處：NEXCO 中日本「橋の上やトンネルの出入り口などは…路面が滑りやすい」「手前で十分にスピードを落として」 https://www.c-nexco.co.jp/special/snow/notes.html ；防雪棚出入口（国道 230 号）：札幌開發建設部 Sapporo Scenic Byway 地圖，見 tools/niseko18/設計.md
//   大貨車：北海道開發局冬季駕駛指南 https://www.hkd.mlit.go.jp/ky/ki/keikaku/ud49g70000002apz-att/huyu_e.pdf ；矢羽根：乗りものニュース https://trafficnews.jp/post/129622
const M18_BOOK={'<b>隧道、防雪棚（スノーシェルター）的出入口</b>特別容易滑：裡面的路是乾的，一出來可能就是冰。在裡面就先慢下來。':'<b>Entrances and exits of tunnels and snow shelters (スノーシェルター)</b> are especially slippery: the road is dry inside, but there may be ice right outside. Slow down while you are still inside.',
 '<b>對向來了大貨車</b>：它捲起的雪會讓你一下子看不到路。看到就先放慢、靠左；看不見的那一兩秒，方向盤握直，不要急煞。':'<b>When a large truck comes toward you</b>, the snow it blows up can hide the road for a moment. Slow down and keep left as soon as you see it. While you can\'t see, hold the wheel straight and don\'t brake hard.',
 '<b>路邊上方的紅白箭頭（矢羽根）</b>指著道路的邊緣：雪大到看不出路邊時，跟著它開。':'<b>The red-and-white arrows above the roadside (矢羽根)</b> point at the edge of the road: when snow hides the edge, follow them.'};
try{const c=BOOK.find(x=>x[0]==='冬季規制');for(const k in M18_BOOK)if(c&&!c[1].includes(k))c[1].push(k);i18n17o('MERGE18',M18_BOOK);}catch(e){m18Log(e,'book');}
/* ---------- ④ 鏡頭的路邊物件清單 ---------- */
{const _b=buildWorld;buildWorld=function(){F24P.marks.length=0;return _b.apply(this,arguments);};}
/* ---------- ⑤ 對向車和救護車出現的位置 ---------- */
{const _a=g23Amb;g23Amb=function(e,c){const was=e.ph,r=_a.apply(this,arguments);try{if(!M18.any&&e.hkA!=null&&e.ph==='come'&&was!=='come'){const lo=c.s+120,hi=Math.max(lo,Math.min(e.as,e.hkA)),L0=g24FolList().filter(F=>F.sys!=='amb'&&F.d<.6).map(F=>[F.s,F.hl]);
   const gap=x=>{let m=99;for(const[s,h]of L0)m=Math.min(m,Math.abs(s-x)-h-3);return m;};let b=hi,g=gap(hi);if(g<8)for(let x=hi;x>=lo;x-=3){const q=gap(x);if(q>g+.5){g=q;b=x;}}
   if(b!==e.as){e.as=b;if(G23.amb&&G23.amb._proxy===e)G23.amb.as=b-130;g23Place(emgObj(e.v||'amb'),b,e.ad,Math.PI);M18.amb=(M18.amb||0)+1;}}}catch(q){m18Log(q,'amb');}return r;};}
// 同一條車道（橫向會碰到）、前後太近就不行：緊急車輛比一般車快，後面多留一點，不要一出現就被追上。s 大的那邊＝對向車的後面
function m18Free(t){const hl=t.half||2.2,D=t.obj.userData.dims,hw=D?D.wid/2:.85,d=t.d==null?-LANE:t.d,hit=(s,x,l,w,bk)=>Math.abs(x-d)<hw+w+.3&&t.s>s-hl-l-bk&&t.s<s+hl+l+12;
 for(const F of g24FolList())if(F.o!==t&&hit(F.s,F.d,F.hl,F.hw,12))return false;
 for(const e of G23.ev||[])if(e.k==='amb'&&e.ph==='come'&&e.as!=null&&hit(e.as,e.ad==null?-LANE:e.ad,4,1.25,30))return false;
 return true;}
{const _s=spawnOncoming;spawnOncoming=function(t,c){for(let k=0;k<5;k++){const r=_s.apply(this,arguments);if(!r||M18.any)return r;let ok=true;try{ok=m18Free(t);}catch(e){m18Log(e,'free');}if(ok)return r;M18.dup=(M18.dup||0)+1;t.active=false;t.obj.visible=false;}return false;};}
/* ---------- ⑥ 橫拿：教練的話不蓋到上面的按鈕列（按鈕列置中，寬度＝--m9barw） ---------- */
{const S='#app.touch-mode #hud:not(.f18-on) .coach{';gameCss('@media (orientation:landscape){html.gm-app '+S+'box-sizing:border-box;max-width:calc(50vw - var(--m9barw,260px) / 2 - var(--sal,0px) - 20px)!important}}'+
 '@media (orientation:landscape) and (max-height:560px){.gm-fs-l '+S+'font-size:18px!important;line-height:1.25!important;padding-top:5px;padding-bottom:5px}.gm-fs-xl '+S+'font-size:18px!important;line-height:1.25!important;padding-top:5px;padding-bottom:5px}}'+   // 大字：折成兩行時不碰到下面的關卡卡片
 '@media (orientation:landscape) and (max-width:740px){.gm-fs-l '+S+'font-size:16.5px!important}.gm-fs-xl '+S+'font-size:16.5px!important}}'+
 '@media (orientation:landscape) and (max-width:600px){html.gm-app '+S+'top:calc(var(--sat) + 114px)!important;max-width:calc(50vw - 24px)!important}}');}   // 568 寬（SE 放大顯示）：按鈕列左邊只剩 7 個字寬 → 放到關卡卡片下面
// 按鈕列的寬度原本一秒量一次：換關後「雪地模式」鈕出現／消失的那一下就重量，第一句話才不會用到舊的寬度
{const _u=updateHud;updateHud=function(){const r=_u.apply(this,arguments),b=M18.snowB||(M18.snowB=$('tSnow'));if(b&&b.hidden!==M18.snowH){M18.snowH=b.hidden;gameM9BarWidth();}return r;};}
/* ---------- ⑦ 跳出來的卡片：不要接到開車的手指 ---------- */
const M18T={downs:new Map(),done:new Map(),open:new WeakMap(),last:null,run:-1e9,up:-1e9,any:-1e9,n:0},M18_CARD='.overlay:not(#menu),.f18-ov,.g19-fuel,.sch-qz,.r17,.ex-talk,.fy-ov,.hd18-shot,.kyt-tapl',M18_FULL='.f18-ov,#result,#demoEnd';
const m18Road=el=>!!(el&&el.closest&&(el.closest('#hud')||el===renderer.domElement)),m18Drive=el=>m18Road(el)&&!el.closest('button');   // drive：踏板、方向盤、拖視角（HUD 裡不是按鈕的地方，或 3D 畫面）；any：連 HUD 上的按鈕、提示也算
{const D=M18T.downs,now=e=>e.timeStamp||performance.now(),stop=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();M18T.n++;};
 addEventListener('pointerdown',e=>{const t=e.target,c=t&&t.closest&&t.closest(M18_CARD);if(e.isPrimary)D.clear();   // 第一根手指按下＝沒有別的手指還按著（漏收放開也不會一直擋）
  const r={card:c,drive:!c&&m18Drive(t),any:!c&&m18Road(t),bad:false,touch:e.pointerType!=='mouse'};
  if(c&&e.isTrusted&&r.touch){const full=!!c.closest(M18_FULL);let held=false;for(const q of D.values())if(q.any)held=true;const o=M18T.open.get(c);r.bad=(full?held||now(e)-M18T.any<900:now(e)-M18T.up<600)||!!o&&now(e)-o.t<500;}
  D.set(e.pointerId,r);M18T.last=r;if(r.bad)stop(e);},true);
 const up=e=>{const t=now(e),r=D.get(e.pointerId);if(!r){if(e.pointerType!=='mouse')M18T.up=M18T.any=t;return;}D.delete(e.pointerId);if(M18T.done.size>20)M18T.done.clear();M18T.done.set(e.pointerId,r);M18T.last=r;if(r.drive)M18T.up=t;if(r.any)M18T.any=t;if(r.bad)stop(e);};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 addEventListener('click',e=>{if(!e.isTrusted||!e.detail)return;const r=M18T.done.get(e.pointerId)||M18T.last,c=r&&r.touch&&e.target&&e.target.closest&&e.target.closest(M18_CARD);if(c&&(r.bad||r.card!==c))stop(e);},true);   // 手指是在別的地方（或上一張卡片）按下去的，不算按到這張；鍵盤（detail 0）不管
 addEventListener('blur',()=>D.clear());document.addEventListener('visibilitychange',()=>D.clear());
 // 開車中跳出來的卡片，打開後 0.5 秒內不收點擊（手指沒按著、剛好要去踩踏板的那一下也不算）；從選單、按鈕自己點開的不擋。結果頁在開完之後約 0.5～1 秒才出現，所以看 2.5 秒內有沒有在開
 const O=M18T.open,see=el=>{const v=!el.hidden&&el.getClientRects().length>0,o=O.get(el),t=performance.now();if(v&&!o.v){o.v=1;o.t=t-M18T.run<2500?t:-1e9;}else if(!v)o.v=0;},
  ob=new MutationObserver(R=>{for(const r of R)see(r.target);}),watch=el=>{if(!O.has(el)){O.set(el,{v:0,t:-1e9});ob.observe(el,{attributes:true,attributeFilter:['hidden','class']});}see(el);},
  ad=new MutationObserver(R=>{for(const r of R)for(const n of r.addedNodes)if(n.nodeType===1&&n.matches(M18_CARD))watch(n);});
 document.querySelectorAll(M18_CARD).forEach(watch);for(const p of[document.body,$('app'),$('hud')])if(p)ad.observe(p,{childList:true});
 const _rf=runFrame;runFrame=function(){if(state==='run')M18T.run=performance.now();return _rf.apply(this,arguments);};}
/* ---------- ⑧ 有積雪或結冰的關：用夏季胎都有警告、最高 B（以前只有立「冬用タイヤ規制」牌子的路線會壓成 B） ----------
   雪地關＝[r2-E1] 的 g20Winter（雪地必練、雪地進階、冬季路線）＋交通規則（最後 300 m 是壓雪）＋自己有季節的箱根、八甲田。
   自由練習、打滑練習場是給人比較輪胎的，只警告、不壓成績；富士山、日光只有結霜和落葉，說明頁有寫，不算。 */
const M18_TIRE='這一關有積雪或結冰的路：日本（沖繩除外）規定要用雪胎或裝雪鏈，用夏季胎最高只給 B。',M18_PLAY=['free','pad'];i18n17('MERGE18',M18_TIRE,'This level has snowy or icy roads: everywhere in Japan except Okinawa you need snow tires or chains there, so summer tires get a B at most.');
{const _w=g20Winter;g20Winter=function(lv){return _w(lv)||!!(lv&&lv.key==='rules');};}
function m18TireEval(lv){if(!lv||lv._m18ev||lv.quiz||typeof lv.evaluate!=='function'||M18_PLAY.includes(lv.key))return;lv._m18ev=true;const _e=lv.evaluate;
 lv.evaluate=function(){const r=_e.apply(this,arguments);if(r&&r.grade==='A'&&!lv._g20ev&&g20SummerInWinter(lv)){r.grade='B';r.lines=[M18_TIRE].concat(r.lines||[]);}return r;};}   // _g20ev＝有牌子的路線，照原本那一句
{const _s=startRun;startRun=function(){try{m18TireEval(LEVELS[levelIdx]);}catch(e){m18Log(e,'tire');}return _s.apply(this,arguments);};}
const M18_ICY=['hakone','hakkoda'];   // 自己有季節的路線，[r2-E1] 的「雪地用夏季胎」警告沒有算進去：說明頁和開始時照其他雪地關一樣警告
{const _s=g20SummerInWinter;g20SummerInWinter=function(lv){lv=lv||LEVELS[levelIdx];return _s(lv)||!!(lv&&M18_ICY.includes(lv.key)&&settings.tires==='summer');};}
i18n17('MERGE18',G20_TC,'⚠ Summer tires aren\'t legal on snow or ice: use snow tires or chains.');
{const _x=v19BriefExtra;v19BriefExtra=function(){const r=_x.apply(this,arguments);try{g20TireNote();}catch(e){m18Log(e,'note');}return r;};}   // 說明頁裡的輪胎鈕按了也要更新警告
// 路線一開始就會說第一段路的話，會把警告蓋掉 → 等它說完再說一次（同一句 8 秒內重複會被略過，所以等 8.5 秒）
{const _s=startRun;startRun=function(){const r=_s.apply(this,arguments),lv=LEVELS[levelIdx];M18.twT=performance.now();M18.tw=!!(lv&&(lv.group==='trip'||lv.key==='rules')&&!guide.demo&&g20SummerInWinter(lv));return r;};
 const _u=updateHud;updateHud=function(){const r=_u.apply(this,arguments);if(M18.tw&&state==='run'&&stats.t>4&&performance.now()>Math.max(coachUntil,M18.twT+8500)){M18.tw=false;coach(G20_TC,'danger',5,4);}return r;};}
/* ---------- ⑨ 英文結果頁「想拿 A：」：程式接的是目標去掉第一句，字典只有整句 → 從整句的英文取後半 ---------- */
function m18Goal(lv){const g=lv&&lv.goal,h=g?g.replace(/^.*?。/,''):'';if(!h||h===g||I18N_EN['想拿 A：'+h])return;let e=I18N_EN[h];if(!e){e=(I18N_EN[g]||'').replace(/^.*?[.!?]\s+/,'').replace(/^(Grade A|For an A): */,'');if(!e||e===I18N_EN[g])return;e=e[0].toUpperCase()+e.slice(1);I18N_EN[h]=e;}I18N_EN['想拿 A：'+h]='For an A: '+e;}
queueMicrotask(()=>queueMicrotask(()=>{for(const l of LEVELS)m18Goal(l);}));{const _f=finish;finish=function(){try{m18Goal(L);}catch(e){m18Log(e,'goal');}return _f.apply(this,arguments);};}
/* ---------- ⑪ 渡輪船艙：車漆每半秒閃一下（1.7 起） ----------
   v22EnvLate 每 30 格把車漆的反射換回天空，排在船艙換反射（fyEnv）的後面 → 那一格看到的是天空的反射。在船艙裡就不要換 */
{const _l=v22EnvLate;v22EnvLate=function(){if(FY.envOn)return;return _l.apply(this,arguments);};}
/* ---------- ⑩ 街景的牆「看得到＝撞得到」 ----------
   圍牆、樹籬、門柱、房子外牆、看板腳都併成一大塊一大塊的街景；原本的碰撞掃描只看單獨的物件（≤30 m），大塊的不登記，靠「車開不到」。
   但有的路口缺口是蓋完街景之後才打開的（租車到還車、跟著日文導航開、紅綠燈右轉…）→ 看得到、撞不到。
   做法：碰撞表建好後，大塊街景在離路面 0.6 m 切一刀，直立的面（有垂直的邊、頂端 ≥0.8 m）而且車開得到、還沒登記的，照切出來的線登記；兩面夾著的（牆的前後面）併成一片。
   草叢、灌木、三角錐這類矮的或軟的跟原本一樣不登記。只動登記，畫面不變；一關只算一次。檢查：tmerge18 ONLY=wall（tools/m18/wallscan.js）。 */
// 開得到，而且再往外 0.15 m 還是開得到：貼在護欄、雪牆、匝道護欄這條線上的不算（那些本來就有自己的碰撞，擦到是刮、陷進去，不是撞牆）
const m18Open=(s,d)=>s2Reach(s,d)&&s2Reach(s,d+(d>0?.15:-.15));
const M18W={on:true,w:null,b:[],ms:0,cells:0,seg:0,tri:0};
function m18WallCells(){const C={},B=new Map();let n=0,y0=1e9,y1=-1e9;
 C.f=new Set();const N=Math.ceil(totalLen/3)+1,op=[new Uint8Array(N),new Uint8Array(N)];for(let i=0;i<N;i++)for(let q=0;q<2;q++)if(s2Reach(i*3,q?4.4:-4.4)||s2Reach(i*3,q?8:-8))op[q].fill(1,Math.max(0,i-4),Math.min(N,i+5));   // 先找有缺口的里程（前後各多看 12 m），那裡才細看；彎道外側隔得比較開，多切幾份
 const put=(s,d)=>{const p=posAt(s,d),k=Math.floor(p.x/4)*65536+Math.floor(p.z/4),f=Math.floor(p.x)*65536+Math.floor(p.z);n++;if(!B.has(k))B.set(k,[s|0,pts[s|0].y]);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)C.f.add(f+i*65536+j);};
 for(let s=0;s<totalLen;s+=2)for(const d of[-4.2,4.2])if(s2Reach(s,d))put(s,d);   // 路肩外的軟草坡、軟雪（車身陷得進去 0.45 m）：看板腳、柱子
 for(let i=0;i<N;i++)if(op[0][i]||op[1][i]){const m=2+Math.ceil(26*Math.abs((pts[Math.min(i*3,pts.length-1)]||{}).curv||0));for(let u=0;u<m;u++)for(let k2=0;k2<2;k2++)if(op[k2][i])for(let d=3.3;d<13;d+=1.05){const s=Math.min((i+u/m)*3,totalLen-1),q=k2?1:-1;if(s2Reach(s,d*q))put(s,d*q);}}
 C.n=n;if(!n)return C;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;const U=[];for(const[k,q]of B){const a=Math.round(k/65536),b=k-a*65536;U.push([a,b,q]);a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
 const R=4;a0-=R;b0-=R;const w=a1+R-a0+1,h=b1+R-b0+1,I=new Int32Array(w*h).fill(-1),E=new Uint8Array(w*h).fill(255);   // 往外 16 m：長的牆只有一端在開得到的地方
 for(let u=0;u<U.length;u++){const[a,b]=U[u];for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const e=i*i+j*j,c=(a+i-a0)*h+b+j-b0;if(e<E[c]){E[c]=e;I[c]=u;}}}
 C.at=(x,z)=>{const a=Math.floor(x/4)-a0,b=Math.floor(z/4)-b0;return a<0||b<0||a>=w||b>=h?-1:a*h+b;};C.I=I;C.E=E;C.U=U;C.big=(x,z)=>{for(let a=Math.floor(x/4);a<Math.floor(x/4)+8;a++)for(let b=Math.floor(z/4);b<Math.floor(z/4)+8;b++){const p=a-a0,q=b-b0;if(p>=0&&q>=0&&p<w&&q<h&&I[p*h+q]>=0)return true;}return false;};C.y0=y0;C.y1=y1;return C;}
function m18WallSegs(C){const out=[],v=new THREE.Vector3(),bb=new THREE.Box3(),X=[0,0,0],Y=[0,0,0],Z=[0,0,0],big=new Map(),isB=(a,b)=>{const k=a*65536+b;let q=big.get(k);if(q===undefined)big.set(k,q=C.big(a*32,b*32));return q;};
 world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSprite||o.name==='fkRail'||o.userData.hdWall||o.userData.nis)return;   // 匝道護欄、雪之迴廊的雪牆、防雪棚：自己有碰撞
  const u=o.userData,m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m===MAT.terrain||m===MAT.tree||m===MAT.birch||m===MAT.twig||m.depthWrite===false||m.transparent&&m.opacity<.5||u.dims)return;
  for(let p=o;p&&p!==world;p=p.parent)if(!p.visible&&!(p===o&&(u.s2||u.v21s||u.v25)))return;   // 街景塊會照遠近藏起來，還是算有
  const g=o.geometry,P=g.attributes.position;if(!P)return;if(g.boundingBox)bb.copy(g.boundingBox);else{if(!g.boundingSphere)g.computeBoundingSphere();g.boundingSphere.getBoundingBox(bb);}bb.applyMatrix4(o.matrixWorld);if(!isFinite(bb.min.x)||!(u.s2||bb.max.x-bb.min.x>30||bb.max.z-bb.min.z>30))return;   // 小的原本的掃描已經看過
  let hit=false;for(let a=Math.floor(bb.min.x/32);a<=Math.floor(bb.max.x/32)&&!hit;a++)for(let b=Math.floor(bb.min.z/32);b<=Math.floor(bb.max.z/32);b++)if(isB(a,b)){hit=true;break;}if(!hit)return;M18W.tri=(M18W.tri||0)+(g.index?g.index.count:P.count)/3;
  const I=g.index&&g.index.array,n=I?I.length:P.count,il=P.isInterleavedBufferAttribute,A=il?P.data.array:P.array,sd=il?P.data.stride:P.itemSize,of=il?P.offset:0,e=o.matrixWorld.elements,id=e[0]===1&&e[5]===1&&e[10]===1&&!e[12]&&!e[13]&&!e[14]&&!e[4]&&!e[8];
  for(let t=0;t+2<n;t+=3){if(id){const a=A[(I?I[t]:t)*sd+of+1],b=A[(I?I[t+1]:t+1)*sd+of+1],d=A[(I?I[t+2]:t+2)*sd+of+1];if(a<C.y0+.8&&b<C.y0+.8&&d<C.y0+.8||a>C.y1+.6&&b>C.y1+.6&&d>C.y1+.6)continue;}let c=-1;if(id){const j=(I?I[t]:t)*sd+of,w=C.at(A[j],A[j+2]);if(w<0||(c=C.I[w])<0)continue;}for(let i=0;i<3;i++){const j=(I?I[t+i]:t+i)*sd+of;let x=A[j],y=A[j+1],z=A[j+2];if(!id){v.set(x,y,z).applyMatrix4(o.matrixWorld);x=v.x;y=v.y;z=v.z;}X[i]=x;Y[i]=y;Z[i]=z;}
   for(let i=0;i<3&&c<0;i++){const w=C.at(X[i],Z[i]);if(w>=0)c=C.I[w];}if(c<0)continue;c=C.U[c][2];const h=c[1]+.6,hi=Math.max(Y[0],Y[1],Y[2]);if(hi<h+.2||Math.min(Y[0],Y[1],Y[2])>h)continue;
   let up=false;const r=[];for(let i=0;i<3;i++){const j=(i+1)%3;if(Math.abs(X[i]-X[j])<.012&&Math.abs(Z[i]-Z[j])<.012&&Math.abs(Y[i]-Y[j])>.3)up=true;if(Y[i]>h!==Y[j]>h){const f=(h-Y[i])/(Y[j]-Y[i]);r.push(X[i]+(X[j]-X[i])*f,Z[i]+(Z[j]-Z[i])*f);}}
   if(!up||r.length<4)continue;const nq=Math.max(1,Math.ceil(Math.hypot(r[2]-r[0],r[3]-r[1])/.9));let nr=false;for(let i=0;i<=nq&&!nr;i++){nr=C.f.has(Math.floor(r[0]+(r[2]-r[0])*i/nq)*65536+Math.floor(r[1]+(r[3]-r[1])*i/nq));}if(!nr)continue;   // 切到的線附近要真的開得到
   const L=out[out.length-1],q=[r[0],r[1],r[2],r[3],c[0]];if(!(L&&m18WallJoin(L,q)))out.push(q);}});return out;}
// 兩段在同一條線上、頭尾相接（或重疊）→ 併進第一段
function m18WallJoin(a,b){let ux=a[2]-a[0],uz=a[3]-a[1];const l=Math.hypot(ux,uz),m=Math.hypot(b[2]-b[0],b[3]-b[1]);if(m<.004)return true;if(l<.004){a[0]=b[0];a[1]=b[1];a[2]=b[2];a[3]=b[3];return true;}
 if(m>l){ux=b[2]-b[0];uz=b[3]-b[1];}const k=Math.max(l,m);ux/=k;uz/=k;const w=(x,z)=>(x-a[0])*uz-(z-a[1])*ux;if(Math.abs(w(b[0],b[1]))>.015||Math.abs(w(b[2],b[3]))>.015||Math.abs(w(a[2],a[3]))>.015)return false;const t=(x,z)=>(x-a[0])*ux+(z-a[1])*uz,A=[0,t(a[2],a[3])].sort((p,q)=>p-q),B=[t(b[0],b[1]),t(b[2],b[3])].sort((p,q)=>p-q);
 if(B[0]>A[1]+.06||B[1]<A[0]-.06)return false;const lo=Math.min(A[0],B[0]),hi=Math.max(A[1],B[1]),x=a[0],z=a[1];a[0]=x+ux*lo;a[1]=z+uz*lo;a[2]=x+ux*hi;a[3]=z+uz*hi;return true;}
const _m18m=new THREE.Matrix4(),m18Ppl=()=>{const o=[];for(const g of[world,scene])for(const m of g.children)if(m.isInstancedMesh&&m.visible&&(m.userData.v23||m.userData.ppl||m.userData.p14))for(let i=0;i<m.count;i++){m.getMatrixAt(i,_m18m);o.push([_m18m.elements[12],_m18m.elements[14]]);}return o;};
const m18WallOK=()=>M18W.on&&!!world&&!!L&&!L.pad&&!L.quiz&&!L.fy17&&!!pts&&pts.length>=4;
function m18WallPre(){const t0=performance.now(),C=m18WallCells(),t1=performance.now();M18W.cells=C.n;M18W.tri=0;const S=C.n?m18WallSegs(C):[];M18W.raw=S.length;M18W.t=[t1-t0,performance.now()-t1].map(Math.round);M18W.pre={w:world,S};}
function m18WallBoxes(){if(!M18W.pre||M18W.pre.w!==world)m18WallPre();const t2=performance.now();let S=M18W.pre.S;M18W.pre=null;if(!S.length){M18W.ms=0;return[];}
 // 車開得到、還沒登記的才留（每一段照 0.4 m 取樣）
 const old=[...N5.stat,...(SNG.w===world?SNG.boxes||[]:[]),...(TN.world===world?TN.boxes||[]:[]),...(ST.boxes||[])],H=new Map(),hk=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8);for(const b of old){const r=(b.r||Math.hypot(b.hl,b.hw))+.2;for(let i=Math.floor((b.x-r)/8);i<=Math.floor((b.x+r)/8);i++)for(let j=Math.floor((b.z-r)/8);j<=Math.floor((b.z+r)/8);j++){const k=i*65536+j;let q=H.get(k);if(!q)H.set(k,q=[]);q.push(b);}}
 const has=(x,z)=>(H.get(hk(x,z))||[]).some(b=>{const dx=x-b.x,dz=z-b.z;return Math.abs(dx*b.fx+dz*b.fz)<=b.hl+.12&&Math.abs(dx*b.lx+dz*b.lz)<=b.hw+.12;});
 // 附近的每一段路（路口轉彎前、轉彎後，髮夾彎的上下層）各看一次：回傳開得到的那幾段的里程範圍；壓到任何一段的車道就不要
 const R=new Map();for(let i=0;i<pts.length;i+=2){const k=Math.floor(pts[i].x/16)*65536+Math.floor(pts[i].z/16);let a=R.get(k);if(!a)R.set(k,a=[]);a.push(i);}
 const legs=(x,z)=>{const a=Math.floor(x/16),b=Math.floor(z/16),I=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const w=R.get((a+i)*65536+b+j);if(w)I.push(...w);}I.sort((p,q)=>p-q);const o=[];let bi=-1,bd=1e18;for(let j=0;j<=I.length;j++){if(j&&(j===I.length||I[j]-I[j-1]>8)){if(bd<324)o.push(bi);bd=1e18;}if(j<I.length){const p=pts[I[j]],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;bi=I[j];}}}return o;};
 const look=(q,f)=>{const n=Math.max(1,Math.ceil(Math.hypot(q[2]-q[0],q[3]-q[1])/.4)),X=[],o=[];for(let i=0;i<=n;i++)X.push([q[0]+(q[2]-q[0])*i/n,q[1]+(q[3]-q[1])*i/n]);if(f&&X.every(p=>has(p[0],p[1])))return null;
  const m=X[n>>1];for(const b of legs(m[0],m[1])){let h=b,go=false,s0=1e9,s1=-1e9;for(let u=0;u<=n;u++){const i=u<=n-(n>>1)?(n>>1)+u:n-u;if(i===(n>>1)-1)h=b;const p=X[i],l=locate(p[0],p[1],h);h=l.i;if(Math.abs(l.d)<2.4&&l.s>0&&l.s<totalLen)return null;if(m18Open(l.s,l.d)&&(!f||!has(p[0],p[1])))go=true;s0=Math.min(s0,l.s);s1=Math.max(s1,l.s);}if(go)o.push([s0,s1]);}return o.length?o:null;};
 S=S.filter(q=>look(q,true));for(let r=0;r<3;r++){const n=S.length,G=new Map(),N=[],k2=(x,z)=>Math.round(x*5)*1e6+Math.round(z*5);for(const q of S){let ok=false;for(const[x,z]of[[q[0],q[1]],[q[2],q[3]]])for(let i=-1;i<=1&&!ok;i++)for(let j=-1;j<=1&&!ok;j++)for(const p of G.get(k2(x+i*.2,z+j*.2))||[])if(p!==q&&!p.x&&m18WallJoin(p,q)){ok=true;for(const e of[[p[0],p[1]],[p[2],p[3]]]){const k=k2(e[0],e[1]);let a=G.get(k);if(!a)G.set(k,a=[]);if(!a.includes(p))a.push(p);}break;}if(ok)continue;N.push(q);for(const e of[[q[0],q[1]],[q[2],q[3]]]){const k=k2(e[0],e[1]);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(q);}}S=N;if(S.length===n)break;}
 M18W.seg=S.length;S.sort((a,b)=>Math.hypot(b[2]-b[0],b[3]-b[1])-Math.hypot(a[2]-a[0],a[3]-a[1]));
 // 長的先登記；跟它平行、離 0.7 m 內、蓋在同一段的（牆的另一面）併進去加厚；短的（柱子的每一面、牆的側面）已經被蓋到就不要，不然合成一根柱子
 const B=[];for(const q of S){const l=Math.hypot(q[2]-q[0],q[3]-q[1]),cx=(q[0]+q[2])/2,cz=(q[1]+q[3])/2;let ok=false;for(const b of B){const dx=cx-b.x,dz=cz-b.z,f=dx*b.fx+dz*b.fz,w=dx*b.lx+dz*b.lz;if(Math.abs(f)>b.hl+.3||Math.abs(w)>b.hw+.7)continue;if(l<.7){if(Math.abs(w)<=b.hw+.12){ok=true;break;}
    if(b.hl<.35&&Math.hypot(dx,dz)<.6){for(const[x,z]of[[q[0],q[1]],[q[2],q[3]]]){const F=(x-b.x)*b.fx+(z-b.z)*b.fz,W=(x-b.x)*b.lx+(z-b.z)*b.lz,f0=Math.min(-b.hl,F),f1=Math.max(b.hl,F),w0=Math.min(-b.hw,W),w1=Math.max(b.hw,W);b.x+=b.fx*(f0+f1)/2+b.lx*(w0+w1)/2;b.z+=b.fz*(f0+f1)/2+b.lz*(w0+w1)/2;b.hl=(f1-f0)/2;b.hw=(w1-w0)/2;}ok=true;break;}continue;}
   const pr=Math.abs((q[2]-q[0])*b.lx+(q[3]-q[1])*b.lz)/l;if(pr>.03||Math.abs(f)+l/2>b.hl+.15)continue;const w0=Math.min(-b.hw,w),w1=Math.max(b.hw,w);b.x+=b.lx*(w0+w1)/2;b.z+=b.lz*(w0+w1)/2;b.hw=(w1-w0)/2;ok=true;break;}
  if(ok)continue;const b=mkOBB(cx,cz,Math.atan2(q[2]-q[0],q[3]-q[1]),Math.max(l/2,.02),.02);b.q4=q[4];B.push(b);}
 const out=[];for(const b of B){b.hl=Math.max(b.hl,.06);b.hw=Math.max(b.hw,.06);if(b.hl>15)continue;const r=look([b.x-b.fx*b.hl,b.z-b.fz*b.hl,b.x+b.fx*b.hl,b.z+b.fz*b.hl,b.q4],false);if(!r)continue;b.kind=Math.max(b.hl,b.hw)<=.6?'pole':'big';b.r=Math.hypot(b.hl,b.hw);b.h=1.5;b.m18w=1;for(const w of r)out.push(Object.assign({},b,{s0:w[0],s1:w[1]}));}
 M18W.ms=+(performance.now()-t2).toFixed(1);return out;}
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _nr=n5StatNear;n5StatNear=function(cb){let P=null;return _nr(B=>{if(B.ppl){P=P||m18Ppl();if(!P.some(q=>(q[0]-B.x)**2+(q[1]-B.z)**2<.36))return;}cb(B);});};
 const _st=startRun;startRun=function(){const r=_st.apply(this,arguments);try{if(state==='run'&&M18W.w!==world&&m18WallOK())m18WallPre();}catch(e){m18Log(e,'wall pre');}return r;};   // 按「開始」時先切好（慢的部分），不要壓在開車的第一格
 const _sb=n5StatBuild;n5StatBuild=function(){
  const r=_sb.apply(this,arguments);
  // 人是一組一組畫的（InstancedMesh），掃描時站在那裡會被登記成固定的柱子。店門口站著的人本來就該撞得到；走路的人（通學路的小朋友）走掉後柱子還留在玩家車道旁邊 → 記住是人，撞的當下那裡沒有人就不算
  if(M18W.on&&world&&N5.stat){const P=m18Ppl();if(P.length)for(const b of N5.stat)if(b.kind==='pole'&&!b.m18w&&P.some(q=>(q[0]-b.x)**2+(q[1]-b.z)**2<.16))b.ppl=1;}
  if(!m18WallOK()||!N5.stat)return r;
  try{if(M18W.w!==world){M18W.w=world;M18W.b=[];M18W.b=m18WallBoxes();}for(const b of M18W.b){N5.stat.push(b);for(let k=Math.floor((b.s0-2)/10);k<=Math.floor((b.s1+2)/10);k++){let a=N5.statB.get(k);if(!a)N5.statB.set(k,a=[]);a.push(b);}}N5.statN=N5.stat.length;}catch(e){m18Log(e,'wall');}return r;};})));
/* ---------- ⑫ 街景不要蓋在鋪面上（加油站前院、人行道、水溝、主線路面） ----------
   房子、店、圍牆、樹是照「離路多遠」放的，不知道旁邊有加油站前院、岔路和加寬車道的人行道；彎道內側的院子前緣是直的，兩個角會伸到路緣。1.7 就這樣，標準和高畫質都有。
   做法：位置和亂數照原本消耗（別的地方的街景一間都不會變），只有壓到鋪面的才改 —— 房子、店、樹、花叢：不畫；院子（圍牆、門柱）：前緣縮回鋪面外側，不到 0.9 m 就不做院子。
   碰撞是照畫出來的登記（⑩ 和 [1.8-TREE]），所以跟著一起不見。
   日文導航兩個斜岔路口，岔路旁的整排假房子照岔路排，有 7、8 間壓在正確路線的車道上（車會穿過去）→ 壓到主線的拿掉。檢查：tools/m18/placescan.js、tmerge18 ONLY=place。 */
const M18P={on:true,q:[],ft:[],mute:0,g:null,n:{prop:0,back:0,yard:0,tree:0,house:0}};
const M18_YARD={rent17:[[547,605,3.2,14.4]]},M18_LAMP={rent17:[[547,605,1],[812,902,1]]},M18_WALK={jnav17:1,right18:1},M18_BACK={right18:[[670,-12.9,1],[894,-11.1,2]]};   // 前院：s0,s1,d0,d1（左正右負）；要避開岔路人行道的關；市區原本的房子壓到加寬車道的人行道：往後退幾公尺
function m18At(x,z){let G=M18P.g;if(!G||G.pts!==pts){G=M18P.g={pts,m:new Map()};for(let i=0;i<pts.length;i+=3){const k=Math.floor(pts[i].x/24)*65536+Math.floor(pts[i].z/24);let a=G.m.get(k);if(!a)G.m.set(k,a=[]);a.push(i);}}
 let b=-1,bd=1e18;const a=Math.floor(x/24),c=Math.floor(z/24);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=G.m.get((a+i)*65536+c+j);if(q)for(const k of q){const d=(pts[k].x-x)**2+(pts[k].z-z)**2;if(d<bd){bd=d;b=k;}}}return b<0?null:locate(x,z,b);}
// 1＝前院、2＝岔路或人行道、3＝主線的路肩和水溝、0＝都不是；m＝多留多少
function m18Paved(x,z,m){const l=m18At(x,z),lv=L;if(!l||!lv)return 0;for(const y of M18_YARD[lv.key]||[])if(l.s>y[0]-m&&l.s<y[1]+m&&l.d>y[2]-m&&l.d<y[3]+m)return 1;
 if(M18_WALK[lv.key]&&FK.lv===lv){const w=2.75+m;for(const b of FK.B){if(x<b.bx0-w||x>b.bx1+w||z<b.bz0-w||z>b.bz1+w)continue;if(fkInB(b,x,z))return 2;for(const e of b.E)if(fkSegD(x,z,e[0][0],e[0][1],e[1][0],e[1][1]).d<w)return 2;}
  if(lv.key==='right18'&&l.d<0)for(const D of RT_DEF)if(D.rt&&l.s>D.X-108&&l.s<D.X+2&&-l.d<BANK+3*rtW(D,Math.min(l.s,D.X))+w)return 2;if(lv.key==='right18')for(const D of RT_DEF)if(l.s>D.X-6&&l.s<D.X+RT_L+6&&Math.abs(l.d)<6.5+m)return 2;}
 return Math.abs(l.d)<5.8+m?3:0;}
// 中央分隔的路段（富士的高速公路）：右邊的樓要讓開對向車道（中心 8.6 m、外側 12.45 m），原本固定離路中心 9～11.5 m，會壓在對向的外側車道上（1.7 就這樣）。visCityBuildings、v25CityList 共用
function m18HwOut(sd,a,b){if(!M18P.on||sd>0||!L||!L.hw)return 0;let k=0;for(let s=a-2;s<=b+2;s+=2)k=Math.max(k,gameHwK(L,s));return 4.2*k;}
// 平交道的軌道（垂直穿過路，寬 3.4 m、左右各 80 m）、「止まれ」路口的橫路（寬 10 m、左右各 32 m）上不長樹
const m18Rails=()=>(typeof GRU!=='undefined'&&GRU.spots||[]).filter(q=>q.k==='rail'||q.k==='stop').map(q=>{const a=q.k==='rail',p=posAt(clamp(q.s+(a?4.5:6),0,totalLen),0);return{x:p.x,z:p.z,h:p.h,w:a?2.1:5.2,l:a?82:33};});
const m18OnRail=(T,x,z)=>T.some(p=>{const dx=x-p.x,dz=z-p.z,sn=Math.sin(p.h),cs=Math.cos(p.h);return Math.abs(dx*sn+dz*cs)<p.w&&Math.abs(dx*cs-dz*sn)<p.l;});
function m18RailTrees(){if(!M18P.on||!world||!pts)return;const T=m18Rails();if(!T.length)return;const M=new THREE.Matrix4(),P=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);
 world.traverse(o=>{if(!o.isInstancedMesh)return;const m=o.material,u=o.userData;if(!(u.f24||treeIMs.includes(o)||m===MAT.tree||m===MAT.birch||m===MAT.twig))return;let ch=false;for(let i=0;i<o.instanceMatrix.count;i++){o.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0)continue;P.setFromMatrixPosition(M);if(m18OnRail(T,P.x,P.z)){o.setMatrixAt(i,Z);ch=true;M18P.n.rail=(M18P.n.rail||0)+1;}}if(ch)o.instanceMatrix.needsUpdate=true;});}
const m18PvLv=()=>M18P.on&&!!L&&!!pts&&(!!M18_YARD[L.key]||!!M18_WALK[L.key]);
const m18Dry=C=>Object.assign({},C,{s2dry:true,TB:[],L9:[],L:[],E:[],W:[]});
function m18Mute(f){S2.dry++;M18P.mute++;try{return f();}finally{S2.dry--;M18P.mute--;}}
try{
 // 放東西之前一定先問 V21S.ok(s,d,r)：記住剛剛問過、可以放的圓 ＝ 接下來這件東西的地基
 const _pr=v21sPrep;v21sPrep=function(){const r=_pr.apply(this,arguments);M18P.rt=m18Rails();M18P.q=[];M18P.ft=[];M18P.n={prop:0,back:0,yard:0,tree:0,house:M18P.n.house};if(m18PvLv()){const ok=V21S.ok;V21S.ok=function(s,d,rr){const y=ok.apply(this,arguments);if(y)M18P.q.push([s,d,rr||0]);return y;};}return r;};
 const _p=v21sProp;v21sProp=function(s,d,prio,fn,yaw){const Q=M18P.q;M18P.q=[];if(!m18PvLv()||M18P.mute)return _p.apply(this,arguments);let F=Q.filter(q=>Math.abs(q[0]-s)<9&&Math.abs(q[1]-d)<2.5);if(!F.length)F=[[s,d,.3]];
  const hit=F.some(([a,b,r])=>{const t=(x,y)=>{const p=posAt(clamp(x,0,totalLen),y),k=m18Paved(p.x,p.z,0);return k===1||k===2&&r>.5;};if(t(a,b))return true;for(let i=0;i<8;i++)if(t(a+Math.cos(i*Math.PI/4)*r,b+Math.sin(i*Math.PI/4)*r))return true;return false;});
  // 公寓一樓外廊的柱子在房子前面 1.3 m：柱子會站在人行道上的，整棟往後退一點（只移畫的位置，其他照舊）
  if(!hit){let k=0;for(const b of M18_BACK[L.key]||[])if(Math.abs(b[0]-s)<2&&Math.abs(b[1]-d)<1)k=b[2];const sg=d<0?-1:1;if(M18_WALK[L.key]&&F.length===3&&Math.abs(F[0][2]-3.9)<1e-6)while(k<2.4&&F.some(q=>{const p=posAt(clamp(q[0],0,totalLen),q[1]-sg*(5.2-k));return m18Paved(p.x,p.z,0)>=2;}))k+=.3;
   if(!k)return _p.apply(this,arguments);M18P.n.back++;for(const q of F){const a=posAt(clamp(q[0],0,totalLen),q[1]),b=posAt(clamp(q[0],0,totalLen),q[1]+sg*k);M18P.ft.push([a.x,a.z,b.x-a.x,b.z-a.z]);}return _p.call(this,s,d,prio,C=>{const T=C.T;return fn(Object.assign(C,{T:a=>{const p=T(a);return[p[0]-C.Zx*k,p[1],p[2]-C.Zz*k];}}));},yaw);}
  M18P.n.prop++;for(const q of F){const a=posAt(clamp(q[0],0,totalLen),q[1]);M18P.ft.push([a.x,a.z]);}return _p.call(this,s,d,prio,C=>m18Mute(()=>fn(m18Dry(C))),yaw);};
 const _t=hqTree;hqTree=function(sp,x,y,z){if(M18P.mute)return;if(M18P.on&&M18P.rt&&M18P.rt.length&&m18OnRail(M18P.rt,x,z))return;if(m18PvLv()){const k=m18Paved(x,z,.2);if(k===1||k===2){M18P.n.tree++;M18P.ft.push([x,z]);return;}}return _t.apply(this,arguments);};
 // 地基清單（V22.foot）：地面的影子、路邊的貓和雞照這張表放 → 沒畫的拿掉、往後退的跟著退。貓和雞是照這張表抽籤的：抽籤用原本的整張表，不然別的地方的貓也會跟著換位置（右轉關的彎道因此多一隻，超過三角形上限）
 const m18Ft=f=>{for(const q of M18P.ft)if(Math.abs(q[0]-f[0])<.05&&Math.abs(q[1]-f[1])<.05)return q.length<3?[]:q;return null;};
 const _cu=v21sClearUnder;v21sClearUnder=function(){const r=_cu.apply(this,arguments);try{M18P.foot=null;m18RailTrees();if(M18P.ft.length&&m18PvLv()&&V22.foot){M18P.foot=V22.foot;V22.foot=V22.foot.map(f=>{const q=m18Ft(f);return q?q.length?[f[0]+q[2],f[1]+q[3],...f.slice(2)]:null:f;}).filter(Boolean);}}catch(e){m18Log(e,'foot');}return r;};
 const _am=v23Ambient;v23Ambient=function(){const F=M18P.foot,F1=V22.foot;if(!F||!m18PvLv())return _am.apply(this,arguments);V22.foot=F;let r;try{r=_am.apply(this,arguments);}finally{V22.foot=F1;}
  try{V23C.stat=(V23C.stat||[]).filter(a=>{const m=/^amb(\d+)_/.exec(a.key),q=m&&F[+m[1]]&&m18Ft(F[+m[1]]);if(!q)return true;if(!q.length)return false;a.x+=q[2];a.z+=q[3];return true;});}catch(e){m18Log(e,'amb');}return r;};
 // 路燈每 45 m 一支、離路 5 m：加油站前院、還車場裡的（s570、840、885）正好擋在開進去的路線上 → 拿掉（桿、燈、光暈、地上的光）
 const _bl=visBuildLamps;visBuildLamps=function(lv){const r=_bl.apply(this,arguments);try{const Z=M18P.on&&lv&&M18_LAMP[lv.key],im=VISL.im;if(Z&&im&&VISL.list.length){const M=new THREE.Matrix4(),P=new THREE.Vector3(),keep=[];
   VISL.list.forEach((h,i)=>{im.getMatrixAt(i,M);P.setFromMatrixPosition(M);const l=m18At(P.x,P.z);if(l&&Z.some(z=>l.s>z[0]&&l.s<z[1]&&l.d*z[2]>0)){if(VISL.glow)VISL.glow.geometry.attributes.position.setXYZ(i,0,-999,0);return;}keep.push([M.clone(),h]);});
   if(keep.length<VISL.list.length){const n=new THREE.InstancedMesh(im.geometry,im.material,Math.max(1,keep.length));keep.forEach((k,i)=>n.setMatrixAt(i,k[0]));n.count=keep.length;n.frustumCulled=false;n.name=im.name;Object.assign(n.userData,im.userData);im.parent.add(n);im.parent.remove(im);VISL.im=n;VISL.list=keep.map(k=>k[1]);}}}catch(e){m18Log(e,'lamp');}return r;};
 const _nk=nkTreesAdd;nkTreesAdd=function(){const r=_nk.apply(this,arguments);try{m18RailTrees();}catch(e){m18Log(e,'rail');}return r;};
 const _l=hqLot;hqLot=function(C,R,o){if(!M18P.on||M18P.mute||S2.dry||!C||!C.T||C.s2dry||!L||!pts)return _l.apply(this,arguments);
  const hd=o.dp/2,y0=o.yard>14&&!o.open?3:o.open?Math.max(3,o.yard-.4):Math.min(o.yard,7.5),lw=(o.lotW||o.w+1.6)/2;if(y0<.9)return _l.apply(this,arguments);
  const bad=y=>[-1,-.5,0,.5,1].some(k=>{const p=C.T([k*lw,0,hd+y-.1]);return m18Paved(p[0],p[2],0)>0;});let y=y0;while(y>=.9&&bad(y))y-=.25;if(y===y0)return _l.apply(this,arguments);
  M18P.n.yard++;m18Mute(()=>_l.call(this,m18Dry(C),R,o));if(y<.9)return;return _l.call(this,C,rng((Math.round(C.x*7.3)*73856093^Math.round(C.z*7.3)*19349663)>>>0),Object.assign({},o,{yard:y,open:false}));};
 // 日文導航：岔路旁的假房子（牆、屋頂各一個 InstancedMesh，順序一樣）
 {const _b=nvBuild;nvBuild=function(grp){const r=_b.apply(this,arguments);try{if(M18P.on){const I=grp.children.filter(o=>o.isInstancedMesh&&o.geometry.type==='BoxGeometry'),M=new THREE.Matrix4(),v=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0),out=new Set();M18P.n.house=0;
   const w=I[0];if(w)for(let i=0;i<w.count;i++){w.getMatrixAt(i,M);let hit=false;for(let a=-4;a<=4&&!hit;a++)for(let b=-4;b<=4&&!hit;b++){v.set(a/8,0,b/8).applyMatrix4(M);const l=m18At(v.x,v.z);if(l&&Math.abs(l.d)<6.2&&l.s>0&&l.s<totalLen)hit=true;}if(hit)out.add(i);}
   for(const o of I)if(o.count===w.count){for(const i of out)o.setMatrixAt(i,Z);o.instanceMatrix.needsUpdate=true;}M18P.n.house=out.size;}}catch(e){m18Log(e,'nv house');}return r;};}
}catch(e){m18Log(e,'place');}
/* ---------- ⑬ 教練示範：上坡車重、雪地輕踩油門爬不動，一直停在半路（碓氷 s568 的 8% 壓雪上坡，露營車） ----------
   教練想往前（油門 0.12 以上、沒踩煞車）、D 檔、又幾乎沒動（上坡慢到時速 7 以下）3 秒以上 → 油門慢慢加深；輪子打滑就放輕；動起來再慢慢收回。
   該停的地方（停止線、號誌、跟車、等人過）教練給的是煞車或 0 油門，一律歸零，不會往前衝。正常起步 3 秒內就動了，開法跟以前一樣；「雪坡起步」本來就在教輕踩起步，不套用。 */
const M18C={on:true,t:-1,w:0,b:0};const M18_CLIMB='上坡開不動：油門慢慢加深，輪子打滑就放輕';i18n17('MERGE18',M18_CLIMB,"Not climbing: press the throttle a little deeper, and ease off if the tires slip");
try{const _cp=coachPolicy;coachPolicy=function(){const f=_cp.apply(this,arguments);try{if(!M18C.on||!f||!L||L.fy17||L.pad||L.quiz||L.key==='start')return f;const c=sim,dt=c.t-M18C.t;M18C.t=c.t;if(dt<0||dt>.3){M18C.w=M18C.b=0;return f;}
  if(!(f.thr>=.12)||f.brk>0||c.hold||c.gear==='R'){M18C.w=M18C.b=0;return f;}
  const u=c.u,slip=c.trcOn||c.spin;if(u<(L.grade(clamp(c.s,0,totalLen))>.03?2:.8))M18C.w+=dt;else if(u>3)M18C.w=0;
  if(M18C.w>3&&u<2.2)M18C.b=slip?Math.max(0,M18C.b-.3*dt):Math.min(.55,M18C.b+.18*dt);else if(u>3.5)M18C.b=Math.max(0,M18C.b-.05*dt);
  if(M18C.b>0){f.thr=Math.min(.9,f.thr+M18C.b);if(u<2.2&&M18C.b>.06&&!guide.quiet)guide.say=M18_CLIMB;}}catch(e){m18Log(e,'climb');}return f;};}catch(e){m18Log(e,'coach climb');}
try{if(window.__dojo)window.__dojo.m18={M18,M18T,M18W,M18P,M18C};}catch(e){m18Log(e,'dojo');}
/* ===== [1.8-MERGE] end ===== */
