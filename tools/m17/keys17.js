/* ===== [1.7-KEYS] 存檔鍵改成 snowdojo. 開頭（一次性搬移）、英文登記不蓋掉既有的鍵 =====
   App 的進度備份只認 snowdojo. 開頭（gameSaveMirror／開機還原）；1.6 的情境練習和 1.7 的新玩法原本用 jdojo. → 還原後成績不見。
   新鍵沒有、舊鍵有 → 複製過去（舊鍵留著不動），搬過一次就記 snowdojo.mig17，之後不再搬（使用者清掉的成績不會又跑回來）。
   放在 [1.6-SVC] 前面：各段落載入時就會讀自己的成績。 */
function k17Migrate(){let n=0;try{const ls=window.localStorage;if(ls.getItem('snowdojo.mig17')==='1')return 0;const old=[];
  for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k&&k.indexOf('jdojo.')===0)old.push(k);}
  for(const k of old){const nk='snowdojo.'+k.slice(6);if(ls.getItem(nk)==null){ls.setItem(nk,ls.getItem(k));n++;}}
  if(old.length)ls.setItem('snowdojo.mig17','1');}catch(e){try{__elog(e,'k17 migrate');}catch(_){}}return n;}
k17Migrate();
// 後面的段落登記英文：全 App 已經有的鍵不動（同一段自己登記過的可以更新）。i18n17Skip＝被擋下、而且英文不一樣的（檢查用）
const I18N17=new Map(),I18N17_SKIP=[];
function i18n17(tag,zh,en){const o=I18N17.get(zh);if(o===tag||!(zh in I18N_EN)){I18N_EN[zh]=en;I18N17.set(zh,tag);}else if(I18N_EN[zh]!==en)I18N17_SKIP.push([tag,zh,en,I18N_EN[zh]]);return zh;}
function i18n17o(tag,o){for(const k in o)i18n17(tag,k,o[k]);return I18N_EN;}
try{if(window.__dojo)Object.assign(window.__dojo,{k17Migrate,I18N17,I18N17_SKIP});}catch(e){}
/* ===== [1.7-KEYS] end ===== */
