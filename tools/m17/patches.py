# [1.7] 整合時要套在各分支區塊上的修正（主控 2026-12-22 核准）。分支有新頭時整塊換掉、再套一次；
#   （舊, 新[, 說明]）；re: 開頭＝正規表示式。找不到舊字串、也沒有新字串 → merge17.py 停下來（分支改寫過，要人看）。
RE='re:'
COMMON={
 # 只補沒有的鍵：後面的段落不能蓋掉全 App 既有的英文（i18n17 見 [1.7-KEYS]）；同一段自己登記過的可以更新
 'obj':('Object.assign(I18N_EN,{','i18n17o(\'%s\',{'),
}
P={
'1.6.1-CRASH':[
 ('要改成右側把這裡設 1（車殼本體、撞左前都不受影響）\nconst C161_FRFIX=0;','使用者 2026-12-23 決定改成右側＝1（車殼本體、撞左前都不受影響）；0＝原本的\nconst C161_FRFIX=1;'),   # 右前重撞：燈罩、玻璃、車牌跟著右側的車殼
 (RE+r'\bc161(NR|Log)\b',r'cr161\1'),                       # 和 [1.6.1-CAR] 的 c161NR／c161Log 同名（後面的會蓋掉前面的）
 ("Object.assign(I18N_EN,{","i18n17o('CRASH',{"),
],
'1.7-SCH':[
 ('const SCH={err:0,dn:new Set(),','const SCH={err:0,dn:new Map(),'),   # 被撞的人記「什麼時候倒的」：重播到撞擊那一刻才倒（跟 [1.7-MERGE] M17.dn 同一個做法）
 ('if(GR.t>=(p.dnT||0)-.01)SCH.dn.add(o.userData.v23k);else SCH.dn.delete(o.userData.v23k);','if(GR.t>=(p.dnT||0)-.01)SCH.dn.set(o.userData.v23k,p.dnT||0);else SCH.dn.delete(o.userData.v23k);'),
 ('if(p.dn)SCH.dn.add(o.userData.v23k);else SCH.dn.delete(o.userData.v23k);try{V.animate','if(p.dn){if(!SCH.dn.has(o.userData.v23k))SCH.dn.set(o.userData.v23k,p.dnT!=null?p.dnT:stats.t);}else SCH.dn.delete(o.userData.v23k);try{V.animate'),
 ('if(a.key&&SCH.dn.has(a.key)){a.down=true;','if(a.key&&SCH.dn.has(a.key)&&c161After(SCH.dn.get(a.key))){a.down=true;'),
 ('const l=Math.hypot(_schD.x,_schD.z)||1,ux=_schD.x/l,uz=_schD.z/l,H=renderer.domElement.clientHeight||innerHeight','const l0=Math.hypot(_schD.x,_schD.z),dn=l0<.35,l=l0||1,ux=dn?0:_schD.x/l,uz=dn?0:_schD.z/l,H=renderer.domElement.clientHeight||innerHeight'),   # 俯視鏡頭（幾乎垂直往下）沒有「前方」可言：只照距離挑，不然車子後面那一半會不見
 ('ux*A[2]+uz*A[3]<Math.cos(SCH_CULL.ang)||Math.abs(key-A[4])>.5','(dn?A[2]||A[3]:ux*A[2]+uz*A[3]<Math.cos(SCH_CULL.ang))||Math.abs(key-A[4])>.5'),
 ("a.down=true;PPL.downs.push(a);","a.down=true;pplDownPrep(a);PPL.downs.push(a);"),   # 新版 PPL 坐姿要先算進度，不然是 NaN
 ("const SE=(zh,en)=>{SCH_EN[zh]=en;I18N_EN[zh]=en;return zh;}","const SE=(zh,en)=>{SCH_EN[zh]=en;i18n17('SCH',zh,en);return zh;}"),
 ("Object.assign(I18N_EN,SCH_EN);","i18n17o('SCH',SCH_EN);"),
 (RE+r'\bhazard-awareness score','hazard-prediction score'),
 ("'Hazard awareness'","'Hazard prediction'"),
],
'1.7-KYT':[
 ("const KS=(zh,en)=>{KYT_EN[zh]=en;I18N_EN[zh]=en;return zh;}","const KS=(zh,en)=>{KYT_EN[zh]=en;i18n17('KYT',zh,en);return zh;}"),
 ("Object.assign(I18N_EN,KYT_EN);","i18n17o('KYT',KYT_EN);"),
],
'1.7-RENT':[
 # 主控決定：改放「情境玩法」，不放基礎必練（免費玩家的「下一關」不會卡在鎖住的關）
 ("queueMicrotask(()=>{try{if(!LEVELS.some(l=>l.key==='rent17'))LEVELS.push(G17R);}catch(e){r17Log(e,'push');}});","queueMicrotask(()=>queueMicrotask(()=>{try{fkRegLevel(G17R,2);}catch(e){r17Log(e,'push');}}));   // [1.7-MERGE] 放「情境玩法」分組"),
 (RE+r"try\{G19_GROUP\.rent17='basic';for\(const O of\[G19_ORDER[^\n]*?r17Log\(e,'group'\);\}\n",""),
 ("R17T('基礎 · 租車還車','Basics · Car rental')","R17T('情境玩法 · 租車還車','Situations · Car rental')"),
 (RE+r"\{const _ir=iapRows;iapRows=function\(\)\{const R=_ir\.apply\(this,arguments\);try\{const has=LEVELS\.some\(l=>l\.key==='rent17'[\s\S]*?r17Log\(e,'iap rows'\);\}return R;\};\}\n","// [1.7-MERGE] 對照表：算在「情境玩法」那一列（[1.7-FORK]），不另外加列\n"),
 ("[R17T('前方','Front'),R17T('後方','Rear'),","[R17T('車頭','Front'),R17T('車尾','Rear'),"),   # 「前方」全 App 是 Ahead:
 ("zoom:R17T('放大','Zoom')","zoom:R17T('拉近','Zoom in')"),                                              # 「放大」全 App 是 Bigger
 (RE+r"jdojo\.rent17","snowdojo.rent17"),
],
'1.7-FORK':[
 (RE+r"1\.7 新玩法：到日本才會遇到的狀況","到日本才會遇到的狀況"),
 (RE+r"情境玩法（1\.7 新玩法）","情境玩法"),
 ("'New in 1.7: situations you only meet in Japan, practised step by step'","'Situations you only meet in Japan, practiced step by step'"),
 (",'情境玩法':'Situations (new in 1.7)'",""),
 ("Object.assign(I18N_EN,{","i18n17o('FORK',{"),
],
'1.7-EXIT':[
 ("Object.assign(I18N_EN,{","i18n17o('EXIT',{"),
 (RE+r"' 分':'0 分'\]","' 分鐘':'0 分鐘']"),("'+{0} 分':'+{0} min','{0} 分':'{0} min'","'+{0} 分鐘':'+{0} min','{0} 分鐘':'{0} min'"),   # 「{0} 分」KYT 是分數
 ("'照指示回頭':'繼續')","'照指示回頭':'繼續往前')"),("'繼續':'Continue'","'繼續往前':'Continue'"),       # 「繼續」是暫停鈕的 Resume
 (RE+r"jdojo\.(ach17|ex17mode)",r"snowdojo.\1"),
],
'1.7-NAV':[
 ("Object.assign(I18N_EN,{","i18n17o('NAV',{"),
 (RE+r"jdojo\.(ach17|nav17lv)",r"snowdojo.\1"),
],
'1.7-FERRY':[
 ("fkRegLevel(G17F,50);","fkRegLevel(G17F,5);"),
 ("if(a)a.remove();if(go)go.style.display='';return;}","if(a)a.remove();if(go&&!$('r17Go'))go.style.display='';return;}"),   # 租車說明頁有自己的開始按鈕：不要把「開始駕駛」又放出來
 ("FYT('基礎 · 汽車渡輪','Basics · Car ferry')","FYT('情境玩法 · 汽車渡輪','Situations · Car ferry')"),
 (RE+r"if\(typeof iapRows==='function'\)\{const _r=iapRows;[\s\S]*?fyLog\(e,'iap'\);\}return R;\};\}\n","// [1.7-MERGE] 對照表：算在「情境玩法」那一列（[1.7-FORK]），不另外加列（原本會出現兩次）\n"),
 (RE+r"jdojo\.ferry17","snowdojo.ferry17"),
],
'1.7-REGION':[
 (RE+r'\bR17\b','RG17'),                                     # 和 [1.7-RENT] 的 const R17 同名（整支 App 語法錯誤）
],
}
# 測試檔、工具也要跟著換的字串（檔名前綴 → 修正）
T={
 'tools/suites/tregion17.js':[(RE+r"(process\.env\.PART\|\|'(?:(?!,win)[^'])*)'\)",r"\1,win')"),
  (" /* ---------- 懶人包 ---------- */\n"," /* ---------- 1.7 新玩法的視窗（tools/m17/region_win.js） ---------- */\n await require('../m17/region_win.js')({open,ok,want,REG,TWRE,zhLeft});\n /* ---------- 懶人包 ---------- */\n")],
 'tools/suites/tcrash161.js':[(RE+r'\bc161(NR|Log)\b',r'cr161\1')],
 'tools/suites/tkyt17.js':[("holdPref:'portrait',season:'other'","holdPref:'portrait',region:'tw',season:'other'")],   # 沒選地區會跳出地區視窗蓋住畫面
 'tools/suites/tschool17.js':[("holdPref:'portrait',season:'other'","holdPref:'portrait',region:'tw',season:'other'")],
 'tools/suites/trent17.js':[(RE+r"jdojo\.rent17","snowdojo.rent17"),
  ("registered in basic group, not free',lv.i>=0&&lv.group==='basic'","registered in 情境玩法 group, not free',lv.i>=0&&lv.group==='play17'"),
  ("const row=rows.find(t=>/^租車到還車/.test(t));","const row=rows.find(t=>/^情境玩法/.test(t));"),
  ("compare sheet: 租車到還車 row (free —, full ✓); basics row still ✓',!!r.row&&/—/.test(r.row)&&/✓/.test(r.row)","compare sheet: counted in 情境玩法 row (free 1/4); basics row still ✓',!!r.row&&/1\\/4/.test(r.row)&&/4/.test(r.row)"),
  ("rows.find(t=>/rental/i.test(t))","rows.find(t=>/^Situations/i.test(t))"),("ok('en compare-sheet row translated',/rental/i.test(iapRow)","ok('en compare-sheet row translated',/^Situations/i.test(iapRow)"),
  ("/前方|Front/.test(r2.txt)","/車頭|Front/.test(r2.txt)")],
 'tools/suites/texit17.js':[(RE+r"jdojo\.(ach17|ex17mode)",r"snowdojo.\1"),("if(s<g.sR)return 60;if(s<g.sW1-10)return 40;","if(s<g.sN-20)return 60;if(s<g.sW1-10)return 40;")],   # 匝道速限 40（[1.7-MERGE] ⑥）
 'tools/suites/tnav17.js':[(RE+r"jdojo\.(ach17|nav17lv)",r"snowdojo.\1")],
 'tools/suites/tferry17.js':[(RE+r"jdojo\.ferry17","snowdojo.ferry17"),
  ("filter(t=>/汽車渡輪/.test(t)):[];o.basic","filter(t=>/^情境玩法|汽車渡輪/.test(t)):[];o.basic"),("r.row.length===1&&/—/.test(r.row[0])","r.row.length===1&&/1\\/4/.test(r.row[0])")],
}
