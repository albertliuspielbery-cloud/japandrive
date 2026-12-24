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
try{if(window.__dojo)window.__dojo.m18={M18};}catch(e){m18Log(e,'dojo');}
/* ===== [1.8-MERGE] end ===== */
