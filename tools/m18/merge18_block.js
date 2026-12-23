/* ===== [1.8-MERGE] 1.8 整合：各段落之間要互相配合的地方（一定放在最後一段） =====
   ① 英文：很短的樣板（「{0} 號」「換{0}」「{0}到了」…，字面只有 1～2 個字）不能跨過「｜」和句號去套整串。
      原本 HUD 的「路線名｜路段名」剛好以「號」結尾時，整串被渡輪的「{0} 號」（No. {0}）吃掉，變成「No. New Chitose → Sapporo | 新千歲機場 → 國道 36」。
      改了以後照原本的分段翻譯走，每一段都用自己的英文。
   ② 「拿 A」的分子：自由練習沒有等級，成績不會存「—」，只記在「練過」（snowdojo.done）→ 原本永遠差一關湊不滿（37／38）；練過就算。
   原始碼 tools/m18/merge18_block.js，python3 tools/m18/merge18.py block 放進 index.html。測試 tools/suites/tmerge18.js。 */
const M18={err:0};
function m18Log(e,w){if(M18.err++<8){console.warn('[1.8-MERGE]',w,e);try{__elog(e,'m18 '+w);}catch(_){}}}
/* ---------- ① 短樣板 ---------- */
{const _c=i18nCompile;i18nCompile=function(){_c.apply(this,arguments);for(const p of I18N.pats)if(p.w<=2&&!p.html)p.re=new RegExp(p.re.source.split('([\\s\\S]+?)').join('([^。｜]+?)'));};I18N.pats=null;I18N.memo.clear();}
/* ---------- ② 拿 A 的分子 ---------- */
m17A=function(){try{const n=LEVELS.filter(l=>best[l.key]==='A'||l.free&&gameIsDone(l.key)).length,t=gameProg().all[1],a=document.querySelector('#gmHomeX .u26-certs .u26-ch span'),b=document.querySelector('#gmPane_levels .u26-acount');if(a)u26Txt(a,'全部 '+n+'／'+t+' 關');if(b)u26Txt(b,'拿 A：'+n+'／'+t);}catch(e){m18Log(e,'count');}};
try{if(window.__dojo)window.__dojo.m18={M18};}catch(e){m18Log(e,'dojo');}
/* ===== [1.8-MERGE] end ===== */
