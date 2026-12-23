/* ===== [1.8-MERGE] 1.8 整合：各段落之間要互相配合的地方（一定放在最後一段） =====
   ① 英文：很短的樣板（「{0} 號」「換{0}」「{0}到了」…，字面只有 1～2 個字）不能跨過「｜」和句號去套整串。
      原本 HUD 的「路線名｜路段名」剛好以「號」結尾時，整串被渡輪的「{0} 號」（No. {0}）吃掉，變成「No. New Chitose → Sapporo | 新千歲機場 → 國道 36」。
      改了以後照原本的分段翻譯走，每一段都用自己的英文。
   ② 「拿 A」的分子：自由練習沒有等級，成績不會存「—」，只記在「練過」（snowdojo.done）→ 原本永遠差一關湊不滿（37／38）；練過就算。
   ③ 大補帖「冬季規制」加三條雪路重點（二世谷路線會遇到的）：隧道／防雪棚出入口、對向大貨車的雪煙、矢羽根。
   ④ 追車鏡頭的「路邊物件」清單每關重來：有的關（二世谷）不蓋一般街景，清單沒有清掉，會留著上一關（例如市區）的房子，
      鏡頭被看不見的東西擋住、拉到車頂上。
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
try{if(window.__dojo)window.__dojo.m18={M18};}catch(e){m18Log(e,'dojo');}
/* ===== [1.8-MERGE] end ===== */
