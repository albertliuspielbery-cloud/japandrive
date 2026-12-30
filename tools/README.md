# tools：測試與截圖工具

開發用，不會打包進 App。都在 headless Chromium 裡跑 repo 根目錄的 `index.html`。

## 安裝

```bash
cd tools && npm install          # 只需要 playwright-core 1.47.0
```

- 瀏覽器：用 headless Chromium＋swiftshader（WebGL 軟體繪圖），參數 `--use-angle=swiftshader --enable-unsafe-swiftshader`。
  預設找 `/opt/pw-browsers/chromium_headless_shell-*/*/headless_shell`（目前環境是 `chromium_headless_shell-1194`）。
  其他位置：設 `CHROMIUM=<執行檔路徑>`，或 `PW_BROWSERS=<資料夾>`。沒有的話可以 `npx playwright-core install chromium-headless-shell`。
- three.js、Barlow 字型用 repo 裡的 `app/vendor/`，不用上網。
- 截圖合成要 Python 3＋Pillow、Noto Sans CJK 字型（預設 `/usr/share/fonts/opentype/noto`，可設 `CJK_FONT_DIR`）。
- 一次只開一個瀏覽器，腳本要依序跑，不要平行。

## 檔案

| 檔案 | 用途 |
|---|---|
| `gen_pages.js` | 從 `index.html` 產生測試頁到 `tools/work/`：`test.html`（中文、略過同意卡）、`testC.html`（保留同意流程）、`appT.html`（App 模式）、`en_*.html`（英文）、`ens_*.html`（英文＋`__I18N_SRC_READ`） |
| `lib/env.js` | 共用路徑（Chromium、three.js、index.html、App 打包、工作資料夾）。被 require 時會把工作目錄切到 `tools/work` |
| `suites/` | 回歸測試 t2、t11、t15、t20–t37（沒有 t34，已移除；t37＝v25 效能：選單 20 fps、120 Hz 限 60、省電 tier 1、陰影取樣快取、路人模型預建）、ts1、ts19、tview、tap2、tapp、tfx、tclose、t23ui、tiap、tcrash（v24.2 碰撞分輕重、卡住提示卡；1.0.1 加：貼牆踩煞車／停好不出卡、總相對速度 >30 km/h 算事故、示範不算輕撞）、tmerge（1.0.1 整合：卡住卡 × v26 關閉、暫停／結果頁、重播／示範構圖、選單 20 fps × 分頁、路人預建；`VW`／`VH` 換尺寸）、tl10n_full（v24.1 送審前的版本；部分 @en 預期值還是 v24 的，見下方「已知問題」；t30、t31、t35 寫死 GAME_VERSION '24.1'，升版要一起改）。`tapp.js` 也提供假 Capacitor 給其他測試；`fxstub.js` 給 t28；`l10n_ok.json` 是英文裡刻意保留的日文詞 |
| `suites/tfuji.js` | 1.3 新路線「東京 → 富士山・河口湖」：關卡建得起來（熱門路線、完整版、地區、湖、富士山、落葉）、教練從頭開到終點停進停車格（要 A）、評分項目（出隧道、觀光區、入彎、落葉／結霜、違規停車、沒停好）、導航地名與出口看板、標準／高畫質／極高沒有錯誤、英文沒漏翻。用 App 打包，`ONLY=build,drive,eval,nav,hq,en` 只跑部分。截圖：`tools/fuji/shots.js`＋`compose.py`（輸出 /home/claude/out13/fuji/）；`tools/fuji/batch1.sh` 依序跑（每段各自拿鎖） |
| `suites/tkyoto.js` | 1.4 新路線「京都 → 嵐山」：建得起來（熱門路線、完整版、河、橋、山、格子貼圖、一方通行↑、方向牌）、教練開到停車格要 A、事件都有發生（公車出站、行人、小孩、腳踏車、貨車、斑馬線、人力車）、評分（故意超公車、開快）、貨車遇對向車會等、撞人力車、導航、三種畫質＋人潮分級、NPC 看得到＝撞得到、靜止人潮都在牆外、英文、富士／沖繩標誌改成日本標誌。`ONLY=build,drive,eval,nav,hq,npc,en,sign` |
| `kyoto/` | 1.4 新路線「京都 → 嵐山」（[1.4-KYOTO]）：`batch.sh tkyoto tghost tstreet tturn13 tui13 tfuji tview selftest`（依序跑、各自拿鎖，輸出 work/kyoto/t/）、`shots.js <tag> <hq> [WxH] [場景]`（F1–F4＝完成圖，有 HUD）、`signshot.js`（路線標誌改前／改後）、`perfpts.js <hq> [key] [s,…｜key:s,…]`（路線上定點量 draw call／三角形；`NOCROWD=1` 不畫人潮）、`tris.js <hq> <s>`（一幀三角形最多的物件）、`mapshot.js`、`probe.js`、`probe2.js <s> <d>`（某位置附近的物件）、`compose.py`（第一階段預覽圖） |
| `suites/tsmoke13.js` | 1.3 撞車白煙（[1.3-SMOKE]）：三種畫質 × 追車／車內，輕撞／重撞（停下、繼續開）後白煙持續時間、最大不透明度、畫面中央遮蓋（依 shader 公式算的格子遮蓋）、鏡頭與車之間的粒子數、連撞上限、重來／換關／重練／重播／回選單／放回車道／拖回車道清除、暫停、真的撞進結果頁後會淡出。`APP_HTML` 指到改前打包可量改前數字（判定會 FAIL），`JSON=` 存數字。截圖：`tools/smoke13/shots.js <tag> [on]`（撞後 0.5／1.5／3／5 秒，頁內畫有煙／沒煙兩次量中央像素遮蓋）＋`compose.py <改前> <改後> <輸出> [改前 JSON] [改後 JSON]` → /home/claude/out13/smoke/ |
| `nikko/` | 1.5 新路線「日光いろは坂」兩關（[1.5-NIKKO]，key `nikko` 上山／`nikko2` 下山）：原始碼 `nikko.js`，`python3 tools/nikko/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`batch.sh tnikko tghost ts19 tmap l10n comp tview selftest`（依序、各自拿鎖，輸出 work/nikko/t/）；`shots.js <tag> <hq> [WxH] [場景]`（G1–G6＝完成圖；F1–F4＝設計預覽原型；`hp`／`sign`／`bus`／`at` 參數擺鏡頭、巴士）、`signshot.js`（標誌圖存 PNG）、`probe.js`／`probe2.js`／`probe3.js`（浮空物件、往下打射線看地面是誰、N5 路邊碰撞盒是誰）、`compose.py`（設計預覽圖）、`final.py`（完成圖 → /home/claude/out15/nikko/final/） |
| `svc16/` | 1.6 情境練習（[1.6-SVC]，自助加油＋投幣停車場，大補帖「停車與加油」標題下的卡片）：原始碼 `svc16.js`，`python3 tools/svc16/inject.py` 放到 index.html 檔尾（已有就整段換掉）；測試 `suites/tsvc16.js`（`ONLY=zh,lock,en,phone`；`SHOT=<資料夾>` 另存截圖）；`final.py` 合成完成圖；`preview.html`＋`shot.js` 是第一階段設計預覽 |
| `emg16/` | 1.6 讓緊急車輛、裝雪鏈、事故處理練習（[1.6-EMG]）：原始碼 `emg16.js`，`python3 tools/emg16/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`batch.sh temg16 tghost tview t31 t33 selftest`（依序跑、各自拿鎖，輸出 work/emg16/t/）；`final_shots.js`＋`compose_final.py`（完成圖 → out16/emg）；`proto.html`／`shots_board.js`（設計預覽）、`shot.js`（改前的救護車） |
| `big161/` | 1.6.1 大型車與二輪升級（[1.6.1-BIG]）：原始碼 `big161.js`，`python3 tools/big161/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`studio.js <tag> [hq]`（關卡裡實際的大車搬進棚拍：前／後 3/4、側面，量各 LOD 三角形；`APP_HTML` 指改前打包＝改前）、`studio2.js <tag>`（腳踏車三種變體棚拍、沖繩路邊機車）、`tris.js [hq]`（各車型近／中／遠三角形 → `work/big161/tris_<hq>.json`）、`perfveh.js <tag> <hq>`（大車在眼前 15～25 m 時的每幀 render／frame 時間）、`perfab.js <off|on>`（改前／改後交錯量「繪製＋等 GPU 畫完」時間，比較準；輸出 `work/big161/perfab_<hq>.json`）、`studio3.js <tag>`（電車棚拍：通勤電車、箱根登山電車、京都小電車；改前＝原本模型）、`compose.py`（改前／改後對照 1～5 → /home/claude/out161/big/）、`batch.sh tghost ts19 t31 t36 tnpc16 temg16 tsnowgap trest16 perfb perfa selftest`（輸出 `work/big161/t/`；改前打包放 `work/big161/base/`）；`tfoot.js`（交叉審查修正：路邊速克達／機車每個頂點都在追車鏡頭碰撞圓裡、有平交道的關卡載入時就建好電車高細節版；`ONLY=foot,train`、`LV`、`HQS`）、`batch_fix.sh tfoot tfootbase tghost t31 thakone tmove selftest`（輸出 `work/big161/t/fix_*.log`） |
| `rail19/` | 1.9 護欄新外形（[1.9-RAIL]）：原始碼 `rail.js`，`python3 tools/rail19/inject.py` 放進 index.html（排在 [1.8.1-FLICK] 前面）；接法、種類、工具見 `tools/rail19/README.md`。測試 `suites/trail19.js`（`ONLY=line,hit,pop,off,mem`） |
| `nck161/` | 1.6.1 新車兩台（[1.6.1-NCK]）：高頂輕自動車 `keiht`（雙側電動滑門）、輕卡車 `keitr`（貨斗、後驅／四驅），一般租車免費可選。原始碼 `nck161.js`（造型＝builder `nckSpec`＋參數表 `NCK_P`，`CAR_SPECS[k]` 和 LOD 用的 `k+'lo'`）＋`i18n.js`（英文）＋`thumbs.js`（選車小圖，`node tools/carimg/render.js && python3 tools/nck161/thumbs.py`），`python3 tools/nck161/inject.py` 放到檔尾（已有就整段換掉）。`batch.sh build thumbs ck pv pick pickb tnew t31 t36 tghost ts19 l10n trest16 selftest`（依序、各自拿鎖，輸出 work/nck161/t/；`pickb` 用 main 的打包＝加入前）；`preview.js`（外觀三視角＋三角形）、`ckshots.js`（車內／追車）、`pickshot.js`（選車視窗）→ `compose.py`（對照圖 → /home/claude/out161/nck/）。測試 `suites/tnewcar161k.js`（`PART=ui,save,drive,phys,model,ck,en`），掛勾 `window.__dojo.nck161` |
| `car161/` | 1.6.1 小型車升級（[1.6.1-CAR]：車殼細節、NPC 車牌、LOD、街景停的車改車型、計程車、輕自動車改一般高度）：原始碼 `car161.js`，`python3 tools/car161/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`run.sh <腳本> …`（拿鎖跑）；`lodshot.js`（單車前後近照＋LOD 0/1/2、三角形，`TYPES=`）；`inv.js`（各車型三角形）；`survey.js <tag> <off\|on\|ultra> <關卡:s:秒[:季節[:near\|chase\|player\|scene\|taxi[:距離[:x:z]]]]>,…`（遊戲中截圖，`APP_HTML` 指改前打包＝改前）；`compose.py`（改前／改後 1080×1920）；`chain.sh`／`chain2.sh shots perf tests`（截圖、[1.5-PERF] measure.js 改前改後、測試依序跑，輸出 work/car161/）；`batch.sh <測試…>`；輕自動車選車小圖用 `tools/carimg/render.js` 重拍後量化寫在 car161.js |
| `sch17/` | 1.7 新玩法 3「通學路（スクールゾーン）」（[1.7-SCH]，key `school17`，基礎必練、免費）＋玩法 4 KYT 的注入：原始碼 `sch17.js`（KYT 在 `../kyt17/kyt17.js`），`python3 tools/sch17/inject.py` 依序放到 index.html 檔尾（已有就整段換掉）；`batch.sh build tschool tkyt t31 t36 tview ts19 tghost trest16 perf selftest`（依序、各自拿鎖，輸出 work/sch17/t/）；`dev.js [off|on] [s,…] [ck] [seed]`（教練開完整關＋途中截圖；`ASK=1` 停在看標誌小題截圖、`RES=1` 截結果頁）、`look.js <key> <s,…>`（任一關定點截圖）、`final.js [off|on]`（給使用者核准的實際畫面 → work/sch17/final/）＋`compose.py`（直式對照圖 → /home/claude/out17/a/） |
| `sch17/tri.js`、`sch17/dump.js`、`sch17/sim.py`、`sch17/ras.c` | [1.7-SCH] 三角形預算：`tri.js` 開教練跑完整關，每個點列出「誰畫了多少三角形」（畫面／影子／鏡子分開）；`dump.js` 把街景網格倒出來，`sim.py`＋`ras.c` 離線試剔除規則（省多少、少掉多少畫面像素），不必一直排瀏覽器 |
| `kyt17/` | 1.7 新玩法 4「危險預知訓練（KYT）」（[1.7-KYT]，key `kyt17`，題庫分頁、免費）：原始碼 `kyt17.js`（12 題題庫 `KQ`：通學路街區 6、市區 4、雨天夜間 2）；`kdev.js [off|on] [flow|all|id,…]`（每題倒數 → 停格 → 判定區是否在畫面裡、點擊、揭曉、看會發生什麼、結果截圖 → work/kyt17/dev/） |
| `suites/tschool17.js` | 1.7 通學路：`ONLY=build,play,demo,bad,frz,ghost,en,perf`（建得起來／教練開完 A、9 個危險全預判、23 人到家／教練示範整關 A／時速 40 不是 A、不讓斑馬線＝38 條／看標誌停格時物理狀態完全不變、答完接著開／停著的車畫的位置＝碰撞、擋得住、換關行人代理不殘留／英文頁沒有中文（照 l10n_ok.json）／draw call 跟市區關比；`HQS=off,on`） |
| `suites/tkyt17.js` | 1.7 KYT：`ONLY=open,q,all,res,live,en`（題庫分頁直接開模式畫面／一題：倒數→停格→點中加分、點錯 −20、判定區跟著物件、看會發生什麼播完倒回／12 題判定區都在畫面裡、不被上下欄擋住／結果、雷達圖、紀錄、重看漏掉的／開車中突擊停格時物理不變、關掉時不出現／英文） |
| `rent17/`＋`suites/trent17.js` | 1.7 新玩法 2「租車到還車」（[1.7-RENT]，完整版，關卡 key `rent17`，基礎必練分組最後）：原始碼 `rent17.js`，`python3 tools/rent17/inject.py` 放到 index.html 檔尾（已有就整段換掉）。測試 `trent17.js`（`ONLY=flow,bill,cars,lock,en`：櫃台→繞車（11 部位看過、點傷拍照、泥巴不扣分）→簽名→車內→教練開車＋自助加油→還車檢查→結算 A／蓋章；第二趟漏拍＋沒加油＋前方車損→NOC＋補油；結算金額表；所有車款部位找得到、貼花在車殼上；App 未購買鎖、對照表一列、網頁全開；英文沒有中文）。`probe.js <資料夾> [brief,desk,walk,spots]`（`ALL=1` 每個部位都貼一處看看；`CAR=`）、`shots.js <資料夾>`＋`final.py <資料夾> <輸出>`（完成圖 → /home/claude/out17/b/）。`offline.js`＋`offline.py`：不開瀏覽器、不用拿鎖，在 Node 建出 22 台車核對 11 個部位的「名稱＝實際位置」（尾門下緣要緊貼保險桿上方）並畫總覽；`cars.js`：遊戲畫面版總覽；`batch.sh`：依序跑。掛勾 `window.__dojo.r17` |
| `suites/temg16.js` | 1.6 [1.6-EMG]：三台車外形＝碰撞框、draw call；無限自駕路後方／對向／路口三種出現方式（教練讓行 ✓、照開 → amb23、車流不穿過、沒有幽靈）；京都固定 1 次、箱根接點；山路大雪チェーン着脱場（雪牆開口、7 步卡片、沒裝 → chain16）；事故處理練習（高速公路完整版鎖、結果頁按鈕、大補帖按鈕、NOC）；預熱；英文；fix＝示範→從同一點練習後 EMG 狀態清空、雪鏈要重裝、卡片開著時 Esc 只關卡片。`ONLY=model,rear,onc,inter,route,chain,fix,acc,warm,en` |
| `suites/tnikko.js` | 1.5 日光いろは坂兩關：建得起來（熱門路線、完整版、地區、20／28 彎與いろは字、牌 1 個 atlas、落葉、F24 樹、湖、明智平、一車道段拿掉中央線、沒有路燈、地圖圖釘）、教練從頭開到終點停進停車格要 A、事件（巴士、明智平排隊、公車停靠）、評分數字與講評、故意開快／彎道換車道／D 檔下坡／超巴士會扣、導航、三種畫質＋樹的分級、英文、別層路面上沒有地形。`ONLY=build,drive,eval,bad,nav,hq,en,terr`、`LV=nikko,nikko2` |
| `hakone/` | 1.6 新路線「箱根湯本 → 芦ノ湖」（[1.6-HAKONE]，key `hakone`）：原始碼 `hakone.js`，`python3 tools/hakone/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`proto.js`＋`compose.py` 是設計預覽（`PROTO=1 node tools/hakone/shots.js …`）；`shots.js … G1,…,G8` 截正式關卡、`final.py` 合成完成圖到 /home/claude/out16/hak/final/；`perf_route.js <off|on|ultra> fuji,hakone` 整條路線每 80 m 量 draw call |
| `hkv/` | 1.6.1 箱根湯本起點街景改版（[1.6.1-HKV]，使用者說「一開始的街景感覺粗糙」）：原始碼 `hkv.js`，`python3 tools/hkv/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`shots.js <tag> <off|on|ultra> [WxH] [場景]`（c0–c3 追尾、k0–k3 車內、top 俯瞰；`APP_HTML` 指改前打包＝改前；`PRE=` 截圖前在頁面算的式子）、`compose.py <raw> <輸出> [tag]`（改前／改後對照 → /home/claude/out161/hkv/）、`perf.js <tag> <hq>`（湯本段 8 點 × 車外／車內，每幀 renderer.render＋readPixels 的時間、draw call、三角形）、`cost.js <hq>`（各部分關掉時的 draw call／三角形、HKV.st.tri 各部分三角形）、`ev.js <s> <hq> <式子;;…>`（探針）、`batch3.sh perf shots thk1 thk2 tghost ts19 trest1 trest2 selftest`（每組拿一次鎖）；交叉審查修正（2026-12-22）：店家入口改看 `R16.pre`（建街景時 `SNG.gaps` 還是空的），人行道／路緣石／側溝蓋、右側電線桿避開入口；`hkvCheck` 加 `poleInGap`／`walkInGap`（要 0）；招牌網格開回視錐裁切；`gapprobe.js <tag> <hq,…> [shot]`（`GI`＝第幾個湯本段入口；列出入口、入口處截圖，`APP_HTML`＝改前）；山牆細節（2026-12-22 主控退回後）：`hkvGable`／`hkvGables` 只補旁邊空 3.5 m 以上的側面（店家入口、路口、街的兩端），併進 v21 區塊網格，`gabReach`＝最外緣車開得到的點數（要 0）、`HKV.opt.noGable` 關掉比較；`compose_gap.py` → `/home/claude/out161/hkv/` |
| `suites/thakone.js` | 1.6 箱根：建得起來（熱門路線、完整版、地區、顯示「冬」、6 個髮夾彎、沒有いろは牌／落葉、湖、平交道、富士山、緊急車輛接點 lv.emg16、霧／far、外輪山）、教練開到終點拿 A、事件（對向巴士、平交道後的車隊）、車流不重疊、故意開快／彎裡會車／對面沒空間進平交道／湖畔停車會扣分、導航、三種畫質、英文、地形沒蓋到路面、登山小電車配色、rest＝休息任務（黃線區右側店家不開口不提示、右轉進出店家不算跨黃線、停在店家停車場不算駐停車）、hkv＝[1.6.1-HKV] 湯本街景（三種畫質建得起來、店屋都在牆後、招牌／格子各 1 個網格）（ONLY=build,drive,eval,bad,nav,hq,en,terr,train,rest,hkv） |
| `sel161/` | 1.6.1 選車介面精緻化（[1.6.1-SEL]，視覺改版待使用者核准）：原始碼 `sel161.js`，`python3 tools/sel161/inject.py` 放到 index.html 檔尾（已有就整段換掉）。大預覽圖由 `s161PreviewSrc()` 取得（主 renderer 畫遊戲本身的 newCar 到離屏 render target，車模型換了不用改）。`shot.js <zh|en> <tag> [car] [filter] [WxH]`（直拿截圖；`WORK=` 指改前頁、`RAW=1` 另存大預覽原圖、`WAIT=`）、`batch.sh <tag> "zh yaris all 390x844;…"`、`compose.py <截圖資料夾> <輸出>`（對照圖 → /home/claude/out161/sel/）、`tbatch.sh tsel161 t31 t36 tview tui13 tui13en tcars15 tclose tghost l10n1…l10n5 selftest`（依序、各自拿鎖，輸出 work/sel161/t/）；測試 `suites/tsel161.js`（`PART=ui,lock,en`：大預覽有畫、render target 還原、點小卡／‹ ›／方向鍵／左右滑換車、篩選、車色換圖、四驅兩驅改雪地穩定、就開這台存檔、取消還原、關閉釋放、App 沒買時鎖住的車只預覽、英文沒有中文） |
| `hakkoda18/`＋`suites/thkd18.js` | 1.8 新路線「青森八甲田 雪之迴廊」（[1.8-HKD]，key `hakkoda`，完整版）：設計與來源 `設計.md`，合併時先看 `合併注意.md`，原始碼 `p1_data.js`、`p2_world.js`、`p2b_coach.js`、`p2c_full.js`、`p3_run.js`，`python3 tools/hakkoda18/inject.py` 放到 index.html 檔尾（已有就整段換掉；`mtn.webp` 由 `mtn.py` 產生）。`offline.js` 離線算方向／牆高／影子／結冰；`go.sh <tag> <hq> <WxH> <場景>` 注入＋打包＋截圖；`run.sh <腳本>` 拿鎖跑。測試 `ONLY=build,drive,wall,ice,play,perf,leave,en,demo,car,rep,flow,snd,shade,ui`（建得起來、教練開到終點 A、看到的雪牆＝撞到的雪牆、看到的冰＝會滑的冰、擦牆開得出來、巴士被擋會停、拍照、三角形（含和遊覽車會車；`PQ=off,on,ultra`、`PCAR=` 換車，預設最重的 hokushin）、離開後太陽／霧／遠山還原、英文、教練示範標準和高畫質全程、`CARS=` 換車全程、重播裡巴士和雪牆的位置與鏡頭、暫停／重練／中途離開／除雪車碰撞、水聲和回音、車身在牆影裡變暗、直拿橫拿中英文版面和照片分享（`SHOT=<資料夾>` 存圖）） |
| `region17/` | 1.7 依所在地切換規則（[1.7-REGION]）：官方資料 `各地規則對照.md`（查閱日期、出處；要改規則先改這裡）、原始碼 `region17.js`（`REGION17`＝各地事實、`R17_T`＝原字串→各地中英文、`R17_CMP`＝各地比較表），`python3 tools/region17/inject.py` 放到 index.html 檔尾（已有就整段換掉）。新增會提到台灣的句子時，原句照寫，另外在 `R17_T` 加一列，否則 `tregion17` 會失敗。`batch.sh rzh ren rbase rask rui rpack t31 t36 tview tui13 l10n1…l10n5 selftest shots`（依序、各自拿鎖，輸出 `work/region17/t/`；`rbase` 要先用改前的 index.html 產生 `work/region17/base/`）；`shots.js`＋`compose.py` → /home/claude/out17/d/。測試 `suites/tregion17.js`，掛勾 `window.__dojo.region17`；測試頁沒有設定地區時固定是台灣（`window.__REGION` 可指定） |
| `trip19/`＋`suites/ttrip19.js` | 1.9「幫我排練習」（[1.9-TRIP]，原型，等使用者看圖）：規則表和來源在 `規則與來源.md`，原始碼 `trip19.js`（`TP19_D`＝目的地 × 月份），`python3 tools/trip19/inject.py`。`shots.js <資料夾> [zh\|en] [寬x高] [std\|l\|xl]` 拍圖。測試 `ONLY=rule,ui,flow,en,fit`（1008 種組合的規則／兩下排好／打勾、下一關、回到清單／英文 168 種／小手機、最大字、橫拿） |
| `amb19/`＋`suites/tamb19.js` | 1.9 教練讓緊急車輛（[1.9-AMB]）：慢速時還沒靠左就先挪過去再停。`amb19.js` 是判斷，呼叫的地方在 `g23Coach`（後方）、`emgCoach`（對向）；`python3 tools/amb19/inject.py`。測試用固定亂數（`Math.random`、`Date.now` 都換掉）跑 65 趟＋慢速情況，`N=`、`S0=` 可以多跑 |
| `start19/`＋`suites/tstart19.js` | 1.9 雪坡起步（[1.9-START]）：整關往前移 60 公尺，起點後面有路、坡底是平的、最後面用除雪堆封住（`ST19.wall`＝看得到也撞得到的線）。關卡數字改在 `LEVELS` 的 `start`，雪堆原始碼 `start19.js`，`python3 tools/start19/inject.py`。測試：五種油門的成績跟 1.8.1 相同、不踩油門／排 R 一直退車底下都有路、雪堆位置＝擋住的位置（`SHOT=` 另存圖） |
| `rule20/`＋`suites/trule20.js` | 2.0 交通規則那關的街景、季節、雪地橫向小路（[2.0-RULE]）：原始碼 `rule.js`，`python3 tools/rule20/inject.py` 放進 index.html。拍圖 `shot.js`（橫拿、固定時鐘，`HUD=1` 連按鈕）。測試 `ONLY=season,spots,drive,snow,hit,sight,side,cost,en`、`HQ=off|on|ultra`、`side` 可加 `LV=`；要先 `python3 app/mkapp.py` |
| `rate19/`＋`suites/trate19.js` | 1.9 邀請評分（[1.9-RATE]）：原始碼 `rate19.js`（條件寫在開頭），`python3 tools/rate19/inject.py` 放到檔尾。測試 `ONLY=rule,flow,buy,web,set`（條件表用注入的時間和次數／假外掛走結果頁、外掛不回應或失敗不卡／買完整版前後不問／網頁版安靜／設定頁那一列、隱私、授權中英文）。真的視窗只有真機會跳，模擬器只驗外掛有註冊（`app/selftest.js`） |
| `load20/`＋`suites/tload20.js` | 1.9.2 點關卡馬上有反應（[2.0-LOAD]）：簡介頁先出來＋進度條、載入卡片、回選單不重蓋背景。原始碼 `load.js`，`bash tools/load20/build.sh`＝放進 index.html＋重做打包。`tap.js`（玩家等多久，`APP_HTML=` 指改前打包＝改前）、`end.js`（結束關卡每一幀，`KIND=end,fail,pause`）、`same.js`（每一關新舊流程的簡介頁、路線、碰撞表一樣，`PART=0of2`）、`levels.js`（每關蓋多久）、`shots.js`＋`compose.py`（給使用者的圖）。測試 `ONLY=tap,cancel,card,endless,menu,flow,life,lock,fit,rm` |
| `first18/` | 1.8 第一次開 App（[1.8-FST]）：設計 `設計.md`、原始碼 `first18.js`，`python3 tools/first18/inject.py` 放到檔尾；`run.sh zh 390 844 [月份]`（注入、打包、走一遍拍圖）、`measure.js old\|new`（同意到能開車要等多久）、`walk_old.js`（1.7 流程）、`setshot.js`＋`compose.py`（說明圖 → out18/first）、`agree.js`（截圖工具按過同意後共用：跳過暖身、設季節）。暖身街道的冬天版也在這裡（F18W：只換材質和落葉樹的幾何）：`street.js`（兩季對照截圖）、`toggle.js`（換季節花多久）、`tris.js`（一幀的三角形是誰畫的）。測試 `suites/tfirst18.js`（App 打包；分三段跑，已放進 `long.sh` 和雲端：`ONLY=new,season`、`ONLY=skip,old,pause,stop,fit,desk`、`ONLY=winter`，本機各約 5～8 分鐘；`consent17.json`＝1.7 條款文字，改條款時用 `CAP=1` 重抓） |
| `niseko18/` | 1.8 新路線「新千歲 → 二世谷（中山峠）」（[1.8-NIS]，key `niseko`）：`設計.md`（分段表、來源）、`合併注意.md`（整合時要看）、原始碼 `p1_route.js`～`p5_ui.js`，`python3 tools/niseko18/inject.py` 放到 index.html 檔尾（已有就整段換掉）；`offline.js` 離線看線形、`shots.js <tag> <hq> [WxH] [場景]`、`go.sh <tag> <hq> <場景>`（注入＋打包＋小樣拼圖）、`probe.js <hq> [s,…]`（三角形，`CK=1` 車內、`TOPN=9` 列最重的物件）、`heavy.js <hq>`（最重一幀：放滿車流＋大貨車／巴士，`CARS=1` 換過每台車、`KEY=` 量別的關）、`compose.py <tag>`（給使用者的圖 → `/home/claude/out18/niseko/`）；測試 `suites/tniseko18.js`（`ONLY=build,drive,rest,bad,hit,hq,leave`） |
| `suites/tghost.js` | 1.2.1 幽靈車：路線三關（美瑛／札幌／輕井澤）× 三種畫質，撒鹽車排在紅燈前車後面不穿過、重來同一關前車看得到；全部關卡 × 畫質（中途切換）時玩家 60 m 內撞得到的車都畫得出來（在場景、整條可見、有網格、畫的位置＝碰撞位置、沒被別台車包住）。用 App 打包（先 `python3 app/mkapp.py`），`LV=biei,free` 只跑部分，約 10 分鐘 |
| `suites/tshadow13.js` | 1.3 開車影子不晃（[1.3-SHADOW]）：札幌、流星、前車＋對向車，直行＋左右轉，標準／高畫質／極高 × QL 0／1／2，逐幀量靜態影子的 texel 小數位置跳動、玩家車影／路上車影離車身多少（m）、真陰影／暗影切換次數、陰影 pass 次數與 draw call（跟 `tshadow13_base.json` 比，不能比 main 多）。改前：`APP_HTML=<main 打包> BASE=1`；`HQS`、`LVLS`、`DT=30`（30 fps）。對照影片：`shadow13/shots.js <資料夾> [QL] [畫質] [幀數] [FPS]`（`APP_HTML` 指 main＝改前）＋`shadow13/compose.py <改前> <改後> <輸出>`（並排 mp4 正常／慢動作、GIF、連拍圖） |
| `suites/thitch13.js`＋`hitch/` | 1.3 撞車瞬間不頓（[1.3-HITCH]）：`thitch13`：eq＝逐位元比對凹痕／燈罩／貼花的快速版本和原本函式（`HITCH.off`）結果相同（標準／高畫質／極高）；snd＝撞擊音效用備好的節點和原本當下建的節點，Web Audio 呼叫紀錄完全相同、只有雜訊的音效離線錄音逐點相同；crash＝每種畫質開新頁追撞停著的車、撞護欄，撞擊那一幀與後 10 幀不編譯 shader、撞擊幀繪製以外 CPU ≤ 平常幀中位數 ×7（至少 15、最多 35 ms）、損壞 ≤ 24 ms；en＝英文頁追撞：微任務（i18n）≤ 3 ms、教練提示與結果卡片沒有中文（`PART=eq,snd,crash,en`、`HQS=on,ultra`，約 3 分鐘，預設 215×466 小視窗）。`hitch/sndbench.js`：n5Snd 原本／備好節點的 CPU。`hitch/probe.js [輸出.json]`：逐幀量 CPU（物理／損壞各段／火花白煙／聲音／震動／DOM／繪製＋WebGL compileShader、bufferData 次數與時間），`SCEN=parked,oncoming,rail,deer`、`REPS`、`VW`/`VH`、`POSTN`、`APP_HTML` 指 main＝改前；`hitch/compare.py 改前.json 改後.json` 摘要；`hitch/prof.js`（CDP 取樣撞擊幀的函式 self time）、`hitch/micro.js`（損壞各函式單獨計時）、`hitch/loadtime.js`（簡報頁預先編譯＋[1.3-HITCH] 準備多花的時間）。量的時候用 zh-TW（英文模式另有 i18n DOM 翻譯的成本）。[1.4.1-TUN] 出隧道白光會卡：`thitch13` 多一段 `PART=tun`（`TUNHQ=off,ultra`，每種畫質開新頁＝第一次出隧道，岐阜・白川鄉 40 km/h 自動駕駛，出口前 60 m～後 80 m：不編譯 shader、碰撞表不整個重掃、繪製以外 CPU ≤ 中位數 ×7（至少 20、最多 35 ms）、白光在 WebGL 裡畫，每頁約 4 分鐘）；`hitch/tunprobe.js [輸出.json]` 同樣的逐幀量測（`HQS=off,on,ultra`、`LV=gifu,fuji`、`KMH=gifu:40,fuji:60`、`PRE`／`POST`、`APP_HTML` 指 main＝改前），列出尖峰、新編譯的程式是誰的；`hitch/tunshots.js <tag> [資料夾]`（虛擬時鐘逐格開出隧道，拍白光前／白光 0、0.3、0.7 秒，另拍藏起 HUD 的版本算像素差；`APP_HTML` 指 main＝改前）＋`hitch/tuncompose.py <改前> <改後> <輸出.png>`（直式對照圖）`hitch/gcprobe.js [輸出.json]`（[1.4-OPT] 開一陣子會頓一下＝GC）：manual 模式沿車道自動開 `SEC` 遊戲秒（預設 30），用 `--trace-gc` 算每遊戲秒配置量、scavenge 次數與最長暫停、major GC 次數與最長暫停（`LV=sapporo,free`、`HQ=off`、`KMH`、`APP_HTML` 指 main＝改前）；`PROF=1` 改用配置追蹤列每幀配置最多的函式（次數、平均大小；平均約 12 B＝V8 的數字裝箱，iPhone 的 JavaScriptCore 數字不配置，看的時候要分開），很慢、這時 GC 數字不能比 |
| `harness/p25a/` | App 打包（`app/www/index.html`）上的檢查：`tiap.js`（內購）、`vsheet.js`（內購視窗版面，`LOC=zh-TW/en-US`）、`vmisc.js`（關於頁等，`LOC`、`SZ=874x402`）、`vcss.js`、`tredeem.js`（兌換優惠代碼）、`tbuy.js`（1.1 購買頁「表格優先」：各尺寸只要看得到「購買」，同意文字就整段看得到沒被蓋、購買點得到、只有一顆恢復購買；`LANGS=zh`／`en` 分兩次跑，`SHOTS=1` 拍 `tools/work/fin/final/`，總覽 `python3 tools/fin/iap_final_compose.py`） |
| `harness/p25b/` | 英文版面檢查：`tv.js`（分頁提示／教練提示位置）、`tsw.js`（英文殘留中文）、`tc.js`（教練提示截斷）、`tm.js`（教練提示溢出，`FS=xl` 大字）。tc、tm 要用插樁版 |
| `build_instr.sh`＋`instr.py` | 做插樁版 App 打包到 `tools/work/instr/`，最後一行印出要設的 `APP_HTML=…` |
| `run_all.sh` | 依序跑全部測試 |
| `snd/render.js`＋`snd/analyze.py` | 引擎聲錄音：OfflineAudioContext 跑遊戲本身的音訊鏈（遊戲只在頁面先設 `window.__SND_TEST` 時才掛 `window.__dojo.snd`，render.js 會設），12 台車各錄「怠速 → 加速到 60 → 鬆油門」6.5 秒 wav；analyze 算點火頻率、頻譜重心、RMS、音色距離，畫 12 列頻譜圖、合成 `all_cars.m4a`。`flock /home/claude/wk/chromium.lock node tools/snd/render.js tools/work/snd_shots`（加 `cockpit` 錄車內）→ `python3 tools/snd/analyze.py tools/work/snd_shots [改前資料夾]`；`TUNE=x.json` 可試調參數不用重建 |
| `snd/road.js`＋`snd/road.py` | 1.3 整車聲音（[1.3-SND]）：引擎＋胎噪／路噪＋風切＋效果音全部接上，每台車×路面錄「怠速 → 加速到 60 → 巡航 60 → 鬆油門」12 秒。`flock … node tools/snd/road.js <資料夾>`；`CARS=prius,yaris,alphard,hiace`、`SURFS=dry,snow`（可加 wet,ice,gravel）、`CK=1` 車內、`PART=eng,road`（只留引擎／只留路噪，逗號分開一次錄多種）、`SFX=1`（SFX=only 只錄有效果音的；巡航中放撞擊、喇叭、盲點嗶聲、速度提示音）、`STEPK=12` 錄得快一點；`APP_HTML` 指到 main 的打包＝改前。`python3 tools/snd/road.py <改前> <改後> <輸出>`：各段音量、引擎對路噪、高頻比例、效果音比背景大多少（road_table.md）、每組一個 m4a（改前 → 1 秒靜音 → 改後）、直式頻譜對照圖 |
| `suites/tsnd13.js` | 1.3 聲音：路噪隨車速、各路面大小、車內隔音、油電低速只剩胎噪、燃油車巡航退到背景、效果音響時路噪壓低、暫停靜音、節點數（約 2 分鐘） |
| `n3/` | 1.2（N3）：`pick.js <zh／en> <tag> [尺寸]`（選車視窗橫拿：季節／輪胎／驅動與目前的車是否都看得到、打開後不再跳；`WORK=` 指到修正前的測試頁）、`lvnext.js <tag> [en／zh]`（關卡分頁「下一關」標記）、`probe_en.js`（英文頁同步讀與等 300 ms 後讀的差別）、`compose.py`（前後對照總覽 → `work/N3/overview_*.png`） |
| `hq2/` | 1.1 畫質：`func.js`（畫質設定、自動降級、1.2 自動回升）、`check_r4lvl.js`（夜景燈數跟等級連動）、`perf_all.js <tag> <off|on|ultra> [關卡]`＋`perf_cmp.py`（各關 draw call／三角形，`APP_HTML` 指到 main 可比較）、`diffobj.js`（一幀畫了哪些物件）、`final_shots.js`＋`compose_final.py`（總對照圖，輸出 `work/hq2_shots/final/`）。`hq/check2.js`、`hq/night.js`、`hq/dbg_zf.js`（射線找重疊面）、`hq/dbg_shop.js`（店前亮區俯視） |
| `rev/` | 1.1 審查補的檢查：`bench.js`（自動畫質第一次效能測試在沒開過極高時也會完成並存檔，模擬真機機型上限）、`postfb.js`（極高 RT 建不起來時退回 FXAA → 無深度 → 關後處理，畫面不黑）、`mem.js [ultra|on|off]`（換關 10 次＋切畫質 20 次，renderer.info.memory／programs 不增加） |
| `fin/` | 1.1 最終修正：`shots.js <tag> <off|on|ultra> <WxH> [場景]`（修正前後截圖，多了隧道 tun／tunck、岐阜車頭 gifufront／gifunear；`APP_HTML` 指到 main 也能拍；`POST=` 可在截圖後執行除錯程式）、`compose.py`（修正前後對照 → `work/fin/fix_compare*.png`）、`compose_overview.py`（10 組總對照，左 1.0.1 右 1.1 極高 → `work/fin/overview_*.png`）、`iap_prop.js <cur|A|B>`（購買頁改版提案：在 App 打包副本上加 CSS 拍中英直橫＋「還沒解鎖」狀態，檢查同意文字完整可見、字不變；不改 index.html）＋`iap_compose.py` |
| `nav1/` | 1.2 車內導航（方案 A）：`shots.js <tag> <off|on|ultra> <WxH> <zh|en> <場景…|all>`（車內截圖；`TODS=day,night`、`CLOSE=1` 另存導航畫布原圖、`PERF=1` 量重畫成本、`CARS=kei,…` 換車）、`compose.py`（總覽 → `work/N1/nav_*.png`）、`slots.sh A B C …`（全部截圖＋回歸，分成每段 ≤15 分鐘的時段，各自拿鎖）、`dump.js`（傾印每關道路資料，做地名表用）。測試在 `suites/tnav.js`（轉彎同步、出口看板時機、出口點＝匝道、每關都建得起來、HUD 顯示規則、換關貼圖不增加；`TF=en_test.html` 另查英文沒有中日文） |
| `mock13/` | 1.3 介面設計稿（不改 index.html）：`shots_now.js <p|l>`（改前截圖）、`shots_raw.js <p|l>`（沒有 HUD 的駕駛畫面、失誤重播畫面）、`result.html`／`hud.html`／`map.html`（靜態設計稿，`?plan=A|B&o=p|l&v=2`）、`japan.js`（手寫頂點的簡化日本地圖）、`render.js <清單.json> <資料夾>`（截設計稿）、`make_boards.py`＋`compose.py`（改前／改後對照圖）；實作後 `shots_impl.js <p|l>`（實際畫面）＋`make_impl.py`（設計稿對實作）。測試在 `suites/tui13.js`（[1.3-UI] 結果頁重點卡與跳轉、駕駛畫面配置保存／安全區／恢復預設／左手／靈敏度、關卡地圖點選進關／鍵盤／列表切換；`TF=en_test.html` 另查新介面沒有中文） |
| `suites/tmerge13.js` | 1.3 第二輪整合（[1.3-MERGE2] 與審查修正）：換關後地面暗影不留舊 world（S）、簡介頁「開始」跑最新的 startRun（B）、開車中提示條暫停／結算後收掉、每秒張數數真的畫出來的張數、選「平衡」記成選過、localStorage 不能用時最多 2 次（Q）、院子的東西車開不到（Y）、掃描後不多掃（K）、新樹＝原本 IM 同一批（QL 0～3，T）、換掉的原本樹 IM 會釋放（D）。App 打包，`ONLY=S,B,Q,Y,K,T,D`，約 1～2 分鐘；tqtip13 另有 H12／H13（舊的省電黃點提示和開車中提示條同一趟只出一個） |
| `qtip/` | 1.3 畫質與流暢度（[1.3-QTIP]，使用者選方案 A＋B）：`base.sh [commit]`（改前測試頁 → `work/qtip_base`，掛 `__ev` 叫原本的小字提示）、`shots.js <p|l> <now|final> [zh|en]`（改前要加 `WORK=tools/work/qtip_base`）→ `work/qtip/<now|final>[_en]/`；`compose.py [截圖資料夾] [輸出]`（中英各一套改前／改後對照，預設 /home/claude/out13/qtip/final/）。測試 `suites/tqtip13.js`（預設對應、舊存檔相容、設定頁版面、設定分頁快捷、每秒張數實測、提示條次數與時機、「調整」流程、提示條不蓋駕駛資訊 4 種尺寸；`TF=en_test.html` 查英文；`ONLY=map,save,ui,hint,pos`） |
| `shots/cap25.js` | App Store 截圖原始畫面（`lib.js`、`runlv.js` 是它用的） |
| `shots/compose24.py` | 原始畫面加背景、外框、標題，輸出 1320×2868 |
| `shots/cap14f.js`＋`compose14f.py` | 1.4 上架截圖（10 張 × 中英）：`cap14f.js drive|ui zh|en [場景]` 拍遊戲畫面（極高畫質；`FSNAP='rail=11.3'` 只拍某個時間點）→ `tools/work/asc14f/raw_<lang>/`；`compose14f.py [--install]` 合成 1320×2868（`--install` 換掉 `appstore/screenshots/`），預覽到 `/home/claude/out14/store/final/`。`cap14s.js`／`compose14s.py` 是第一階段提案版 |
| `shots/vid14.js`＋`vid14.py` | 1.4 App 預覽影片：`vid14.js zh|en <段落…|ui>` 逐格錄遊戲（接管 rAF／performance.now／setTimeout 成虛擬時鐘，每格 1/30 秒，886×1920）→ `tools/work/vid14/<lang>/<段落>/`；`vid14.py zh|en` 加字幕、剪接、ffmpeg 輸出 H.264＋AAC（無聲）mp4。`overview14.py` 做核准用總覽圖；`probe14ice.js` 找甩尾段落的時間點 |

App 打包本身用 `python3 app/mkapp.py`（在 repo 裡，輸出 `app/www/`）。

## 指令（在 repo 根目錄執行）

產生測試頁：

```bash
node tools/gen_pages.js
```

跑全部測試（約 2～3 小時，要用背景執行，單一指令有 10 分鐘上限；結果在 `tools/work/results/`，總表 `status.txt`）：

```bash
bash tools/run_all.sh
SUITES="t2 t36" ENSUITES="t36" NOL10N=1 NOHARNESS=1 bash tools/run_all.sh   # 只跑部分
```

單跑一個：

```bash
node tools/suites/t2.js                         # 中文
TF=en_test.html node tools/suites/t36.js        # 英文頁
TF=en_appT.html node tools/suites/tl10n_full.js "$PWD/tools/work/l10n_full"   # 英文 App 全部關卡；輸出資料夾請給絕對路徑
python3 app/mkapp.py && node tools/harness/p25a/tiap.js
```

`exit 0` 只代表腳本跑完；有沒有過要看輸出的 PASS/FAIL、SUMMARY、`errs []`。t2、t11、t20–t29 等輸出數值，時速／秒數本來就每次略有不同（沒有固定亂數）。

## 未來自創車款造型圖（`tools/cars13/`，1.3 原型，還沒放進遊戲）

- `models.js`：v2 概念車，兩款四個造型（流星 RYUSEI 甲／乙、北辰 HOKUSHIN 甲／乙）的 `CAR_SPECS` 規格＋細節（側面面板、半包覆輪拱、外露輪擋泥板、尾翼）、隱藏式門把、攝影機後視鏡、新輪框樣式、端面重新分格、高畫質零件與車內（包一層的寫法）。v1 實用車版本（螢／白峰）在 commit bd0b4fc。在遊戲 IIFE 裡 eval，不改 `index.html`；要放進遊戲時整段搬到檔尾 `[1.3-CARS]` 段落。
- `render.js studio|scenes|all`：用遊戲本身的 `makeCar`（高畫質玩家車）棚拍前 3/4、側面、後 3/4、正前／正後、車色、正交側面尺寸對照，並量三角形數；`scenes` 在關卡裡拍雪地（美瑛）、夜晚城市（札幌／市區）、車內。先 `python3 app/mkapp.py`，用 `flock /home/claude/wk/chromium.lock` 跑。輸出 `tools/work/cars13/raw2/`
- `preview.js`＋`preview.py`：不開瀏覽器的快速預覽（從 index.html 取出建模程式在 Node 建模，平面著色畫圖），改比例時用。
- v3（電影感流星「星環」`ryusei_c`／「流光」`ryusei_d`）：`render.js` 預設拍 v3（`VSET=v2` 拍 v2 四台），多了暗棚主視覺、三種未來輪圈特寫（`halo`／`aerodisc`／`prism`，發光部分用 emissiveMap）、夜景低角度與側面，輸出 `tools/work/cars13/raw3/`；總覽 `python3 tools/cars13/compose_v3.py` → `/home/claude/out13/cars/v3/`。底盤光是 `makeCar` 包一層加的加色平面（`SPECS[type].glow`）。
- `compose.py [輸出資料夾]`：手機直式總覽（每個造型一張＋兩款並排一張），預設輸出 `/home/claude/out13/cars/v2/`。
- v4（流星甲「刃」`ryusei_a4`／乙「彗」`ryusei_b4`，以 v2 為底的設計優化版）：大輪圈薄胎（`lowProGeo`，輪圈半徑 0.262／外徑 0.338，前後各自的胎寬與輪距 `tw`/`twR`/`trkR`，只改畫面）、輪拱貼緊、翼子板稜線＋引擎蓋凹谷與後輪肌肉（`buildCarGen` 包一層後做平滑位移 `sculpt`，法線用雅可比矩陣修正，不增加三角形）、兩種輪圈 `ryoko`「稜光」／`shingetsu`「新月」。草圖：`VSET=v4 SKETCH=1 node tools/cars13/render.js studio`（→ `raw4/`，v2 對照圖讀 `raw2/`）→ `python3 tools/cars13/compose_v4.py` → `/home/claude/out13/cars/v4/草圖/`。草圖第二版（分開的大圖，每張 ≤1080×1920）：`VSET=v4 SKETCH=2 node tools/cars13/render.js studio`（2 倍解析度，→ `raw4h/`，含正交側面每公尺 480 px、輪圈白天／夜裡特寫、`ryusei_a4f` 平引擎蓋比較版）→ `python3 tools/cars13/compose_v4b.py` → `/home/claude/out13/cars/v4/草圖2/`。

- 放進遊戲（[1.3-CARS]，流星＝v4 甲「刃」`ryusei`、北辰＝v2 乙「殼」`hokushin`，完整版車款）：原始碼 `tools/cars13/game13.js`（models.js 是設計稿），`python3 tools/cars13/inject.py` 放到 index.html 檔尾 [1.3-FUJI] end 之後（已有就整段換掉）。選車小圖在 `thumbs.js`（`tools/carimg/render.js` 會一起畫新車，再用同樣的縮圖方式寫成 `Object.assign(GCAR_IMG,…)`；`pack.py` 只改原本 12 台那一行）。
- `tools/suites/tcars13.js`：選車（卡片、小圖、8 色色票、就開這台、換回一般車時車色修正、英文）、完整版上鎖（`__IAP_FORCE`：卡片鎖頭、點了開解鎖頁、對照表多一列、買了解鎖）、各畫質開得動（2WD／4WD／新手、雪地全油門流星比一般車容易甩尾）、三角形、車內、發光件跟車燈（雨天夜間 g19 燈號）、碰撞損壞（凹痕、燈破、刮痕、重來還原）、聲音（OfflineAudioContext：沒有引擎聲、低速流星馬達不比胎噪大／北辰小 6 dB 以上、流星加速聲浪跟胎噪差不多大；1.3 路噪 −6 dB 後 [1.4] 更新門檻，原因寫在測試註解）。`PART=ui,lock,drive,snd`、`HQS=off,on,ultra`。
- `tools/hq2/perf_all.js` 加 `CAR=ryusei` 換玩家車量。

## 1.5 新車設計預覽（`tools/cars15/`，[1.5-CARS] 原型，還沒放進遊戲）

- `models.js`：小型電動車 `ev15`、敞篷小跑車 `rs15`（車頂關）／`rs15o`（車頂開）的 `CAR_SPECS`＋車內 `CK14_SPEC`＋儀表畫面（電量／轉速錶）＋候選車色＋物理參數方向（`GCARS`／`CARS`）。在遊戲 IIFE 裡 eval，不改 `index.html`；小跑車用 `S.c13`＋`S.sculpt` 借 [1.3-CARS] 的平滑位移，`carBake` 包一層修正低引擎蓋被輪拱暗化。10 人座廂型車沿用現有 `hiace`。
- `render.js studio|cabin [車,…]`（先 `python3 app/mkapp.py`，用 `flock /home/claude/wk/chromium.lock` 跑）→ `tools/work/cars15/raw/`；`compose.py` → `/home/claude/out15/cars/`（4 張直式預覽圖）。`preview.js`＋`preview.py`：不開瀏覽器的快速預覽（同 cars13）。
- 放進遊戲（[1.5-CARS]，使用者核准：名稱、主色冰河藍／紅照預覽；電動車只做電量表＋教練提醒，不做快充小任務；小跑車停車時可開關車頂、雪地也開放）：原始碼 `game15.js`＋`i18n15.js`（英文）＋`thumbs.js`（選車小圖），`python3 tools/cars15/inject.py` 放到檔尾最後一個段落之後（已有就整段換掉）。小圖：`node tools/carimg/render.js && python3 tools/cars15/thumbs.py`。測試掛勾 `window.__dojo.c15`（`C15`、`c15RoofSet`、`c15RoofToggle`、`c15Range`）。
- `suites/tcars15.js`（`PART=ui,drive,snd`、`HQS=off,on,ultra`）：選車順序／卡片／小圖／車色、沒有四驅（自動改兩驅、換回還原）、行前說明、英文、大補帖；動能回收（D 比一般車減速多、B 再多）、冬天續航少 3～4 成、後驅雪地比一般車容易甩尾、三角形、車頂（開著車不能開關、幾何換掉、車內沒有車頂內襯）、電量 HUD；聲音（沒有引擎聲、20 km/h 以下有接近通報音、車頂開比較大聲）。`batch.sh tcars15 tcars13 tghost tview selftest`（輸出 `work/cars15/t/`）。`shots.js`（實際遊戲畫面 → `work/cars15/game/`）、`perfpt.js [hq] [關卡:位置,…]`（同一位置停住量每台車的 draw call／三角形，車外＋車內）。
- `ncb161/`＋`suites/tnewcar161b.js`（[1.6.1-NCB] 中型轎車 sed16、大型四驅休旅 suv16、雙門跑車 cpe16）：原始碼 `ncb161/ncb.js`（造型集中在 `ncbSpec(p,lod)`＋參數表 `NCB_P`）、`i18n.js`、`thumbs.js`（`thumbs.py` 從 `carimg/render.js` 的原圖產生），`python3 tools/ncb161/inject.py` 放到 index.html 檔尾；`batch.sh tnew t31 t36 tghost ts19 trest tcars15 l10n selftest render cabin pick thumbs`（輸出 `work/ncb161/t/`）；`render.js`（棚拍＋三角形＋碰撞框對模型）、`shots.js cabin|pick <tag>`（車內、選車視窗；`APP_HTML` 指 main＝改前）、`compose.py`（→ /home/claude/out161/ncb/）。`preview.js`＋`preview.py`：不開瀏覽器、不用拿鎖的快速造型預覽（Node 建模＋平面著色，視角 f34／f34h／side／r34／r34h／front／rear），改比例時用。測試 `PART=ui,drive,phys,model,en`：選得到、人數分組、車色、跑車沒四驅、行前／驅動說明的後驅提醒、出發提醒；三台各開完「ABS 緊急煞車」、成績存檔、重新載入還原；煞車／加速合理、新雪參數還原；三角形同級、碰撞框＝模型；英文。
- 露營車（[1.5-CARS]，完整版車款，使用者核准預覽後放進遊戲）：模型、物理、柴油聲＋車廂家具喀啦聲、小貨車駕駛艙都在 `game15.js`（`camper.js` 是設計稿，預覽工具 `CAMPER=1 render.js`、`compose_camper.py`）。上鎖沿用 [1.3-CARS] 的鎖頭／徽章／解鎖頁（`c15Locked`），對照表多一列；「高さ制限」標誌（規制標識 321，`MK.ART.j_height`＋`KYS.shape`）只放在關卡 `lowClear:[{s,clr}]` 寫的低矮結構物前面（標示值＝模型淨高 −0.2 m，要在 3.1～3.8 m 之間；現有隧道、ETC、門架都高於 4.1 m，不放），所有車都看得到、只對露營車說；號誌圖鑑也有這張。「日本交通規則練習」s 1205 有一座低矮的鐵道橋（ガード下，`R15`／`r15Build`，梁底 3.5 m、標 3.3 m；原型與預覽工具 `rail15.js`、`rail_shots.js`、`compose_rail.py`）。露營車碰撞框用模型實際前後長度（`C15.cmpBox`）。選車小圖：露營車比廂型車高，`BIG=camper node tools/carimg/render.js` 另外拍一張只取 `camper.png`。完成圖：`shots.js`（`ONLY=camper_chase,camper_snow,camper_sign`）＋`pickshot.js`（App 沒買時的選車畫面）→ `compose_camper_done.py`。`tools/fix141/compprobe.js` 加 `CAR=`（換玩家車量開車中有沒有編譯 shader）。

## 1.4：熊、每台車的車內、路人（`[1.4-BEAR]`、`[1.4-CABIN]`、`[1.4-PED]`）

- 熊（`[1.4-BEAR]`）：出現路線在 `B14_LV`（美瑛＝ヒグマ；白川鄉、輕井澤、碓氷、河口湖＝ツキノワグマ；冬季路線機率 10～12%、河口湖 40%），無限模式在 `ENDLESS.regen` 決定（雪路 20%、其他季節北海道／中部 50%）。測試掛勾 `window.__dojo.b14`：`force({on,sp,side,pause,v,s})` 強制出熊、`st()` 目前狀態、`makeBear(sp)`。路上的動物（熊、路線／無限雪路的鹿 `L._st.deer`、g23 事件動物）在路面上時，兩個方向的車流都會在牠前面停住（`aiSpeedCap` 慢慢減速＋`trafficTick` 之後的保險：車頭不越過動物前 1.5 m，後面的車依序排隊），走了再開。
  - `suites/tbear14.js`：路線設定（不在高速公路／市區、冬季機率低）、各路線出熊＋標誌＋看板、沒有幽靈（看得到才撞得到、碰撞框跟著模型）、教練會停下等熊走過、直開會撞到 → 「撞到熊了」、無限模式路線帶熊、熊比鹿少、題庫、英文、車流在鹿前停住不穿過（deer：美瑛與無限雪路，同向／對向各一台剛好會碰上的車；`BASE=1 APP_HTML=<改前打包>` 只跑這項看改前）（`HQS=off,ultra`、`ONLY=cfg,route,coach,hit,endless,en,deer`）。
  - `bear14/shots.js [studio|road|game]`（棚拍、路上情境、實際遊戲畫面）→ `tools/work/bear14/`；`bear14/compose.py` → `/home/claude/out14/models/熊*.png`。
- 車內（`[1.4-CABIN]`）：規格表 `CK14_SPEC`（12 台一般車；流星／北辰保留 [1.3-CARS] 的車內，只換 A 柱）。`cabin14/shots.js <tag> <off|on|ultra> [車…|all]`（`VIEWS=main,over`）→ `tools/work/cabin14/`；`cabin14/compose.py`（設計圖拼版）、`cabin14/compose_pillar.py`（A 柱改前／改後）。測試掛勾 `window.__dojo.ck14`。
- 路人（`[1.4-PED]`）：`ped14/shots.js <tag> <off|on|ultra> [crowd,near,dusk,night]`（`APP_HTML` 指改前的打包＝改前）；`ped14/compose.py`（路人改前／改後）。共用拼版在 `bear14/board.py`。

## 人形共用系統（京都等新路線的人潮請用這套）

遊戲裡所有人形都由 `[VIS] v23` 的 instanced 角色系統畫（`v23Chars`），`[1.4-PED]` 接在它後面加影子、造型與投影。新的人潮**不要自己建模型**，用下面兩種介面之一：

1. 代理物件（每個人一個空的 Group，自己移動）：
   ```js
   const o=window.__v23vis.makePed('adult');   // adult／down（羽絨）／coat（大衣）／kid／umbrella（撐傘）／elder；別名 child→kid、dark→深色衣
   scene.add(o);                                // 或加到 world（換關會跟著清掉）
   o.position.set(x,y,z);                       // y＝腳底的地面高度：人行道要給人行道的高度，不給就會用路面高度（會陷進人行道約 20 cm）
   o.rotation.y=heading;                        // 0＝面向 +z
   window.__v23vis.animate(o,'walk');           // walk／run／stand／stare（看車）
   o.visible=false;                             // 藏起來（影子也一起不見）；不要了就從場景移除
   ```
2. 資料陣列（每幀讀，可以是陣列或回傳陣列的函式）：
   `window.__v23ped=[{id,type,x,z,y,heading,anim:'walk',speed:1.3,coat:0xRRGGBB?,pants:0xRRGGBB?}]`——`id` 要固定，走路相位、顏色、造型才不會每幀換。

自動套用（不用另外呼叫）：
- 所有畫質：每個畫出來的人腳下一塊接地柔影（全部 1 個 InstancedMesh＝1 個 draw call，最多 400 人），跟著人走，人沒畫（藏起來、太遠、超過上限）就沒有影子。
- 高畫質以上：近景人形的造型變化（髮色 6 種、短髮／長髮／包頭／鴨舌帽／毛帽、後背包／斜背包／手提袋、邊走邊看手機、身高差異），由每個人自己的縮放值算雜湊決定，同一個人不會閃。
- 太陽陰影開著時（白天／清晨／傍晚，條件同改前 `VIS2.shAct`）：跟改前一樣，55 m 內的近景人形全部真的投影；其中離玩家車最近的人（標準 8、高畫質 10、極高 12 人，`P14.CASTQ`）影子跟畫面同一套走路姿勢與造型，其他人是站姿影子。55 m 外和沒開陰影時只有柔影。陰影 pass 的 draw call 跟改前一樣（每種人 1 個）。
- 上限：每種型別近景／遠景各 48 人（`v23Type` 的 InstancedMesh 大小），距離 180 m（低畫質 120 m）以外不畫。人潮很密時要分散型別（adult／coat／down／kid…），不然同一型別超過 48 人的部分不會畫。
- 測試掛勾：`window.__dojo.p14.stats()` → `{blobs（柔影數）, cast（走路姿勢影子人數）, r（走路姿勢影子半徑 m）, ims, casters, shN（進陰影 pass 的人數）}`。

## 1.4：會動的東西（`[1.4-MOVE]`：火車、腳踏車＋騎士、車影、人力車＋車夫）

- 原始碼在 `tools/move/move14.js`，`python3 tools/move/inject.py` 放到 index.html 檔尾（[1.4-PED] end 之後；已有就整段換掉）。改完照常 `node tools/gen_pages.js`、`python3 app/mkapp.py`。
- 火車（`GN.train`，全遊戲平交道共用）：一般關 2 節（每節 19.5 m，碰撞照原本 ±10 m）、京都 1 節（14 m；`gameNpcHit`／`n5Bodies` 包一層，照實際車身）。測試掛勾 `window.__dojo.mv`：`stats()`、`ghost(R)`（看得到的代理都畫在同一個位置、火車碰撞盒＝車身；tghost 也會呼叫）、`trainGeo(kind,q)`、`bikeGeo(q)`、`rickGeo(q)`。
- 腳踏車：原本的物件（`GN.bike`、`VIS3.objs` 裡幾何有 `userData.mvBike` 的）留著當代理（位置、碰撞、事件），只是不畫（layers 31）；全部畫在 `MV.bk.im`（1 個 InstancedMesh）。變體／種子在 `MV_BK_VAR`（0 媽媽車、1 學生、2 觀光）。
- 車影：`visShadowFrame` 包一層，把 `GN.cars`、`G19.npc`、`G23.pool`、路線 NPC 車（car／bus／truck）、火車加進 `VIS2.shObjs`；只讓最大的網格投影（`mvCastInfo`）。人力車、腳踏車在標準／高畫質用柔影（併進 `P14.blob`，y 縮放 2＝全濃度、3＝跟路人一樣變淡），極高才真投影。
- `suites/tmove14.js`：火車（每幀畫的車身＝碰撞、京都第 2 節的位置撞不到、draw call）、腳踏車（京都 3 台／富士／規則關：每個代理都有畫、代理本身不畫、會踩）、人力車（車身與車夫都在碰撞盒裡）、公車影子（QL0 真陰影、QL1 太陽方向地面影子、夜裡暗影）。`ONLY=train,bike,rick,shadow`、`HQS=off,on,ultra`。App 打包。
- `move/shots.js <場景檔> <off|on|ultra> [場景,…]`（`TAG=before|after`，`APP_HTML` 指改前的打包＝改前；場景檔 `move/scenes/move.json`）→ `tools/work/move/shots/<TAG>/`；`move/unit.js <tag> <hq>`（單一物件的主畫面／陰影 pass draw call、三角形，QL 0／1）→ `tools/work/move/unit_<tag>_<hq>.json`；`move/probe.js <hq> '<js>'`（頁內跑一段 JS）；`move/compose.py`（對照圖 → /home/claude/out14/look/after/MOVE_*.png）。

## 選車小圖（`tools/carimg/`）

`index.html` 的 `GCAR_IMG`（12 張 240×150 @2x PNG，data URI）是用遊戲本身的車模型 `newCar()`→`makeCar(color,parked,type)` 畫的，`gameCarImg(k)` 取圖。
車模型（`carParts`／`CAR_SPECS`）或 `GCAR_ORDER` 改了就重產：

```bash
node tools/gen_pages.js
flock /home/claude/wk/chromium.lock node tools/carimg/render.js   # 原圖 → tools/work/carimg/raw/*.png（960×600，透明背景）
python3 tools/carimg/pack.py                                      # 縮圖、量化（每張 ≤15KB），改寫 index.html 那一行 const GCAR_IMG，輸出總覽 tools/work/carimg_shots/all.png
flock /home/claude/wk/chromium.lock node tools/carimg/shots.js zh  # 檢查截圖（首頁卡、選車視窗、說明頁膠囊）；en 也跑
```

- render.js 用 test.html 的副本，在遊戲 IIFE 裡把 `newCar` 掛到 `window.__ci`（只在產圖頁，不改 App）。
- 相機規則：12 台用同一個相機（FOV 24°、右前方 3/4、仰角約 11°），距離以最長的車（hiace）投影後佔畫面 90% 決定，所以大小比例看得出來。車色固定銀色（`COLOR=0x...` 可改），玻璃改不透明，陰影是自畫的圓形漸層。
- 小圖是裝飾（旁邊一定有車名），`alt=""`＋`aria-hidden="true"`。

## 介面簡化第二版（v26）對測試的影響

- 關閉鈕統一成右上「✕ 關閉」膠囊（class `u26-cap`）。`tclose` 的選擇器大多不變（`.u22-back`、`#gmSetX` 等仍在）；改了：暫停改用 `#psGo`（暫停不放 ✕，另檢查沒有 ✕），結果頁的 ✕ 在結果頁出現後 1 秒才出現（1.0.1 起從結果頁真的出現時起算，不是從結算），所以等 `#result.u26-xok`；新增選車（`#gmPickX`）、直拿往下滑關閉（大補帖、選車、說明頁、暫停＝繼續）；每個關閉鈕都要是寫「關閉」的膠囊。
- 「設定」是一般分頁（`#gmPane_settings`），`gameMenuTab('settings')` 不再打開設定覆蓋頁；「更多」才開 `gameSettingsOpen()`。`gameMenuTab('check')` 會切到「學習」並捲到行前清單。
- 截圖（中英、直橫）放在 `tools/work/v2shots/`（不進 git）。

## 重拍 App Store 截圖（6.9 吋 1320×2868）

```bash
node tools/gen_pages.js
cd tools/work
node ../shots/cap25.js 440 956 3 raw_zh zh       # 440×956 ×3 = 1320×2868；可加第 7 個參數只拍部分場次：A／B／C
node ../shots/cap25.js 440 956 3 raw_en en
python3 ../shots/compose24.py raw_zh 1320 2868 out_zh zh
python3 ../shots/compose24.py raw_en 1320 2868 out_en en
cp out_zh/*.png ../../appstore/screenshots/zh-Hant/
cp out_en/*.png ../../appstore/screenshots/en-US/
```

場次：A＝1_city、4_car（免費版）；B＝3_okinawa；C＝2_snow、5_result、6_demo、7_signs、8_cert；其中 2_snow、5_result、6_demo、8_cert 標「完整版」，7_signs 號誌圖鑑免費不標。
1.0.1 起：第一張改成市區路口開車畫面（1_city，街景、號誌、行人），原本的首頁換成選車視窗（4_car，車款小圖），原本的 4_etc 拿掉、ETC 寫進沖繩那張的標語；沖繩改拍起點附近（椰子樹、花）。英文 7_signs 會捲到「徐行」那張，因為「止まれ」的說明裡有中文字「停」。
總覽圖（不進 git）：`tools/work/asc_overview_zh.png`、`asc_overview_en.png`。
放進去之前先看過每張圖（車子位置、提示有沒有蓋到畫面）。某一張不好就只重拍那個場次，再重跑 compose。

## 已知問題（v24 正式版也一樣，或屬時好時壞）

- 時好時壞：`tclose@en`（偶爾當掉，重跑通常 149/149）。
- 1.4（[1.4-OPT]）已修好的偶爾誤報（都是測試本身，不是遊戲 bug）：
  `tiap` purchase（Playwright context 的 localStorage 只在瀏覽器記憶體，reload 那一瞬間沒有同來源頁面開著時 Chromium 會卸載儲存區，還沒寫回的購買紀錄偶爾不見；重開時另開一個同來源空白頁撐著，假 StoreKit 與種資料記號改放 localStorage，實測 14/14）、
  `t31` B6-tex（無限雪路每輪換新路線，改成每輪同一個種子 `D.seed`）、
  `t32` tilt（新版 Chromium 也有 `DeviceOrientationEvent.requestPermission()`，沒授權回 'prompt' → 遊戲關掉傾斜；測試先授權、等到真的在聽）、
  `t37` v23pre-built（requestIdleCallback 沒 timeout，軟體繪圖忙時一直沒閒置；測試補 timeout 1 秒）、
  `tdmg` recycle-restore（時速 12 不是輕微擦撞，會判追撞、停住 0.3 秒就結算，機器忙時先結算；改時速 6 輕微擦撞、回收後不立刻再生車）。
- `t36` spec：已修掉時序部分（自己設 manual、量 16×70 ms、換車拔掉舊節點、兩台電動概念車沒有引擎聲不算）；
  spec-phoneBand 改成只檢查行駛中（≥ 0.25）：[1.3-SND] 使用者要求汽油引擎聲低一點，怠速本來就以 300 Hz 以下為主（0.1～0.45），不再檢查怠速。
- 1.2（N3）已把英文頁拿中文字比對的測試改成中英都認（`TF=en_*` 時用英文預期字，或等 DOM 翻譯完再讀）：`t30`、`t31`、`t32`、`t23ui`、`tview`、`tiap`。
  其中找到 1 個真的英文 bug：「關卡」分頁的「下一關」標記（▶、黃框）在英文版不見（`g20NextMark` 用 `children[1]` 找關卡名，v26 在列前插成績格後找錯；已改用 `.t`）。
  `t30` r3-10、`tiap` price-unavailable／sheet-close 中文也一直是舊預期（v26 首頁「下一步」卡改字、1.1「暫時無法取得價格」、1.1 購買頁表格優先＝購買鈕在表格下面），一起更新。
- `tl10n_full`：有 4 筆字典查不到的字串（和 v24 相同）；未翻譯 0、例外 0、頁面錯誤 0 才算正常。
  2026-10-21 在 repo 複本重跑時多出 1 筆「Pre-trip judgment: 交通規則（C）」（題庫按鈕名稱後面接了成績，index.html 約 7678 行 `l.name+(best[k]?'（'+best[k]+'）':'')`，可搜尋 `G19_ORDER.quiz`），
  要看隨機作答拿到的成績才會出現，是程式真的漏翻，尚未修。
- `tmerge` v23pre-from-u26brief、replay-car-visible：1.3（main）就失敗（測試沒跟上 1.3 的關卡地圖／列表切換、結果頁重播縮圖；1.4 已改成會切列表、認 `#u13Thumb`，但重播仍走 api、簡報頁 v23 預建在測試機上 16 秒內沒做完），中英都是 22/24。
- `p25b` 的 tc／tm／tsw 沒有通過／失敗判定，要和 main 比：1.4 與 1.3 相同（tm 標準 clipped 1、大字每種尺寸 1 筆兩行以上；tsw 18 筆長句節錄）。
- 看結果要 grep 各檔的 `FAIL`／`SUMMARY`：`status.txt` 的 exit 0 只代表腳本跑完，不代表全部通過。
- 正常會看到的警告：three.js 的 `toNonIndexed` 警告。

## 高畫質原型對照圖（`tools/hq/`）

`index.html` 的 `[HQ]` 區塊（`settings.hq`，判斷集中在 `hqOn()`，預設關）：車子外觀細節、車漆反射、積雪／雪泥／雨滴、車流 HQ 外型、車內重做。關的時候不改任何東西。

```bash
python3 app/mkapp.py
flock /home/claude/wk/chromium.lock node tools/hq/shots.js          # 現在 → tools/work/hq_shots/raw/0_*.png＋info_0.json（renderer.info）
HQ=1 flock /home/claude/wk/chromium.lock node tools/hq/shots.js     # 高畫質 → raw/1_*.png＋info_1.json（ONLY=a,c 只拍部分）
python3 tools/hq/compose.py                                         # compare_*.png、overview_car.png
```

- `lib.js` 用 App 打包的副本（`app/www/__hq.html`），在遊戲 IIFE 裡掛 `window.__ev`（直接 eval 讀寫內部變數），只在截圖用。
- 7 個鏡頭：a 追車、b 側面近看、c 雪天、d 車內、e 三車款、f 市區車流、g 雨天；a、e、f 有放大框。

## 1.3 介面（[1.3-UI]）注意
- 結果頁「其他資訊」預設收起（`#result.u13-fold`），數據、路線回顧、講評、看重播鈕都 `display:none`；要量這些元素的測試先點 `#u13More`（t23ui 已改）。
- 關卡頁預設顯示地圖（`#gmPane_levels.u13-mapmode`，原本的列表藏起來）；`settings.lvview`（＝`list` 或點「列表」切回；也寫一份 `localStorage snowdojo.lvview`）。
- 駕駛畫面配置存在 `settings.hud13`（`l`／`p` 各一套，位移是畫面寬高的比例）與 `settings.hudLH`；套用時用 transform，沒動過的按鈕不加。

## 1.2 合併（M12）注意
- `tools/n5/section.js`＋`sync.py` 是 N5 開發時用的；合併後已把 section.js 同步成 index.html 現況，**不要再跑 sync.py**，直接改 index.html。
- 版本：GAME_VERSION 26.0、APP_VERSION／MARKETING_VERSION 1.2.0；t30、t31、t35、vmisc 寫死的版本已改。
- `tclose` 的購買頁只檢查「購買」鈕存在（1.1 表格優先，要捲動才看得到；捲到後可見可點由 `tbuy` 檢查）。`t30` r1-E1 改成「湯布院 IC」≥5 次（N1 導航地名表多了幾處）。

## 1.2.1 難度（`tools/diff/`，[1.2.1-DIFF]）
- `settings.diff`＝`easy`（新手）／`std`（標準，預設）／`real`（真實）。設定 → 操作 第一列。標準、真實的物理與 1.2 完全相同；新手只在玩家自己開（非示範）時改輸入與雪冰抓地力（×1.25）。
- `diff/check.js`：雪地 80 km/h 煞車距離（新手 vs 標準）、標準／真實與 main 的行駛軌跡逐位相同、設定頁中英、標準「太快」截圖（輸出 `tools/work/diff/`）。要先產生 main 基準頁，見檔頭註解。
- 版本：GAME_VERSION 27.0、APP_VERSION／MARKETING_VERSION 1.2.1；t30、t31、t35、vmisc 寫死的版本已改。

## 1.2 高畫質動態模型（`tools/n4/`，[1.2-N4]）
- `probe.js`：各關卡實際出現的動態／路邊模型盤點（鹿、行人、車輛）。
- `func.js`：標準／高畫質／極高下 ABS 鹿關判定一致（撞擊幀、位置、煞車結果完全相同）、HQ 行人／鹿／車模型有建出來、沒有頁面錯誤。
- `shots.js <tag> <on|ultra|off> [場景]`：鹿／行人／各車種特寫與車流全景（`APP_HTML` 指到 main 打包可拍改前）；`compose.py` 合成前後對照 `tools/work/N4/compare_*.png`。
- `batch1.sh`～`batch3.sh`：依序排隊跑（每次拿鎖 ≤15 分鐘）；效能用 `tools/hq2/perf_all.js` 與 `perf_cmp.py`。

## 1.3 碰撞損壞（`tools/dmg/`、`suites/tdmg.js`，[1.3-DMG]）
- `suites/tdmg.js`：用 App 打包（先 `python3 app/mkapp.py`），標準／高畫質／極高（`HQS=off,on,ultra`）各跑：貼護欄磨過的刮痕（標準＝車身頂點烤漆遮罩、高畫質以上＝貼花）與重來清除、側面擦撞停著的車留刮痕、
  追撞後對方車凹（自己的幾何複本、共用幾何的檢查碼不變、同款新車／其他車仍用共用幾何）、頭燈／尾燈破、晚上破燈的聚光燈與車流光暈點關掉、
  重來後全部還原且那台車再出現時看得到（畫的位置＝道路位置）、高畫質以上刮痕貼花 shader 在關卡開始時已預先編好（第一次刮痕不再編譯）、車被回收（隱藏）後還原、美瑛紅燈前車撞凹→重來還原、碰撞前後 draw call 差 ≤3。
- `dmg/shots.js <before|after> [on|ultra|off]`：側面擦撞（scrape）、追撞前車（rear）、夜間車燈破（night）截圖；`APP_HTML` 指到 main 打包拍改前。`dmg/compose.py` 合成改前／改後直式對照圖。
- `dmg/probe.js`、`dmg/dbg.js`：開發用盤點。

## 1.3 街景小物件與路面細節（`tools/street/`，[1.3-STREET]）
- 只在高畫質（hqLevel≥1）建：電線桿＋電線（輕井澤、札幌等原本沒有的路線）、カーブミラー、矢羽根（北海道雪地練習關、市區大雪）、郵筒、公車站牌（旁邊偶爾一組販賣機）、護欄反光標（高速公路中央護欄、橋）；路面貼花（人孔蓋、手孔、修補、裂縫填封、停止線／斑馬線輪跡磨損、雪路車轍、雨天水漬）；夜間販賣機／便利商店地面光暈。
- 全部併成每 150 m 一塊網格（視錐＋前 260 m／後 70 m 視窗），貼花、光暈各 1 個網格（drawRange 視窗）。內部狀態 `ST`（`ST.stats`、`ST.dbg`＝每個物件 [種類,s,d]、`ST.boxes`＝碰撞盒）。
- `probe.js [hq] [關卡]`：各關原本已有的路邊物件盤點＋`ST.stats` → `work/street_probe_<hq>.json`。
- `shots.js <tag> <hq> <out> [pos.json]`：改前／改後截圖（城市、鄉間、雪地、夜間、雨天）；改後先拍存位置，改前 `APP_HTML=<main 打包>` 用同一個 pos 檔。`compose.py <shots> <out>`：對照圖＋效能表（讀 `work/hq2_shots/perf/fmain_*.json`、`fnew_*.json`：`FIX=1` 量的）。
- 測試 `suites/tstreet.js`（App 打包）：每關高畫質有建、標準畫質沒有、draw call 差 ≤8、60 m 內可撞物件都畫得出來且位置相同、撞得到、中途切標準畫質後碰撞一起拿掉。
- 效能比較：`FIX=1 node tools/hq2/perf_all.js <tag> <on|ultra|off> <關卡…>`（[1.3] 加：無限雪路固定種子、關掉依幀時間的自動畫質）；有 `ST` 時結果多記 `stCalls`／`stTris`（街景新網格這一幀實際畫的次數／三角形）。整個畫面的總數在機器忙時（極高的深度／AO 依幀時間）兩次量會差 20～40，新增多少看 `stCalls`。

## 1.3 合併（M13）注意
- 版本：GAME_VERSION 28.0、APP_VERSION／MARKETING_VERSION 1.3.0、ios-metadata.yml `--app_version 1.3.0`；t30、t31、t35、vmisc 寫死的版本已改。
- `[1.3-MERGE]`（檔尾，[1.3-FUJI] 之後）：關卡地圖加「富士山・河口湖」圖釘（`U13_REG`，tui13 C2 圖釘 7 個、C2b 不疊）、富士關不重複放反射鏡、門架看板前後不放東西、落葉／結霜／停車格不貼人孔蓋。
- 路噪整體降約 5 dB（`S13_ROAD`：胎噪 ×0.668、低頻路噪 ×0.376、風切 ×0.5），另加 `leaves`、`frost` 兩種路面聲音。tsnd13：`road-speed` 60 km/h 範圍改 −34～−26、`gas-cruise-recede` 改成路噪不小於巡航引擎、新增 `tyre-audible-40`。
- 全套測試每個指令 ≤15 分鐘：tl10n_full 與 p25b tc 用 `KEYS` 分 4 段跑（關卡清單寫在 `work/l10n_keys.txt`、`work/tc_keys.txt`）。

## 1.3 街景第二輪（`tools/street2/`，[1.3-STREET2] 原型，還沒合併）

- `street2.js`：段落原始碼；`python3 tools/street2/inject.py` 放到 index.html 檔尾 [1.3-CARS] end 之後（已有就整段換掉）。
- `shots.js <tag> <off|on|ultra> <場景.json> [場景,…]`：同位置同鏡頭截圖（`SZ=540x430 DPR=2`；`APP_HTML` 指到 main 的打包＝改前）；場景檔 `final.json`（5 關＋特寫）、`night.json`；`compose.py` → `/home/claude/out13/street2/`。
- `probe.js`、`lvinfo.js`、`stat.js`：盤點非雪地關卡的房子與樹、S2 統計（區塊、三角形、房子種類）。
- `[1.3-MAPFIX]`（檔尾，[1.3-CARS] 之後）：關卡地圖地名依可用空間自動擺放（上下左右／斜角、靠邊往內推、季節換行、地名在「・」「 / 」後換行、縮字到 10.5 px，最擠時不顯示季節），圖釘與引線不動；地圖尺寸改變（轉向）會重排。`window.__dojo.U13F.last` 有最近一次的結果。測試 `suites/tmap13.js`（直拿 375／393／430／440、橫拿 874×402 × 中英 × 剛開始／拿過 A：地名在地圖內、不被切、不重疊、不壓別的圖釘、引線對到圖釘；`SHOT=<資料夾>` 另存截圖）。

## 1.3 撞到雪牆／路邊開得出來（`suites/tstuck13.js`，[1.3-STUCK]）
- 使用者回報「基本上撞到雪牆或水溝都出不來」（1.2.1 實測一樣）。修法在檔尾 [1.3-STUCK]＋wallForce 兩行、physStep 一行（都有註解指過去）：玩家往外開（倒車、方向盤打到底往外）時雪包住車角的阻力與推雪阻力變小、停著的車角不再被整根雪牆彈簧頂回；護欄低速時當硬邊界（車尾外甩不再被摩擦拖住）；R 檔貼牆不自動跳 D；正在往外開、車子有在動時卡住卡計時放慢。直直往牆裡踩照舊擋住、照舊出卡。
- `suites/tstuck13.js`：用 App 打包（先 `python3 app/mkapp.py`），`HQS=on,ultra`（預設）、`LV=free,okinawa` 只跑部分。雪地（free、札幌、美瑛、輕井澤、白川鄉、hwy、city）與非雪地路邊護欄（沖繩、九州、富士）兩側，時速 20／40／60 × 10°／30°（＋20 km/h 80° 正面）：R 檔倒車、方向盤往外＋油門 5 秒內回到路上、不出卡、不穿牆；直直踩照舊擋住（雪牆 2 秒內出卡）；護欄倒車車尾碰到不跳 D。約 4 分鐘。
- 第二輪（碰撞線＝看得到的面）：非雪季路邊碰撞線從 3.85 m 移到護欄板面 4.3 m（柱子改到板後面、順著道路），有護欄的路段鋪側溝蓋（每 0.5 m 混凝土蓋、每 20 m 鋼格柵，一個網格）；市區／海邊路緣石 3.90 m；中央護欄 4.30 m 並延伸畫過高速公路漸變段；高速公路橋右側 3.8 m；ETC 安全島加盒子碰撞。
- `tstuck13` 的 `ONLY=align`（標準畫質，沖繩／九州／富士／輕井澤每 8 m 兩側）：碰撞線和水平射線（0.12／0.3／0.7 m）打到的第一個網格差 ≤0.05 m，比碰撞線近的東西要有 N5 碰撞盒；`ALV=` 換關卡。約 5 分鐘。改前（main）沖繩左 308／898 點不合、九州左 304、富士左 342。
- `stuck_shots.js <tag> <資料夾> <關卡:s:側[:top|side]>…`（`APP_HTML` 指 main＝改前）＋`stuck_compose.py <資料夾> <輸出>`：路邊護欄改前／改後對照圖（/home/claude/out13/stuck/）。
- `tcrash` 的 `stuck-reverse-card`（倒車也退不出來 → 出卡）改成 `stuck-reverse-escapes`（倒車 2 秒內離開雪牆、不出卡）。
## 1.3 直角路口（`tools/turn/`，[1.3-TURN] 原型，還沒合併）

- `turn13.js`：段落原始碼；`python3 tools/turn/inject.py` 放到 index.html 檔尾 [1.3-MERGE2] end 之後（已有就整段換掉）。
- 內容：路口前的案内標識（方面及び方向の予告，藍底）、沖繩的警戒標識 201-A＋補助「この先50m」與紅白視線誘導柱、斑馬線、「◇」（所有畫質，1 個網格）；
  高畫質以上路口四周的街廓（STREET2 的關卡用它的房子套件畫進同一個區塊，其他用自己的簡單樓房）、直走支路延長到 220 m、人行道、地面＋裙邊；
  追車視角右上「下一個路口」卡、100 m 前教練提示。可撞的新物件（|d|≤30 且沒有牆）都有碰撞盒，只在畫得出來時有效。內部狀態 `TN`（`TN.stats`、`TN.dbg`、`TN.boxes`）。
- `shots.js <tag> <off|on|ultra> [轉彎,…] [鏡頭,…]`：直拿 393×852 截圖（接近 100／50／20／0 m 追車＋車內、開過頭 10／20／30 m、特寫 zg／zw、俯視 zt）；
  `APP_HTML` 指到 main 打包＝改前。`batch.sh` 依序拍改前／改後；`compose.py` → `/home/claude/out13/turn/`（每張 ≤1080×1920＋總覽）。
- `probe.js`（直角轉彎盤點、直直開過頭的 s／d）、`probe2.js <關卡> <hq>`（直走方向地面高度、TN 統計）。
- 測試 `suites/tturn13.js`（App 打包）：沖繩／市區／交通規則 × 標準／高畫質／極高：建出來、draw call、碰撞盒＝畫得出來、開得到的房子都有碰撞、撞得到、中途切標準畫質、提示卡與教練提示。`LV=`、`HQS=`。

## 1.4 畫面盤點與街景／影子（`tools/look/`，[1.4-LOOK]／[1.4-LOOKB]）
- 盤點：`inv.js <off|on|ultra> <關卡,…> [取樣點數]`（每幀依種類統計 draw call／三角形、陰影 pass 的投影物件，輸出 `work/look/inv_*.json`）、`shots.js <場景.json> <hq> [場景,…]`（同位置同鏡頭截圖；`TAG=old APP_HTML=<改前打包>` 拍改前）、`compose.py`（盤點圖）、`probe.js <關卡> <hq> <s> [R] [D0] [D1]`（某位置附近有哪些網格）。
- [1.4-LOOKB] 原始碼在 `look/lookb.js`，`python3 tools/look/inject.py` 放到 index.html 檔尾 [1.4-PED] end 之後（已有就整段換掉）。內容：靜態物件的地面影子（跟 v22 接觸陰影併成 1 個 InstancedMesh、只畫鏡頭附近）、規則關房子（標準：外牆貼圖＋彩色鐵皮屋頂；高畫質：f24 房子套件雪國版，原本方塊留著當碰撞）、雪地針葉樹（標準：樹冠外緣；高畫質：45 m 內近景群組）、高速公路關 ETC、隧道內壁、PA 休憩所。測試掛勾 `window.__dojo.lb.stats()`。
- 地面影子的做法（修正版）：每 20 m 一格、用到才算（開場只算車子附近 60 m，其餘每幀最多 2.5 ms 分幀補；太陽換方向一格一格重算）。影子沿太陽方向切段、寬的再橫向切條，每段貼「看得到的」地面：`lbRecvY(x,z,lim)` 查世界裡靜態網格朝上的三角形（第一次被問到才建格子、只建路兩側 ~64 m），沒有網格才用道路／地形函數（市區、小鎮的人行道和空地是疊上去的網格，地形函數差 1～2 m）。最後 `lbShFilter` 安全網：看得到的部分（濃度 ≥ 0.1）離底下地面 > 0.12 m 就整片丟掉。
- `overlay.js <hq> sweep <關卡,…>`／`overlay.js <hq> <場景.json>`：遊戲真正畫面（含後製）開關地面影子交錯各抓 5 幀，比車、NPC、行人、熊、鹿的剪影（離地 0.15 m 以上）有沒有被影子蓋到；`scenes/ov.json` 是近看鹿、熊、行人、公車、卡車等場景。`align.js <hq> rules,hwy`：看得到的面 vs 碰撞面（≤ 0.3 m）。
- `chk.js <hq> <關卡,…>`：各關建得起來＋統計（`lb.float`：整關影子的離地最大值、丟掉幾片；`lb.recv`：地面網格格子）；`t.sh build tghost1 tghost2 tstreet tview t31 selftest`（依序、各自拿鎖，輸出 `work/look/t/`）。
- 改前／改後對照：`compose_after.py`（讀 `work/look/shots/old_*`、`new_*` 與 `work/look/perf_final.json`）→ `/home/claude/out14/look/after/`。效能：`FIX=1 node tools/hq2/perf_all.js`（極高的後處理依幀時間變動，用 `NS=3` 比較才公平）。

## 1.4.1 紅綠燈遠處看得到＋ETC 只開自己那一道（`tools/sig141/`，[1.4.1-SIG]）
- 程式在 index.html 檔尾 [1.4.1-SIG]：所有號誌（基本關路口直式、規則／一般駕駛關橫式＋箭頭、無限自駕路夏 g23、v22 行人號誌、平交道警報燈）建關後掃一次，亮的燈畫進同一個 Points（1 個材質、1 個 draw call，有最小畫面尺寸、近處變淡、霧只算一部分、有深度測試、只朝燈面方向亮）；熄燈鏡片變暗。可調參數在 `SIG`（`window.__dojo.sig`）。ETC（v19EtcBuild 兩道）只開玩家那一道，車流的車從另一道過才開那一道（`SIG_ETC`）。
- `probe.js [關卡,…]`：各關掃到幾盞燈（種類）、ETC、前方等紅燈的車。`shots.js [場景,…]`（`TAG=before|after`，改前 `APP_HTML` 指 main 的打包；場景在 `scenes.js`）→ `work/sig141/<TAG>/`；`compose.py` → `/home/claude/out141/sig/`（白天、夜間、大雪近／遠，ETC 通過）。
- `etcprobe.js [關卡,…]`：教練開過每個收費站（玩家那道、兩支柵欄角度、車流有沒有過）；`LANE=-2.2` 改成停在右道讀卡再過。`batch.sh perfmain perfnew t33 tkyoto tfuji tview selftest etc etcR`（依序、各自拿鎖，輸出 `work/sig141/t/`）。
## 1.4.1 效能紀錄（給開發者）（`tools/plog/`、`suites/tplog141.js`，[1.4.1-PLOG]）
iPhone 上的頓一下在無頭 Chrome 重現不出來，所以遊戲裡一直開著一份很省的紀錄：每趟記平均 fps、1% low、>34／>100 ms 的幀數、最慢 5 幀的位置，
慢幀（>34 ms；30 fps 模式下 >50 ms）或很慢（>100 ms）時記一筆事件（位置 s、時速、狀態、畫質、上一張的 CPU 分段、WebGL 程式／貼圖／幾何的變化、發生的事）。
只存在手機的 localStorage（`jddPlog.v1`，最多 10 趟、約 200 KB），**不會從網路送出**，也不含個人資料。

**給 App 擁有者（在 iPhone 上）**
1. 打開：首頁下面「設定」→「關於、條款與隱私」→ 連點最上面的版本文字「App 版本 …」**7 下**（1.5 秒內連續點）。出現「已開啟效能紀錄」就好了（只要開一次，之後一直在）。
2. 開車：照平常開會頓的那條路線（開完、失敗、中途回選單都可以；每一趟都會自動記）。
3. 複製：「設定」→「其他」→「效能紀錄（給開發者）」→ 看到最近幾趟的平均 fps、慢幀次數 → 按「複製紀錄」。
   （開車中也可以按「⋯」→「設定」→ 最下面「資料」→「效能紀錄（給開發者）」。）
   沒辦法自動複製時會出現一個文字框：長按 → 全選 → 拷貝。
4. 貼上：貼到給開發者（Claude）的訊息裡。紀錄可能有幾萬字：LINE 一則最多 1 萬字會被截斷，請用 Claude 對話、備忘錄或郵件。
5. 「清除」要按兩下才會清掉；清掉不影響遊戲進度。

**給開發者**
- 讀：把貼上的文字存成檔案，`node tools/plog/read.js <檔案>`（`-` 讀 stdin；`TOP=8` 每關列幾個、`RUN=<序號>` 只看一趟、`ALL=1` 全部事件）。
  印出裝置（UA、GPU、DPR、螢幕）、每一趟（fps、1% low、p99、慢幀數、平均 CPU／runFrame／render、畫質 hq／QL 的變化、30 fps 目標、vsync）、
  每趟最慢 5 幀、每關最卡的事件（附「←CPU」＝上一張 JS 做太久、「←不是 JS」＝GPU／系統／GC）和最常卡的路段（每 100 m）、每趟的設定。
- 欄位：`cols`＝`t`（這趟第幾秒）、`ms`（和上一張的間隔）、`cpu`／`run`／`rnd`（上一張的整幀／runFrame／render CPU）、`s`、`kmh`、`st`（`sts` 的索引）、
  `hqL`、`ql`、`dProg`／`dTex`／`dGeo`（從上一張開始到這張開始 WebGL 程式數／貼圖／幾何的變化；dProg>0＝當時才編譯 shader）、`heapMB`（iPhone 沒有＝-1）、`tags`（`tags` 的位元：進出隧道、撞擊、天氣、重建場景、教練提示、context lost／restored、自動畫質換級、畫質等級、倒數、示範、重播）。
- 120 Hz（ProMotion）：開車時 [PERF] v25 每兩個 vsync 畫一張，只算真的畫了的那張；`q.vs` 是量到的 vsync（8.3＝120 Hz）。iPhone 的 performance.now 精度可能只有 1 ms。
- 開關：TestFlight 和 App Store 是同一個檔案，網頁層分不出來，所以用點 7 下；網頁版網址加 `?plog=1`（或 `window.__PLOG_DEV=1`）也會顯示入口。測試掛勾 `window.__dojo.PLOG`、`plogExport()`、`plogUnlock(true|false)`。
- 測試 `suites/tplog141.js`（App 打包）：環狀緩衝上限、10 趟／200 KB 上限、每幀成本（外層包裝開／關各 2 萬次，加上 runFrame／render 的 performance.now）、真的遊戲幀開／關交替的 CPU 中位數、點 6 下不開／7 下開／重新載入還在、真的開一趟後複製（navigator.clipboard、Capacitor Clipboard、文字框）、JSON 欄位、read.js 讀得懂、清除要兩下、沒有網路呼叫、英文沒有中文。`ONLY=ring,cost,unlock,copy,net,en`。
- 截圖：`plog/shots.js <輸出> [before|after] [zh|en]`（`APP_HTML` 指 main＝改前）＋ `plog/compose.py` → `/home/claude/out141/plog/`。
## 1.4.1 出國懶人包（`[1.4.1-PACK]`，`tools/pack141/`）

- 大補帖頂端列下方的「出國懶人包」→ 預覽頁（`#gmPack`）→「儲存或分享 PDF」／「存成圖片」。頁面每次從 `BOOK`（標「和台灣不同」的條目，沒標的章取第一條；每條只取第一句）、`SIGNS`、固定的緊急電話／駕照／ETC／事故資料（`PK_TEL`、`PK_INFO`）和出處 `PK_SRC` 產生，1080×1920、≤6 頁（放不下就縮字級）。QR 碼與 PDF 都是自己寫的（`pkQr`：byte 模式、糾錯 M、版本 1～5；`pkPdf`：每頁一張 JPEG）。測試掛勾 `window.__dojo.pack`（`make()`、`info()`、`log()`、`qr()`、`pdf()`）。
- `suites/tpack141.js`：中英文頁面、英文沒漏翻（日文只能出現在號誌名稱）、出處頁（每個網址、整理日期、免責）、每頁品牌頁尾、文字不超出邊界、QR 用測試自己的解碼器（格式碼、遮罩、Reed-Solomon 症狀值、byte 模式）解得出 App Store 網址、網頁下載的 PDF（自己解析 xref＋`qpdf --check`＋`pdfinfo`）與 PNG 有效、App 模式（假 Capacitor）寫 CACHE 再分享、取消、號誌加到 42 個＋多一章仍 ≤6 頁。`ONLY=zh,en,dl,app,grow`。
- `pack141/shots.js all zh|en`（標題列改前／改後、預覽頁、每頁原圖 → `work/pack141/`）、`pack141/compose.py`（→ `/home/claude/out141/pack/`）、`pack141/batch.sh tpack141 t27 tiap tview l10n1 l10n2 l10n3 l10n4 selftest`（依序、各自拿鎖，輸出 `work/pack141/t/`）。

## 1.4.1 畫質稽核修正（`[1.4.1-FIX]`，`tools/fix141/`）

- 程式在 index.html 檔尾 [1.4.1-FIX]，參數 `FX`（`window.__dojo.fx`）：夜雨煞車倒影（HQN 地面光層尾燈項改成每盞燈一條窄倒影、亮度上限）＋尾燈光暈 ×0.6；隧道牆外地形壓平；標準畫質也建 [1.3-TURN] 的路口街廓（沖繩）；樹的霧距離 ×0.6；標準畫質雨雪夜不顯示星星；分隔道路的對向車道／標線／右側地形三角形順序反過來（原本朝下被剔除）；簡報頁預熱 NPC 車材質（carwheelHQspin）；自由練習／無限雪路（冬）路口號誌開近變綠；追越し禁止圓牌裡的車和箭頭改藍色。
- `shots.js <off|on|ultra> <場景,…>`（`SCFILE=tools/fix141/scenes.js`，`TAG=before|after`，改前 `APP_HTML` 指改前的打包）→ `work/fix141/<TAG>/`；`signshot.js`（追越し禁止圖）；`compose.py` → `/home/claude/out141/fix/`。
- `compprobe.js`：簡報頁預熱後沿路放車跑幾幀，列出開車中新編譯的程式與用到它的物件（`HQS`、`LV`、`STEP`、`FR`、`TOD`；[1.4.1-WARM] 起每個 HQ×關卡各開新頁＝每關都是開 App 後第一關，`SAME=1` 改回同一頁依序開）。
- [1.4.1-WARM]：`warmdiag.js`（開車中新編譯的程式跟預熱過的哪個最像、差在哪些參數、用到它的物件）、`sigprobe.js`（自由練習／無限雪路號誌變綠、燈對到的路口）、`tunrows.js`（隧道洞口外那一列地形高度）、`tnroad.js`（路口街廓有沒有蓋到路：街廓平面／房子跟路面畫到 0.5 m 格子數重疊，`LV`、`HQS`、`ALL=1` 列出位置）、`tndrive.js`（教練照路線開過每個街廓路口，不能撞到東西）、`townscenes.js`＋`town_compose.py`（市區／交通規則標準畫質街廓改前／改後 → /home/claude/out141/town/；`APP_HTML` 指改前打包、`TAG=townB`／`townA`、`SCFILE`）。
- `batch.sh tghost hcrash htun tfuji ts19 t33 tshadow13 tstreet tturn13 tview t2 t21 comp selftest`（依序、各自拿鎖，輸出 `work/fix141/t/`）。

## 1.4.1 路右側的地形（`[1.4.1-RSIDE]`，`tools/rside/`）

- 程式在 index.html 檔尾 [1.4.1-RSIDE]（`window.__dojo.rs`）：建網格時把朝下的地形整片翻正；雪牆凹痕／v22 雪壁右側法線取反；冬季分隔路段 v22 唇口加偏移；京都北詰前右側地形壓到河面下。
- `probe.js <off|on|ultra> [關卡,…]`：各關地形網格朝上／朝下的三角形數、法線朝下的頂點數、在哪一側、RS／FX 統計。
- `scan.js <off|on|ultra> [關卡,…] [輸出.json]`：逐關盤點兩側物件跟地形（埋住／浮空、合併網格每 6 m 一群的埋住比例與浮空、地形蓋住水面／路面／人行道），右側跟左側比；`BUR=1.2` 改「埋住」的門檻。
- 截圖場景（給 `fix141/shots.js` 的 `SCFILE`）：`scenes.js`（每關往右前方看，對照圖用；無限雪路固定種子）、`hot.js`／`hot2.js`／`hot3.js`（盤點找到的可疑位置）、`tun.js`（隧道）、`band.js`（分隔路段頭尾俯視）、`lr.js`（同位置左右比）。改前 `APP_HTML` 指改前打包、`TAG=rs_before`；改後 `TAG=rs_after`。
- `compose.py` → `/home/claude/out141/rside/`（標準／高畫質各 2 張）；`batch.sh build tghost1 tghost2 tghost3 tview selftest tfuji tkyoto tturn13 tstreet tshadow13 ts19 thitch13`（輸出 `work/rside/t/`）。

## 1.4.1 路邊標誌的支柱不再蓋住牌面（`[1.4.1-SIGNPOLE]`，`tools/signpole/`）

- 程式在 index.html 檔尾 [1.4.1-SIGNPOLE]（`window.__dojo.sgp`）：gSignPost 牌面挪到支柱前面；雪牆埋住的牌子拉高；警告牌和規則號誌同一點時警告牌往前挪；WARM 加鹿材質、路面 bump 另一種。P 標誌、踏切 ×、京都補助標誌、停車場發券機標示在原處修（有註解）。
- `probe.js [輸出.json]`：逐關從自己車道（牌前 25 m、12 m）對每個牌面中間 5×5 點打射線，列出被什麼擋住（自己的支柱 self、2 m 內 near、更遠 far）；`LV`、`HQ`；`APP_HTML` 指改前的打包＝改前（要放在 `app/www/` 底下）。
- `shots.js <tag> <off|on|ultra> <關卡:s:lat:y:back:fov[:eyeLat:eyeH],…>`：駕駛視角看牌子（`SW`／`SH`；加 eyeLat、eyeH 從雪牆上方看支柱底有沒有浮空）；`compose.py` → `/home/claude/out141/signpole/`。
- `deerdiag.js`、`compdiag.js`：札幌開車中編譯的程式完整 cacheKey、跟現有程式差在哪個參數（路面 bump 是第 22 個 bumpMap）。
- `swapdiag.js`：無限雪路起點與換段逐幀記 shader 編譯次數（`SGP.comp`＝換世界那一下 renderer.compile 新增幾個程式、花幾 ms）。
- `batch.sh perfbase perfnew tfuji tkyoto tghost comp tview selftest`（依序、各自拿鎖，輸出 `work/signpole/t/`）。

## 1.5 日光いろは坂（`[1.5-NIKKO]`）

- 兩關（各約 5 分鐘）：`nikko`「いろは坂・上山」（清晨；馬返 → 第二いろは坂 20 彎い～ね → 明智平 → 隧道（還是上山單行）→ 中禪寺溫泉（這一小段才雙向、右邊看得到湖）→ 華嚴瀑布停車場）、`nikko2`「いろは坂・下山」（傍晚；中禪寺溫泉 → 第一いろは坂 28 彎な～ん → 馬返 → 清滝 → 日光市區停車場）。完整版、熱門路線，地圖一個「日光」圖釘（兩關）。
- 幾何：`nkMake(spec)`＝前段＋髮夾彎（180° 圓弧、半徑 11～18 m）＋直線＋後段，`lv.nk.arcs`（s0、s1、i、k＝いろは第幾字、dir、R）。
- 地形：`nkProf(lv)`（整片山坡一個高度函數 Hf，每點往兩側鋪到「兩層路中間／髮夾彎圓心／220 m」，相鄰點終點差 ≤4 m；市區、停車場、明智平左側用 urban 斷面，湖邊用富士的湖岸斷面）；`v19Terrain`、`v19TerrAt` 包一層。`land()` 回 grass／urban／coast，上坡側不放護欄。
- 物件：いろは牌 48 面一張 atlas（`nkAtlas`，每關 2 個 draw call）、落葉 1 個 InstancedMesh、山坡樹用 F24 樹種＋每 `NK_CELL` 見方 × 樹種一組（`nkTreesAdd`，在 f24TreeSwap 之後加，f24TreeFrame 剔除與遠近精細度，`NK_TREE_NEAR`／`NK_TREE_FAR`；每組的樹打散，`NK_TREE_D0` 外越遠畫越少、到 `NK_TREE_FAR` 剩 `NK_TREE_KF`）、地形每 2 m 一列（`v19TerrAt` 在偶數列之間內插）；上山的隧道用 v19 隧道（`lv.tunnel`，LED 字換成「トンネル内 点灯／車線変更禁止」）；v19 的洞口方塊與山頂蓋板拿掉，改用 `nkTunHill`（混凝土洞門：拱形開口、壓頂帶；山頂蓋板跟兩側地形第 5 欄同一個頂點接起來），隧道前後的山在 `nkProf` 裡鋪（`nkTunZ`：洞口外切土坡、洞身上方填成山坡），`v19Mountain` 對日光不作用，標準畫質樹與落葉畫六成；湖 1 個；明智平（停車場、停的車、纜車站、閘門）2 個。山路不放路燈；不放 F24 小聚落、郵筒、公車站牌、販賣機。
- NPC：`nkb1` 觀光巴士（上山：彎道裡 d≈0 用兩條車道，最後排在明智平隊尾；下山：一車道慢慢下山，停在馬返公車站）、`nkq1–3` 明智平排隊的車（左車道）。單行道段不生對向車、不檢查靠左。
- 教練：`nkCoach`（跟巴士保持 ≥2.8 秒、明智平換右車道超過、停車格；方向盤用短前視點＋曲率前饋，髮夾彎才不會甩出去）。
- 猴子（[1.5-MONKEY] 的 API）：`lv.mk15=[{s:lv.nk.MK,side,n,kind,rail:{d:4.3,y:.92}}]`（上山 mix 4 隻、下山 road 3 隻；`nkMonkeys` 依那裡有沒有護欄改 side／坐的高度）；つづら折り 206 用 `mk15Sign(s,'tsuR'|'tsuL')`、サル注意用 `mk15Sign(s,'monkey')`；禁止餵猴告示 `mk15PutBoard`（上山明智平、下山第一いろは坂入口前各一塊）；評分與「超過 15 不給 A」在猴子模組的 finish 包裝裡。
- 地圖：「日光」圖釘放在東邊海上（`pin:[144.0,38.9]`，引線指回日光），直拿各尺寸其他圖釘不動。`nkPinSpread`（排地名之前）：地圖寬 ＜330 px（橫拿）時圖釘看起來縮成 36 px（點擊範圍 .c 仍是 44×44 px，外圈透明），有重疊的圖釘（以 44 px 點擊範圍算）（含進度角標 A×n）推開最小距離，推過的有 at 的引線終點跟著移、沒有的補引線＋小圓點指回原位置。`u13MapFit` 包一層：第一次找不到地名全不重疊的組合才放寬節點上限（`U13F.nmax`＝30 萬）再找；英文還找不到就把長地名縮短（`NK_MAP_SHORT`：Karuizawa、Tokyo、Motobu、Yufuin，只換地圖上的字）；橫拿時路線起點名稱（成田、名古屋）彼此碰到就藏後面那個。tmap13 加「圖釘彼此不重疊、進度角標不被蓋」；改前／改後對照 `python3 tools/nikko/pins.py <改前截圖> <改後截圖>`（截圖用 tmap13 的 `SHOT=`）。
- 量測：`FIX=1 node tools/hq2/perf_all.js <tag> <hq> nikko,nikko2,fuji,kyoto`；路線上定點 `node tools/kyoto/perfpts.js <hq> nikko 400,1500,2100`。髮夾彎最密處（上山 s≈320、下山 s≈640）高畫質／極高約 269k／496k、257k／458k 三角形（富士 s 3507 同樣量法 266k／468k）。
- 測試與截圖一次跑：`tools/nikko/batch.sh tnikkoA tnikkoB tmk15 tghost tmap tpack l10n comp perf shots tview selftest`（log 在 `work/nikko/t/`）；`python3 tools/nikko/final.py` 合成完成圖。

## 1.5 日本獼猴（`[1.5-MONKEY]`，`tools/mk15/`、`suites/tmk15.js`）

給日光いろは坂路線（`[1.5-NIKKO]`）用的獨立模組；沒放猴子的關卡完全不經過（不建模型、不跑邏輯、0 個 draw call）。
教學（使用者核准）：有猴子＝慢慢停、等牠走開；不開窗、不餵（日光禁止餵猴）。拿 A＝經過猴子時速 ≤15（`MK15.cfg.aKmh`）。

**放一群猴子**（2～5 隻）：在關卡定義寫 `lv.mk15=[{…}]`，或建世界前呼叫 `mk15Spawn(lv,{…})`（回傳正規化後的設定）。
- `s`：這群的位置（m）；`side`：`1`＝左側（d＞0，靠左行駛的那一側）、`-1`＝右側；`n`：2～5（3 隻以上會有一隻小猴）。
- `kind`：`'rail'` 全部坐在護欄／路邊；`'cross'` 依序走過馬路（車子開到 55 m 內才出發，有車流靠近會先等）；`'road'` 1～2 隻坐在車道上（車子停下來 2 秒多、或很慢地靠近，牠才走開）、其餘坐路邊；`'mix'`（預設）約一半過馬路、其餘坐路邊。
- `rail:{d,y}`：坐的位置＝|d|（m）與離路面高度（坐在護欄梁上就填梁頂高度；富士關的護欄量到 d 4.3、梁頂 0.92 m）。預設 `{d:3.6,y:0}`＝路肩外的地上。
- `trig`：多遠出現（預設 90 m；沿路距離或水平距離其中一個進到 trig 內就出現，開過 70 m 而且水平離開 trig+20 m 才收，髮夾彎上下層不會突然冒出來／消失）；`p`：出現機率（預設 1）；`sign`：自動在 150 m 前放「サル注意」（預設 true；前 400 m 內已有就不重複）；`board`：自動在 100 m 前左側路邊放禁止餵猴告示（預設 false）。
- 關掉「超過 15 不給 A」：`lv.mk15A=false`。

**其他函式**（同一個 IIFE 裡直接呼叫）：
- `mk15Sign(s,'monkey'|'tsuR'|'tsuL')` → 放進 `lv.signs` 的路標（`j_monkey`「サル注意」、`j_tsuR`／`j_tsuL`「つづら折り」＝警戒 206），教練會唸 `say`。
- `mk15PutBoard(s,d=4.6,face=1)` → 在路邊放「サルに エサを与えないで！」告示牌（建世界之後呼叫，加進 `world`；`face=-1` 給反方向的車看）。`mk15Board()` 只建模型。
- `mk15Grade(st)` → `{seen,pass,maxKmh,hit,ok}`（`ok`＝沒撞到且經過 ≤15）。結果頁評語與「超過 15 不給 A」已經包在 `finish` 裡，路線代理不用另外接。
- 教練提示、事故文字在 `MK15_SAY`（中英都有）；教練示範／跟車：猴子在車道上或正在過馬路 → 停在約 10 m 前踩住煞車等，其他 → 時速 12 經過。車流（`[1.4-BEAR]` 的動物清單）也會停下來等。
- 撞到 → 路線關卡 `pendFail('撞到猴子了')`、無限模式 `endlessAccident`；開太快逼近時猴子會跳開（「キャッ」叫聲，教練提醒「太快了…」）。
- 測試掛勾 `window.__dojo.mk15`：`force({on,n,kind})`（強制出現）、`st()`、`mk15Spawn`、`mk15Grade`、`mk15OBB(m)`、`mk15Drawn(m)` 等。

**模型**：原創寫實（灰褐毛、紅臉、短尾、紅屁股）；四腳（走、跳開由 vertex shader 擺腿）＋坐姿（頭轉向車）兩種網格，高畫質約 3,520／3,400 三角形、標準約 1,300／1,130（1.5 細修：眉骨、虹膜＋瞳孔、鼻樑、嘴、坐姿手搭膝蓋＋拇指／大拇趾、跳開分起跳／空中／落地三段（`iA.x`＝跳的進度）、材質裡的細毛絲明暗＋輪廓毛邊）；
整群共用 3 個 InstancedMesh（四腳、坐姿、地面圓影，同一個 Lambert 材質），最多 `MK15.N`＝12 隻。建世界時兩種畫質的網格先建好並掛進場景（隱藏），另有 `WARM_LIST` 項目 `mk15`／`mk15sh`：開車中不建網格、不編譯 shader。

**號誌圖鑑**：新增「右つづら折りあり」（206，放在踏切前）、「動物が飛び出すおそれあり（サル）」（放在動物注意後）；`[1.2]` g23 的「サル注意」路標（`a23_monkey`，原本像人形）也換成同一張猴子圖。

**工具**：
- `suites/tmk15.js`（`HQS=off,ultra`、`ONLY=none,coach,hit,fast,sign,en`；`LV`／`S` 換關卡與位置，預設富士關 s 3420）：沒放的關卡不受影響、教練拿得到 A（坐車道上那群會停下來等）、沒有幽靈（有狀態就有畫、畫的位置＝碰撞框）、車流不穿過、開車中不編譯 shader、時速 70 撞到 → 「撞到猴子了」、時速 30 經過 → 不給 A、圖鑑位置與第 5 欄標籤、英文。
- `mk15/shots.js [studio|road|signs]`（`MK15OUT=<資料夾> APP_HTML=<改前的打包>` 拍改前，細修對照用）（棚拍三種動作、富士關路上情境、號誌與圖鑑頁；`ONLY=road_rail,…` 只拍某幾張）→ `work/mk15/`；`mk15/compose.py` → `/home/claude/out15/monkey/`（3 張預覽圖＋第 4 張細修改前／改後，改前讀 `work/mk15/before/`）。

## 1.5 效能說明（`[1.5-PERF]`，`tools/perf15/`、`suites/tperf15.js`）

無頭瀏覽器是 swiftshader，GPU 時間不可信，所以只看代理指標：draw call、三角形、程式數、陰影 pass、透明 draw call 與畫面覆蓋（估計上限）、每幀 JS（runFrame／frame／render）、CPU 取樣熱點、每幀配置。
程式在 index.html 檔尾 `[1.5-PERF]`（`window.__dojo.pf15`：`on`／`merge`／`gov` 可關掉比對，`skip` 累計省掉的 draw call，`mg` 合併統計）。三項都不改畫面：

| 項目 | 做了什麼 | 改前 → 改後 |
|---|---|---|
| ① 熄燈光暈不畫 | 不透明度剛好 0、不寫深度、一般／相加混色、沒有自訂 shader 的內建材質，不送 draw call（玩家車煞車燈／方向燈／倒車燈光暈熄著時 8 個、車內淡出完的面板 1 個）。混色結果＝底下原本的顏色，畫不畫一樣；陰影 pass、onBeforeRender 不受影響 | 每關開頭平均 draw call（31 關，`perf_all.js`）：標準 90.8 → 82.5、高畫質 90.7 → 82.5（含 ②）；車外每幀 −6～−9、車內 −1 |
| ② 路口白線合併 | 一般駕駛關（g19：市區、高速、停車場）斑馬線、停止線、合流虛線原本一條一個網格；同材質（MeshBasic、不透明、沒貼圖）、平放、不會動、沒被 G19.etc／sig／npc／ped 記住的，每 120 m 見方併成一個（頂點以第一條為原點，精度不變）。平的不算碰撞（n5 高度 <0.8 m 不收），地面影子接收面照讀 | 市區 52 條 → 7 個、高速 19 → 2、停車場 12 → 1；市區 s234（全遊戲最重的路口）高畫質車外 151 → 135、車內 155 → 144、極高主畫面 157 → 137；最重場景（`perf_all.js`）標準 124 → 113、高畫質 129 → 109 |
| ③ 自動畫質不連降 | QL（1 秒一次，換流暢度分級）跟 V22G（0.5 秒一次，降解析度上限）各自數「連續幾秒太慢」，同一段卡頓可能 1.5 → 1.25 → 1.0 連降兩格；改成一邊「真的換了」，另一邊計數歸零重看新幀時間。審查修正：QL 看 lvl 有沒有變（省電包裝拒絕升級不算）、V22G 看實際生效的解析度與 min(ext, v22ExtMax())（被夾住的步驟不算）；V22G 換了而 QL 6 秒內剛升級 → QL.lastUp 順延，「升了又降就鎖住那一級」照樣有效 | 模擬（解析度 1.5 時 24 ms／幀、越低越快）7 種時間錯位：改前 2 種掉到 1.0、改後 0 種（停在 1.25）；很重（60 ms）照樣一路降、很輕（15 ms）不降 |

| ④ 極高反射只畫 80 m 內（使用者核准） | 車身即時反射（CubeCamera 128²，每 2 幀 1 面）離反射鏡頭 `PF15.reflD`（80）m 外的網格不畫；天空群組照畫，InstancedMesh／粒子不判斷。`PF15.reflD=0` 關掉 | 每面：市區 s234 68 → 53 call、231k → 225k 三角形；富士 s2933 62 → 53、231k → 212k；京都 s593 50 → 44；主畫面不變（每幀平均約 −3～−8 call） |
| ⑤ 極高 AO 取樣 10 → 6（使用者核准） | AO（半解析度）shader 迴圈次數改成常數 `AON`；`PF15.aoSet(10)` 關掉（算式跟原本一樣），也可以設 8 | AO 那一步每像素讀深度 15 → 11 次（−27%），後處理估計 −10%；AO 平均差 0.3～0.9／255、差 >8 的像素 0.8～3.4% |

- 量測（改前，高畫質，`measure.js` 沿路線取點）：draw call 60～155、三角形 7～35 萬；陰影只有玩家車投射（9～16 個 draw call），陰影已經不是負擔；每幀 JS：runFrame 0.5～2 ms、frame 其餘 0.6～2 ms（本機）。
  最重 5 個場景：市區 s234 路口（極高 207～214 call／52～61 萬三角形：斑馬線 31 個網格、反射面、行人、街樹）、富士 s2933 河口湖畔（172／49～51 萬：路線 NPC 21 call、f24 街景、樹）、日光 s1379 明智平（153／34 萬：巴士＋排隊車 30 call）、沖繩 s2693（146／44～48 萬：地形、地面影子透明覆蓋估計最大）、九州 s2565（143／50～51 萬：地形、f24、樹）。極高另外每 2 幀畫 1 面車身反射（CubeCamera 128²，每面 50～60 call、18～28 萬三角形）。
- 自動畫質門檻（看過、只改 ③）：QL 平均 >1.25×目標 連 2 秒降、<1.06× 連 8 秒升（升了 6 秒內又降＝鎖住那一級）；V22G >1.3× 連 2 秒、<1.08× 連 5 秒；HQW 低於 2/3 目標 fps 累計 10 秒 → 自動畫質永久降一級（HQL.auto），省電鎖 30 Hz 10 秒 → HQL.drop。門檻本身合理。
- 工具：`measure.js <tag> <hq> <關卡,…>`（`NP`、`TF`、`SETTLE`、`VIEWS=out,in`、`PROF=0`；輸出 `work/perf15/<tag>_<hq>.json`）＋ `sum.py <tag_hq,…>`（表格、最重場景、JS self／total、配置 KB／幀）；`trprobe.js <hq> <關卡:s:in|out[:天氣],…>`（每個透明 draw call 的材質、不透明度、數量）；`reflprobe.js <關卡:s,…>`（極高反射每一面畫什麼、多大）；`shots.js <tag> <hq> <關卡:s:視角,…>`（同鏡頭截圖，`APP_HTML` 指改前打包）＋ `compose.py` → `/home/claude/out15/perf/`；`batch.sh tperf15 tghost tview selftest t36 ts19 tmk15 tcars15 tfuji tkyoto tnikko comp perf`（輸出 `work/perf15/t/`）。`hq2/perf_all.js` 加 `VIEW=in`（車內視角）。
- `hqshots.js <refl|ao> <關卡:s:tod:鏡頭,…> <值,…>`（極高兩項同一頁、同一幀切換開關截圖＋每面 call／三角形、AO 差異；鏡頭 chase／side／bld）＋ `compose_hq.py` → `perf_03_反射80m.png`、`perf_04_AO.png`。
- `suites/tperf15.js`（App 打包，`ONLY=skip,merge,gov`）：skip＝正常畫一幀後把省掉的物件照原材質疊畫回去，像素 0 差異、draw call 正好少那幾個（三種畫質 × 車外／車內，踩煞車時光暈照畫）；merge＝三角形（世界座標）一樣、只畫標線同鏡頭比對 ≤1 個邊緣像素、遊戲畫面 call 變少、合併網格高度 <0.8 m；gov＝模擬時鐘（performance.now 換成模擬時間）：同一段變慢只降一格且不比關掉差、lvl3 輕 lvl2 重要停在 lvl3（鎖級）、省電模式拒絕升級不重置 V22G、很重照降、很輕不降；mergeProd＝正式路徑（不留原網格）合併數一樣。
- 還可以做（沒做）：極高反射改每 3 幀 1 面（平均每幀再 −10 call 左右；反射更新變慢，要核准）；停車場 G22P 29 個小方塊、路線 NPC 車輪合併（−20 call，中風險：會動、會撞）；地面影子在簡報頁先算完（開車中 2.5 ms 的分幀工作移到開場前，載入多約 1 秒）；自動畫質先降解析度到底再降畫質等級（產品取捨，要決定）。開車中配置的主要來源是 three.js 內部（V8 才算配置，iPhone 的 JSC 不算）跟 physStep，要動原函式，效益低。
## 1.5 冬天路邊入口的雪牆開口（`[1.5-SNOWGAP]`，`tools/snowgap/`）

- 原始碼 `tools/snowgap/snowgap.js`，`python3 tools/snowgap/inject.py` 放到 index.html 檔尾 [1.4.1-SIGNPOLE] end 之後（已有就整段換掉）。測試掛勾 `window.__dojo.sng`（`SNG`：`ents` 入口、`gaps` 開口、`skip` 開不了的、`boxes` 補的 N5 盒子、`ms`／`bms` 建關多花的時間；`check()`；`H(s,d)` 開口附近雪的高度）。
- 入口：VIS2 便利商店／加油站（標準）、[HQ] 便利商店／加油站、v25 店家（有「駐車場」看板的停車場）、[HQ] 札幌北海道民宅的車庫。有停車場網格的店家建的時候放在路面高度＋10 cm（原本放在牆後地形上，停車場浮在半空）。
- 碰撞：開口附近一段的雪牆改照網格的三角形算雪的高度（高出路面 0.3 m 以上＝雪，軟的），其他地方的 wallAt 不變；剷過的地方 surfAt 是壓雪（snow）。
- 開口裡的東西：路燈、電線桿、矢羽根（實例）躲不開時往下接到地面（頂端不動）並補盒子；小東西、樹收起來；消火栓只能在斜坡上（四周留雪）；標誌一律躲開（[1.4.1-SIGNPOLE] 拉高的牌子改前改後相同）。
  開口附近的靜態網格由這裡照三角形補 N5 盒子（≤30 m、外框四角都在開口那側路外（|d|≥3.85）且在開口範圍內的網格在 N5 掃描時藏起來，避免合併了好幾件東西的網格變成一個看不見的大盒子；其他照舊交給 N5）；[1.3-STREET] 的東西不擺在開口與斜坡上（電線桿挪到開口外 0.9 m）。
  開不了口的店家（標誌擋住）仍把停車場剷平（店放在路面高度，不能埋進雪裡），前面的雪牆留著（SNG.skip 有記）。
- 停進去（⑥）：便利商店／加油站／店家停車場的開口（不含民宅車庫）往外開到 |d|≤22 m（`lotD`）不算衝出路面（openOff），停車場內不算靠左違規；標準版的店整組（網格頂點、燈）降到路面高度。停車場深處（路外 12 m 以後，含後面雪堆腳下）車開得到的柱子、樹幹補盒子，矮樹叢等小東西收起來。開出來到路邊前要先停車（速度 ≤3 km/h），沒停＝`lotstop`；沒有靠左規則的關卡另外看 10 秒靠左（`lotleft`）。教練提示一次（中英）。車流不進停車場（車流只走車道）。停車場裡（車在路外）調頭、倒車入格車頭轉超過 100° 不算打轉（時速 >3 且側滑 >60° 的真打滑照算）；「從失誤前重練」「教練示範」也重置停車場狀態。
- `batch.sh tsnowgap sgpbase sgpnew comp tghost tview tsmoke13 tstuck13 t31 perfbase perfnew cost selftest`（依序、各自拿鎖，輸出 `work/snowgap/t/`；改前＝`work/base/index.html`，main 的 App 打包自己放）、`batch_shots.sh`（改前／改後截圖）、`invlist.py`（tsnowgap 的 JSON → 盤點清單 CSV）、`what.js <hq> <關卡> <s> <d>`（某點附近有哪些網格與盒子）。
- `inv.js [off|on] [關卡,…]`（盤點：每個入口前面的雪牆高度、碰撞擋住幾 %、附近的物件；`APP_HTML` 指 main＝改前）、`lvinfo.js`、`probe.js <hq> <關卡> '<js>'`、`cost.js <hq> [關卡,…]`（建關多花的時間）。
- `shots.js <tag> <off|on|ultra> <關卡:s:d:back:eyeLat:eyeH:fov[:ty],…>`（同位置同鏡頭截圖；`APP_HTML` 指 main 打包＝改前）＋`compose.py <清單.json> <輸出>` → `/home/claude/out15/snowgap/`。
- `sgpcmp.js <輸出.json> [off,on]`（每關 [1.4.1-SIGNPOLE] 拉高的牌子 SGP.up；改前用 `APP_HTML`）＋`sgpcmp.js --cmp 改前.json 改後.json`。
- 測試 `suites/tsnowgap.js`（App 打包，`HQS=off,on`、`LV=`、`MAXG=`、`JSON=`）：每個開口 shape（往下打射線量到的雪高 ≥0.3 m ⇔ wallAt 是雪）、in90／in45（從路上開進去到離路中心 7.5 m 不碰雪牆）、ends（開口裡沿路前後撞兩端：碰得到、碰到的地方看得到雪、吃進 ≤0.8 m）、ghost（開口裡車開得到、離地 0.6～1.0 m 看得到的東西都有碰撞盒或是雪）、park（店家開口：停進去不扣分不衝出路面；場內調頭、倒車入格不判打轉；開出來先停＝沒違規、有提示；沒停＝lotstop）；每關一次 spin-road（店門口路上打轉照樣失敗）、practice-reset／demo-reset。
## 1.6 超商休息小任務、夏天無限自駕路店家入口、停車場／NPC 輪子合併（`[1.6-REST]`，`tools/rest16/`）

- 原始碼 `tools/rest16/rest16.js`，`python3 tools/rest16/inject.py` 放到 index.html 檔尾 [1.5-SNOWGAP] end 之後（已有就整段換掉）。測試掛勾 `window.__dojo.rest16`（`R16`：`run` 這一趟的任務狀態、`gaps` 夏天開口、`boxes` 補的 N5 盒子、`merge` 停車場合併、`wh.n` 合併輪子的車數；`T0r`／`T0e` 路線／無限路幾秒後提醒，測試設 0；`on=false` 全部關掉）。
- 休息小任務：熱門路線（`route3`，不含自由練習）與無限路，開 90／150 秒後找前方 150～900 m 可以停進去的便利商店／店家停車場（[1.5-SNOWGAP] 開口＋夏天開口；左側、便利商店優先；無限路最後 200 m 不選），亮一格黃框（2.5×5 m，自動找沒有雪、沒有盒子、沒有車的地面）；車中心在格內、方向 ±30°、時速 1 以下停 3 秒＝完成。講評加一句，第一次（`localStorage snowdojo.rest16`）加成就。開過頭不扣分，最多提醒 2 間。
- 夏天無限自駕路（`_sum23`）：VIS2 便利商店／加油站，郊外 W 型護欄（v19Rails 的 `lv.noRail`）、小鎮護欄管（f24Pipes 期間 `lv.land` 回 `gap16`）在入口斷開，開口邊緣＝護欄接縫；號誌路口、斑馬線、路堤／切土坡旁的不開。地形頂點放平鋪柏油、店面整組移到停車場高度、停車場裡的灌木（v21s 區塊三角形）與草叢實例收掉、補 N5 盒子（`R16G_PARTS`）。開口登記到 `SNG.gaps`（`sum16:true`、`tab:null`），沿用 [1.5-SNOWGAP] 的停車場規則（不算衝出路面、出場先停＋靠左、場內調頭不算打轉）。
- 效能：停車場關 29 個小方塊＋牌子正反面合併（每 120 m 見方；原物件換到圖層 31 留著給 N5／LOOKB 掃描，掃描時合併網格藏起來）；標準畫質 NPC 車四輪一個網格（shader 轉動、下緣變暗用各輪中心）。
  量測（`perf15/measure.js`，車外、每關 4 點，改前 `APP_HTML=work/base16/index.html`）：停車場 標準 119/120/115/113 → 103/104/99/97、高畫質 118/119/114/107 → 108/109/104/97（三角形相同）；輕井澤 96/90/99/131 → 93/90/95/127；市區 115/124/91/95 → 115/115/91/92；富士 103/95/126/93 → 100/92/120/90。
- 工具：`probe.js <關卡> <s> <hq>`（`SEED`、`SEASON`、`EXTRA`＝頁面裡要算的式子；每個 draw call 是誰）、`shots.js`（snowgap/shots.js 加 `SEASON`、`SEED`）、`restshots.js a|b`（休息任務遊戲畫面，有 HUD）、`compose.py` → `/home/claude/out16/rest/`、`errs.js`（載入失敗時印錯誤）；`batch.sh probe shots trest16 tsnowgap tghost tview t31 tperf15 selftest`（依序、各自拿鎖，輸出 `work/rest16/t/`）。
- 測試 `suites/trest16.js`（App 打包，`ONLY=summer,rest,perf`、`HQS=off,on`）：summer＝夏天開口（斷口＝碰撞斷口、停車場那側護欄往外推、地面平、開進去停好不違規、撞店面被擋、ghost：停車場裡 0.6～1.0 m 看得到的東西都有盒子、冬天沒有夏天開口）；rest＝夏天無限路＋冬天輕井澤（提醒＋英文、車格乾淨、停 3 秒完成＋成就、講評、倒車入格也算、開過頭不扣分、時間沒到不提醒）；perf＝停車場合併同一幀像素 0 差異、N5 盒子跟關掉合併一樣、標準畫質輪子合併（像素差 ≤1）、高畫質不動、教練示範車不合併。
- 非冬季熱門路線店家入口（`[1.6-REST]` ②b，使用者決定）：沖繩、九州、富士、京都、日光（下山）也開口、可停進去，做法同夏天無限路。來源：標準畫質 VIS2 店、[HQ] `hqSites`（沖繩、九州）、v21s 便利商店（`V21P.konbini`，富士）。另外避開高速路段、規則點、行人穿越道、路口、終點附近、路線事件斑馬線；地面跟路面差 >1 m 不開（日光上山的加油站）。路線的 W 型護欄在開口規劃前就畫好 → 建世界最後原網格裡收掉那幾節；富士的便利商店比 `f24Pipes` 晚建 → 護欄管三角形收掉。HQ／v21s 店：店面整組放到路面高度，停車場範圍裡看得到的三角形（離地 0.3～2 m、每 0.25 m 一格、建物填實）量成盒子放進 `SNG.bk`（跟著 v21s 畫質分級）；30 m 內小網格在 N5 掃描時藏起來；[1.3-STREET2] 葉片卡（`s2End` 之後）同樣收掉／挪高度／補盒子。開口數：標準 沖繩 3、九州 2、富士 1、京都 2、日光下山 1；HQ 沖繩 4、九州 2。測試 `trest16.js` 加 `route`（`RLV=` 關卡），rest 加九州。
- 店家入口外觀（`[1.6-REST]` ②c，使用者說「有點假」）：入口＋停車場鋪跟路面同材質的柏油（`R16G_ASPH`，每關每種路面材質一個網格，頂點色＝該段路面顏色、UV 同路面）；小鎮（`g.walk`）入口以外人行道、路緣照舊，入口切下げ（`R16_CUT` 低緣石＋兩端 1.2 m 擦り付け）；標準便利商店畫 4 格白線（`g.stalls`，休息任務優先用）；のぼり旗 2 支（高畫質 3 支）、高畫質加車止め、立て看板；小物件一個 V21S 頂點色網格（`lbNo`、N5 掃描時藏起來，桿子與看板另補 N5 盒子）。修正：路線關原本用 `V21S.mark` 佔入口，被 [1.4-LOOKB] 當 2.8 m 方塊算地面影子 → 入口一條條暗帶；改包 `V21S.ok`。`shots.js` 加 `EXTRA`（截圖前在頁面算的式子）。
- 路邊停車小重疊（`[1.6-REST]` ⑦，整合回報沖繩 s≈2489 教練卡住）：車流車前方路邊停車只壓到車道 ≤0.9 m 時往路中間閃（重疊＋0.25 m、1.2 m/s），對向 50 m＋3 秒內有車就照舊等；過了再回車道。測試 `suites/toki16.js`（沖繩教練開到底 `RUNS` 次、不同亂數種子；改前種子 16838 卡在 2489）。
- 路線直角右轉（`[1.6-FIX2]`，沖繩 s420）：教練轉彎前看縮短（3 m＋速度×0.3），不切進對向車道（原本 d≈−0.9，轉進去的路剛好有對向車流車就記「對向車緊急閃避」→ B，約 1/35 次）。`ts19.js` 每幀呼叫 `__dojo.trafficVisual`（照 toki16），不然車流車模型停在舊位置變成看不見的牆，偶爾卡住或被推到右側車道（岐阜「沒有靠左」→ B）。
- NPC 車距整理（`[1.6-REST]` ④，使用者回報「車子會互相穿過去」）：每幀在所有車流系統之後，同向前後車保持 0.8 m（3 m/s² 平順接近），對向壓線時自己車道的往路肩讓、讓不開就停；`R16.npcOn=false` 關掉。測試 `suites/tnpc16.js`（`LV=`、`SEC=`、`OFF=1` 量改前）：15 關 × 3 個起點，60% 自動駕駛、40% 停在路上，每幀任兩台 NPC 碰撞框重疊 >0.15 m 就失敗。改前：無限雪路對向車流互穿（深 1.52 m）、富士車流×公車；改後 15/15 過，runFrame 平均 0.115 → 0.108 ms（誤差內），整理本身 0.003～0.005 ms／幀。
- 路口（`[1.6-REST]` ⑤，主控決定）：路口橫向來車、右轉時的對向車、號誌路口橫向車、市區大雪路口來車、公車轉彎：每幀用畫出來的車身盒沿這一幀的移動方向往前看 1.5 m＋1.5 秒；壓到對方車身的讓、路徑交叉的晚到者讓；車道車平順煞停、劇本車撤回這一幀並暫停劇本；等超過 6 秒而對方也停著就換對方讓。tnpc16 有路口的關卡從每個路口前 70 m 開始（`rules`、`cross`、`city`、`citysnow`、無限路小鎮號誌、`park` 也在預設清單）。
- 緊急車輛（`[1.6-REST]` ⑥，配合 `[1.6-EMG]`）：救護車／消防車／警車在車距整理裡是優先障礙物（不被推）；同向的在後面排隊，它前方 70 m＋2 秒內橫向會碰到的車讓到車身間隔 0.12 m（最多到外緣 3.6 m）。g22 每幀把車拉回車道、EMG／v23 也推車：取讓得比較多的那個，不會抵銷讓行、也不跟 EMG 拉扯。tnpc16 無限路兩關各插一台從後方接近的救護車開 40 秒。

## 1.6.1 坡道起步、車內視角俯仰（`[1.6.1-PHY]`，`tools/phy161/`）
- 原始碼 `tools/phy161/phy161.js`（同一段已放在 index.html 檔尾 [1.6-REST] end 之後；physStep 原處只改驅動力那一行，改叫 `phy161Drive`）。
- 坡道：D 檔後滑／R 檔往前滑時油門照樣有力（原本 |u|>0.5 m/s 反向時驅動力＝0）；往檔位反方向滑、沒踩煞車時加自排變矩器反轉阻力（0.35＋0.6·滑速 m/s²，最多 1.6；倒滑 2～4 m/s 淡出到 0；不超過驅動輪剩下抓地的 0.8，不會因它判成空轉／亮 TRC；`PHY161.cr`＝這一步加了多少 N）；R 檔往前滑 >0.3 m/s 時 `revMoved` 清掉（↑＝倒車，不會換 D）。`PHY161.off=true` 回到原本行為。
- 車內視角：淨俯仰＝車身俯仰×0.4＋前方 10 m／14～30 m 路面高度修正×0.8，平滑 0.55 秒，額外俯仰往下最多 9°、往上最多 3.4°，往下看時眼睛抬高最多 15 cm；平地＝0；只在 run＋車內＋沒有 camHook／重播時作用（`PHY161.ck`）。 車內群組 `VCK.grp`（基本車內、F24、CK14、導航條、門鏡座）跟車身固定，不跟著額外俯仰、不跟著抬眼（最外層包 visCockpitUpdate：呼叫裡面前暫時拿掉 PHY 加的俯仰／抬眼，呼叫完加回；`ck.grpEye=true`＝車內群組跟著抬眼）。
- 測試 `suites/tcrash161.js`（App 打包，`PART=mat,dmg,same,drive,perf,en`、`HQS=off,on`、`JSON=`）：mat＝各材質觸發對的效果、粒子 3 秒內消失、鹿不飛＋嚴重事故提示；dmg＝分區累積、車殼變形、輪子、圖示、結果頁、重來／從失誤前重練／換關恢復；same＝`C161.off` 和開著同一段操作結果、事故原因、輕撞次數、位置、車流完全一樣；drive＝重損偏、最高速、開得動、示範不受影響；perf＝撞擊前後每幀 CPU、撞擊不編譯 shader；en＝英文沒有中文。
- 工具：`phy161/ckshot.js <tag> <關卡> <s:kmh:秒,…>`（車內截圖，`CK=0` 關掉俯仰修正＝改前；`CKS=0,1` 一次拍兩種）、`probe.js`／`grade.js`／`arcs.js`（坡度、髮夾彎位置）、`batch.sh thill161 ts19 t31 tghost trest16 tnpc16 selftest`（輸出 `work/phy161/t/`）。 `grpprobe.js <s:kmh:秒,…>`（車內群組跟車身的角度差、前方 20 m 路面／導航條在畫面的 y；`MODES=off,body,eye`）；`compose.py <改前tag> <改後tag> 副標×3`（→ `/home/claude/out161/phy/`）。

## 1.6.1 車內視角的後照鏡（`[1.6.1-MIR]`，`tools/mir161/`）

- 使用者回報流星「車內視角後照鏡好像沒接好」。修了：① 所有車：最早的共用車內網格（VCK，AlwaysDepth）自己有一面室內鏡，跟各車車內（F24／CK14／未來車）的鏡子疊成兩面 → 有別的車內時換成拿掉鏡子的幾何；② 流星／北辰高畫質車內的室內鏡（支架浮空、鏡子在玻璃外、鏡面全黑）換掉；③ 流星的攝影機後照鏡細臂從車內看浮在車門外 → 車內視角補一塊黑色鏡座（每幀照車外細臂換算，`m161Mount`）；④ 高畫質時換車後 F24 車內又被放回來畫在底下 → 每幀照 `hqCockpitSync` 補藏；⑤ rs15 車頂開：基本網格的灰色車頂內襯拿掉，改畫擋風玻璃上緣框（`m161Rail`），室內鏡接在框上；⑥ rs15 車頂開「兩根 A 柱」：基本網格的灰色 A 柱、車外 rs15o 的紅色 A 柱與繞在眼睛旁的方向盤圈，車內視角時都拿掉（基本網格換幾何；車身網格換成剪掉那幾塊的幾何、離開車內視角換回，`m161Wheel`），只留車內 A 柱；⑦ 一般車（buildCarGen 門鏡）標準畫質：黑色底座橫桿浮在 F24 車門飾板上方時，`m161Mount` 在橫桿下補一塊黑色底座貼到飾板（看得到才補：桿底比飾板高 1 cm 以上、在 A 柱腳後面；現在只有 rs15 符合，其他車的門鏡在 A 柱腳前、貼著車身，`M161.dbg` 記每側計算結果）。`batch_door.sh`（各車標準畫質門鏡近看）。測試掛勾 `window.__dojo.m161`。
- 工具：`shots.js <tag> <off|on|ultra> <車,…>`（改自 cabin14/shots.js；`VIEWS=wide,mir,dl,dr,main`：寬角、室內鏡近看、左右門鏡近看；`ROOF=1` 小跑車車頂開；`TOD=night`；`APP_HTML` 指改前打包）→ `work/mir161/`；`probe.js <hq>`（車外後照鏡根部在鏡頭座標的位置、目前的車內）、`probe2.js <hq> <車,…>`（室內鏡附近每個看得到的網格）、`probe3.js <hq> "u,v;…"`（車頂開 rs15、wide 鏡頭，畫面某點往外打射線看打到誰）；`batch_shots.sh`（改前／改後一次拍完，改前打包放 `work/mir161/base/`）＋`compose.py` → `/home/claude/out161/mir/`；`batch.sh trest16 tghost tview t31 selftest`（輸出 `work/mir161/t/`）。
- 交叉審查修正（12-22）：⑥ 小跑車車頂開不畫車外方向盤圈／A 柱，改成「同一個車身幾何設索引」（`m161Wheel`／`m161WheelIdx`），不再換幾何 → 跟 [VIS] V21D 凹痕、[1.3-HITCH] 備用複本、[1.6.1-CRASH] 分區變形（依幾何物件判斷要不要重套、依原始頂點編號位移）相容；`v21dParts`／`hitchPPartsInit`／`dmgPParts` 取原始幾何前先拿掉索引；每幀檢查車身幾何被換掉就重設。`m161Mount` 只有車種／畫質／車內種類／VCK.grp 相對車身姿態變了才重建（`M161.mBuild` 計數）；`m161Body` 快取車身網格（不每幀走整台車）；上緣框重建時舊材質 dispose。測試 `suites/tmir161.js`（App 打包，`HQS=off,on`）：A 車內撞到／B 先撞再進車內、車內再撞、車內視角時重來，每一步檢查有沒有剪掉、凹痕在不在、g0 不帶索引、進出車內幾何物件不換；流星鏡座靜止 30 幀最多重建 1 次。`mir161/slope.js <hq> <車,…>`（`ROOF=1`）：合併 [1.6.1-PHY] 後，VCK.grp 相對車身網格的姿態在箱根平地 s=1350 和 7% 坡 s=560 是否一樣（鏡座 dbg、上緣框 key 也比）。`mir161/crash.js <標籤> <hq>`：懷疑頁面當機時用——同一串步驟（車內外、撞擊、重來、換車、車頂）逐步記 JS 記憶體、geometries／textures／programs、各程序 RSS，直接用 CDP 拿原始錯誤；`LOOPS=n RENDER=1` 看有沒有洩漏，`APP_HTML` 比改前。注意：Playwright 的「Execution context was destroyed, most likely because of a navigation.」（句尾有句點）也可能只是 evaluate 傳回的物件太大，不是當機。

## 1.6.1 所有關卡的人更真實（`[1.6.1-PPL]`，`tools/ppl161/`）

- 原始碼 `ppl161/ppl161.js`，`python3 tools/ppl161/inject.py` 放到 index.html 檔尾（已有就整段換掉）。換掉 v23 人形系統用的模型（`pplGeo(型別, 季節 W/M/S, 精細度 0 遠／1 標準近／2 高畫質近)`），接法、碰撞、事件都不變；新型別 `office`／`student`／`worker`（`__v23vis.makePed('worker')` 或 `__v23ped` 的 type）。腳踏車騎士換 `pplRider`。測試掛勾 `window.__dojo.ppl`（`tris(型別,季節,q)`、`types()`、`off()`／`on()`）。
- `geo_node.js`：不開瀏覽器，在 node 建所有型別×季節×精細度的幾何（錯誤、三角形數、高度）。`lineup.js <tag> <hq>`（全部型別排一列）、`cmp.js <tag>`（對照三景 A 斑馬線／B 街道中景／C 店家＋工作人員；`APP_HTML`＝改前打包）、`perf.js <tag> <hq>`（同一畫面 24 人：繪圖 ms、v23Chars ms、人物三角形）、`compose.py` → `/home/claude/out161/ppl/`。`batch.sh lu perfb perfa cmpb cmpa`（整批拿一次鎖）。
- 交叉審查修正（2026-12-22）：① 閒置預建看「目前季節＋畫質」那組（`k@pp<畫質><季節>`），換季節／畫質後不會邊開邊建；② VIS3 行人（`p*`、教學關 ok1／gf1／gf2／ky1／ky2／fj3）人形扣掉原物件每幀的上抬（走路 0～5 cm、被撞倒 +20 cm）→ 腳貼路面；被撞倒坐在地上（見下），碰撞照舊 0.3 m；③ 新騎士建到一半出錯先清掉已加入的部分再走原本的。測試 `tfix.js test`（`PART=pre,gnd,many,bike,rider`、`LV=關卡:行人id,…`）；`tfix.js shot <tag>`（`PH=stand,down,hit,bike,bikedown`，`APP_HTML`＝改前）＋ `compose_gnd.py` → `/home/claude/out161/ppl/教學關行人_貼地與倒地_改前改後.png`。
- 被撞倒的姿勢（2026-12-22 主控退回後）：側坐在地上、一手撐地、膝蓋彎曲、頭看向車子（`PPL_SIT` 角度表 → `PPL_VS_SIT`，在頂點 shader 用現有關節擺；不加骨架、不加 draw call）。JS 只把進度寫進 `iA.w` 的小數（.25～.45）、看車子的角度寫進 `iA.z`，矩陣、顏色、造型碼都不動。隨身物品用 `aPP` 標記（2.xx 手提的包立在地上、3 拐杖、4 手機／指揮棒、5 貼身的包）；高齡者 `aPP`＝1.2（駝背補償）。被撞倒時往離開車子的方向挪到不碰到車（只有畫的位置，碰撞照舊）。
- 騎士（`mvRiderGeo` 換成 `pplRider`）零件編號 8 上半身、9／10 手臂、11 頸頭；撞到腳踏車成立事故時（`pendFail` 理由含「腳踏車／自行車」）記在 `PPL.fall`，`iBk2.y`＝倒下進度、`iBk2.zw`＝人坐的位置：車子側倒、人坐旁邊，重新開始就清掉。
- 倒地換人的原因：每個人的鞋色、包包、膚色是 shader 用「矩陣量回來的縮放值」算雜湊，雜湊對小數第 7 位都敏感，矩陣一重組（或人轉方向）就變成另一個人。現在縮放先對齊 1/2048 格（`pplSnapIM`），雜湊（`ppHh`、`p14h`）也用對齊後的值 → 怎麼轉都同一個人。副作用：每個人的長相跟之前的對照圖不同（重新分配一次）。

## 1.6.1 碰撞效果增強＋車損分區（`[1.6.1-CRASH]`，`tools/crash161/`、`suites/tcrash161.js`）
- 原始碼 `tools/crash161/crash161.js`，`python3 tools/crash161/inject.py` 放到 index.html 檔尾（已有就整段換掉）。測試掛勾 `window.__dojo.C161`（`z`＝前／後／左／右損壞 0–1、`lvl`、`log`、`cnt`、`off`＝整段關掉＝改前）。
- 盤點與做法寫在段落開頭註解：只包 impactFx 之後加效果（分材質聲音、粒子池 200 顆、鏡頭頓一下、人／動物倒下＋嚴重事故提示、車殼依區域位移、輪子外傾、重損冒煙與車內裂痕、HUD 圖示、結果頁卡片），判定與成績不動；重損時方向盤偏 0.012–0.03、嚴重最高時速 60（示範／教練／題庫不動）。
- `batch.sh build tfork tnav texit t31 t36 tghost tghost17 ts19 tview trest16 selftest`（依序、各自拿鎖，輸出 `work/p17c/t/`）；測試 `suites/tfork17.js`（牆＝畫面、支路裡不誤判、沒有殘留物）、`tnav17.js`、`texit17.js`（`ONLY=` 只跑一段）。
- `shots.js <before|after> [hq]`（撞車、護欄、雪牆、重損、撞到鹿、結果頁 → `work/crash161/raw/`）＋`compose.py` → `/home/claude/out161/crash/`；`probe.js`（開發用）。


## 1.7 岔路核心＋「跟著日文導航開」＋「錯過交流道」（`[1.7-FORK]`／`[1.7-NAV]`／`[1.7-EXIT]`，`tools/p17c/`）

- 原始碼 `p17c/fork17.js`（岔路核心，兩個玩法共用）、`nav17.js`（key `jnav17`，完整版）、`exit17.js`（key `icmiss17`，免費）；`python3 tools/p17c/inject.py` 依 FORK→NAV→EXIT 放到 index.html 檔尾（已有就整段換掉）。關卡用 `lv.fk17`＝分支規格（`'sd'` 匝道／車道分岔、`'ray'` 路口支路、`'box'` 路口方框），另有 `fk17Clr`（額外清樹）、`fk17CarveF`（灌木收乾淨）、`fk17NoLamp`（看板前不放路燈）、`fk17Flat`（壓平地形）、`fk17Go`（開始鈕的字）。
- `shots.js <key> <hq> <絕對路徑輸出夾> '<場景 JSON>'`（單張場景）、`final.js <輸出夾> [nav,exit]`（簡報／遊玩／講評完成圖）、`diag.js`（建關錯誤與分支上殘留的東西）、`probe.js`（匝道外側往下打射線）。`syntax.py`（建置時先檢查語法）、`l10n.js`（列出還沒有英文的中文字串）。測試可用 `APP17=<舊版 App 的 index.html>` 跑舊版，確認新測試抓得到舊問題。注意：不要在 `renderer.render` 之外直接叫 `visFrame()`——光的基準值會被乘過的值蓋掉，越拍越白（tfork17 的 light 項有對照）。

## 1.7 汽車渡輪（`[1.7-FERRY]`，`tools/ferry17/`）

- 關卡 key `ferry17`（兩條航線：`hok` 北海道線／`kyu` 九州線；公司名、船名是原創）。原始碼 `ferry17/p1_data.js`（資料、中英文字）、`p2_world.js`（建模小工具、停著的車、誘導員、船）、`p3_build.js`（甲板、跳板、兩邊港口）、`p4_run.js`（流程、碰撞、聲音、燈光、鏡頭、教練）、`p5_ui.js`（畫面、流程掛勾）、`p6_css.js`；`python3 tools/ferry17/inject.py` 合併放到 index.html 檔尾（已有就整段換掉），再 `python3 app/mkapp.py`。
- 世界不走一般關卡的產生器：借練習場的精簡流程建完後清掉（`fyWorld`），換成港口＋船。所以換關時要自己設回 `gameWall`（不然會有看不到的雪牆）和 `surfAt`（不然路外是雪地）。
- 停著的車：一個材質一個網格；上船時的前半排放在緩衝後段，下船時用 `drawRange` 不畫（那些車已經開走）。量測碰撞／可見性時要看 `drawRange`。
- 測試：`suites/tferry17.js`（`ONLY=flow,demo,crew,bump,stuck,back,replay,pause,solid,step,leave,lock,en`、`HQS=off,on`）。`ferry17/repl.js`：開一個瀏覽器依序執行 `/tmp/fy/cmd_<n>.js`（截圖、量測用；先寫好再 `mv` 進去）。

## 1.7 整合（`tools/m17/`、`tools/long.sh`）

- `merge17.py <crash|a|b|c|e|d>`：合併一支分支——index.html 取 ours、把分支的區塊整塊換掉，再套 `patches.py`（同名全域、英文鍵、存檔鍵、對照表…）；分支有新頭再跑一次就是更新。套不到的修正會停下來。`block`＝把 `keys17.js`（[1.7-KEYS]）、`merge17_block.js`（[1.7-MERGE]）放進 index.html；`check`＝語法＋最外層同名宣告（`dup.js`，不開瀏覽器）。
  - 用各段落自己的 `inject.py` 重放時，原始檔已經套過修正；[1.7-MERGE] 一定要在最後一段。
- `quick.sh <tag> <tghost 的 LV> [KEYS]`：`boot.js`（中英開得起來、新關卡各跑 3 秒）＋tghost 部分關卡，用快照打包。`one.sh <tag> <套件>`：用快照跑一支。
- `suites/tmerge17.js`（`ONLY=keys,next,desk,group,hit`）：存檔鍵搬移與備份還原、下一關不推鎖住的、租車櫃台題 11 個所在地中英、分組與對照表、撞到人與腳踏車。
- `long.sh`：整套長測，每項單獨拿鎖、可中斷續跑（`LIST=1` 看還剩哪些、`RETRY=1`、`SAME=<md5>`）。

## 1.8 後車追撞（`[1.8-TAIL]`，`tools/tail18/`、`suites/ttail18.js`）

- 原始碼 `tail18/tail18.js`，`python3 tools/tail18/inject.py` 放到 index.html 檔尾（已有就整段換掉）。原因、做法寫在段落開頭；掛勾 `window.__dojo.t18`（`on=false`＝關掉跟車限速那部分）。
- `suites/ttail18.js`（`ONLY=seed,flow,fault,en`，約 1 分半，已在 `long.sh`）：26 顆會撞的種子、沒有矯枉過正、是誰的錯與講評、英文。
- `tail18/survey.js`：發生率統計（`SCEN=T,P,R,C,O`、`SEEDS=1-999`、`APP_HTML` 指改前打包＝改前）；`tail18/trace.js`：重播一顆種子、逐格印後車與玩家的距離和速度；頁內程式共用 `tail18/inpage.js`。
- 測試裡用 `placeSim` 把玩家放到路上、要當成「玩家自己停在那裡」時，每幀設 `__dojo.t18.gr=0`（剛被遊戲放到路上的 8 秒內被撞，算後車的錯）。

## 1.8 整合（`tools/m18/`、`suites/tmerge18.js`，[1.8-MERGE]）

- `merge18.py <first|right|niseko|hakkoda> [commit]`：合一支分支（index.html 只換那支的區塊、套 `patches18.py` 的修正、long.sh 只加新項目、README 兩邊都留），檢查過就 commit。`merge18.py block`＝把 `merge18_block.js` 放進 index.html；`merge18.py check`＝語法、撞名、段落順序、區塊＝原始檔。
- `nums.js`：關卡、路線、免費／完整版、章數…從程式算，跟商店說明、審查備註比對；`nums.js write` 把文字裡的數字改成算出來的。 也檢查商店每一欄的長度上限（審查備註是 4000 **位元組**，其他欄是字數）。改到 1.8 段落以外的程式，要 `node tools/m18/nums.js base "原因" < index.html` 重存指紋。
- `tmerge18 ONLY=touch`：手指還在踏板或方向盤上時跳出卡片，不能誤按（新的卡片要加進 `merge18_block.js` 的 `M18_CARD`）；`ONLY=tire`：每一關照路面判斷，有積雪或結冰就要預設雪胎、有警告、夏季胎最高 B（自由練習、打滑練習場只警告），新關漏掉會紅；`ttail18 ONLY=early`：照規矩停但早停 0～10 m，被後車撞不怪玩家。
- `tmerge18 ONLY=wall`（`HQS=off,on`、`KEYS=`）：街景的圍牆、樹籬、門柱、房子外牆「看得到＝撞得到」。程式在 `merge18_block.js` ⑩（大塊街景在離路面 0.6 m 切一刀，照切出來的線登記），檢查在 `m18/wallscan.js`（自己量三角形，不看登記的資料；單獨跑會印每一關漏了什麼）。護欄、匝道護欄、雪之迴廊的雪牆、防雪棚自己有碰撞，不重複登記。`HQX=on`：讓 tright18、tnav17 這類用 `p17c/tlib.js` 的測試改在高畫質跑。
- `tmerge18 ONLY=place`（`HQS=off,on`、`PL=0of2,1of2`、`KEYS=`）：街景有沒有蓋在加油站前院、停車場、支路、人行道、水溝或車道上（`m18/placescan.js` 量真的三角形）。看過圖確定正常的列在 `m18/placescan_ok.json`；改了街景先看圖，沒問題再 `SAVE=1 KEYS=那幾關 HQS=on,off node tools/m18/placescan.js` 重存。程式在 `merge18_block.js` ⑫：前院範圍 `M18_YARD`、要避開人行道的關 `M18_WALK`、不放路燈的地方 `M18_LAMP`。
- `tmerge18 ONLY=climb`：教練示範在陡坡用露營車、輕自動車開得完（`merge18_block.js` ⑬）；規則關該停的照樣停。
- `suites/t181.js`（1.8.1，`ONLY=sky,flick,hud,shadow`）：上一關的天氣不能留到下一關、高畫質、極高停在原地時整張畫面的亮度和顏色每格差 <0.5 階、開車畫面的小卡不能互相蓋住、動物影子不能太大。
- `m18/skyleak.js`：任兩關互換的天空、光線、霧、雨雪比對（`A=先開 B=再開 HQ=on|off NEXT=1`；整批很久，用 `REF=基準檔 PART=0of4`）。**加新的天氣、天空效果就要跑。**
- `m18/hudsafe.js`：每關開一趟，換過 11 種螢幕（瀏海、動態島用真的 `env(safe-area-inset-*)`，直拿、橫拿、iPad）量有沒有重疊、出界（`KEYS= LANGS=zh,en SIZES= MAXC= SHOT=1`）。**以後的版面測試都用這支，不要只改 `--sat`。** 開車畫面加新的小卡、按鈕：交給 `hudPlace()` 排位（index.html），不要自己寫死位置。
- `m18/cmtcode.js`：找「程式不小心接在註解後面」（少一個換行，那段就永遠不會跑）；`tmerge18 ONLY=files` 會跑。英文說明碰巧像程式的列在檔案裡的 `KNOWN`。
- `suites/tmerge18.js`（`ONLY=files,en,nums,next,season,flow,save,tail,demo,mem,tri`）：跨關卡的檢查，新關卡照打包裡有哪幾段自動加減。說明在檔案開頭。
- 更新說明有兩份：`appstore/metadata/*/release_notes.txt`＝含 1.6、1.7、1.8 全部（線上是 1.5.0，上架用這份）；`appstore/release_notes_from1.7/`＝只寫 1.8（1.7 先上架的話改用這份）。
- `leak.js <關卡> <off|on> [次數]`：進出很多次，列出離開後還留著的幾何是誰的。

## 紅綠燈右轉（`tools/right18/`，[1.8-RT]）

- `設計.md`＝關卡、判定、規則出處。`p1_data.js`（路線、路口位置的數字）、`p2_build.js`（標線、號誌、街廓、車走的線）、`p3_run.js`（號誌順序、車流、判定、教練）、`p35_img.js`（題庫圖，`quizimg.js` 產生）、`p4_ui.js`（按鈕、小卡、重播片段、講評、開始頁、大補帖、題庫）→ `inject.py` 塞進 index.html。
- `run.sh <腳本.js> [參數]`＝重建＋拿鎖跑一支（`NOBUILD=1` 不重建、`TMO=` 秒數）。`dev.js <off|on|ultra> run:{} shot:<場景> tri:<場景> brief book result quiza levels`：自動駕駛一趟、截圖、三角形分項；`auto.js`＝頁內自動駕駛和各種錯法；`final.py`＝給使用者看的圖。
- 測試 `suites/tfix18.js`（`ONLY=cars,levels,text`、`HQS=on,ultra`、`LV=`、`APP17=<舊的 app/www/index.html>`＝重現）。

## 1.7 舊問題修正（`tools/fix18/`，[1.8-FIX]）

- `p1_fix.js`＝遠處車子的輪子補 `wz`、`ui23Mistakes()` 拿掉重複的「違規：」；`inject.py` 塞進 index.html（`REMOVE=1` 拿掉，看修之前）。`shots.js <before|after>` 拍圖、`compose.py` 做對照圖。

## 樹有大有小、積雪（`tools/tree18/`，[1.8-TREE]）

- `p1_trees.js`（大小、不擋視線、不插進房子、影子）、`p2_snow.js`（雪地關的積雪著色器）、`p3_hit.js`（樹的碰撞盒，所有樹種），`inject.py` 放進 index.html（[1.8-MERGE] 前面）；`合併注意.md`。
- `suites/ttree18.js`：`ONLY=size,clear,hit,look,gone,tri,snow,time`、`HQS=off,on`、`KEYS=關卡`；已放進 `long.sh` 和雲端（分 11 項）。本機分段接著跑：`tools/tree18/suite.sh`。
- 工具：`census.js` 盤點高度、`near.js` 某處前方每棵樹、`clearrun.js` 逐關看擋到什麼（記檔、可接續）、`tridiff.js` 改前改後差在哪個物件、`hitrun.js` 每關「看得到＝撞得到」核對（`OLD=1` 改前的登記、`PER=3` 牆拿掉每種樹挑 3 棵）、`hitdump.js`＋`hitdiff.py` 兩個版本的碰撞盒差在哪、`shots.js`＋`compose.py` 對照圖。

## 雲端長測（`tools/ci.sh`、`tools/ci/`、`.github/workflows/tests.yml`，[1.8-CI]）

- 先 commit，再 `bash tools/ci.sh`：把這個 commit 推到 `ci/<分支>`，GitHub 的 Linux 機器分組同時跑 `long.sh` 的全部項目，跑完印一張表；還沒跑完會先結束（代碼 3），再下一次同一個指令就接著等，不會重跑。有新 commit 再下就取消舊的那輪；同一個 commit 要重跑就換名稱：`bash tools/ci.sh <名稱>`。
- 看某一項的完整輸出：`LOG=<項目> bash tools/ci.sh <名稱>`；更新分組用的秒數：`bash tools/ci.sh <名稱> | LEARN=1 node tools/ci/plan.js`。項目加在 `long.sh` 的 `ALL` 就會自動進雲端；拆段的、已知不穩定的寫在 `tools/ci/config.js`；直接量毫秒的 3 項留在本機：`bash tools/long.sh $(LOCAL=1 node tools/ci/plan.js)`。
- 只有推到 `ci/**` 才會跑，不用密碼、不碰 `ios*.yml`；只用標準 Linux 機器（公開 repo 免費），不要改成 macOS、xcode 或大型機器。本機的字型或瀏覽器換了要重量基準：`SAVE=1 node tools/ci/fontcheck.js`。
- `batch.sh build tfork tnav texit t31 t36 tghost tghost17 ts19 tview trest16 selftest`（依序、各自拿鎖，輸出 `work/p17c/t/`）；測試 `suites/tfork17.js`（牆＝畫面、支路裡不誤判、沒有殘留物）、`tnav17.js`、`texit17.js`（`ONLY=` 只跑一段）。
- `offline.js`（不開瀏覽器、不用拿鎖）：`node --expose-gc tools/crash161/offline.js [車,…]`，在 Node 裡建出 22 台車跑真的撞擊流程，看四個角的翻面面積、左右、兩側各自保留、換畫質重套、拖回再撞、記憶體；`REF=<舊 crash161.js>` 逐頂點比前方有沒有變；車款來源預設 `ROOT=/home/claude/wk/M161`。
- 損壞值：`C161.z`＝整區（圖示、等級），`C161.hs[前0／後1][左0／右1]`＝車殼、擦傷、破燈實際照這個套；`fs`／`bs`＝前／後最近一次撞在左(+1)或右(-1)。
- 重播：`c161Now()`＝畫面上現在的時間（重播時＝`GR.t`），`c161After(撞擊時的 stats.t)`＝到那一刻了沒。別段讓人倒下時用 Map 記時間、每幀問 c161After。`python3 tools/crash161/m17_replay.py <整合版資料夾>`＝把整合版 `tools/m17/merge17_block.js` 的 `M17.dn` 改成這樣（再跑 `merge17.py block`）。
- 測試 `suites/tcrash161.js`（App 打包，`PART=mat,dmg,same,drive,review,rv17,perf,en`、`HQS=off,on`、`JSON=`）：mat＝各材質觸發對的效果、粒子 3 秒內消失、鹿不飛＋嚴重事故提示；dmg＝分區累積、車殼變形、輪子、圖示、結果頁、重來／從失誤前重練／換關恢復；same＝`C161.off` 和開著同一段操作結果、事故原因、輕撞次數、位置、車流完全一樣；drive＝重損偏、最高速、開得動、示範不受影響；perf＝撞擊前後每幀 CPU、撞擊不編譯 shader；en＝英文沒有中文。

## 車身、濕路反光（`tools/ref19/`、[1.9-REF]）

- 原始檔 `ref.js`，改完 `python3 tools/ref19/inject.py` 放進 index.html（固定在 [1.8.1-FLICK] 前面），再 `python3 app/mkapp.py`。測試 `tools/suites/tref19.js`（17 項，雲端清單裡有）。
- 開關：頁面裡 `__dojo.ref19.set({car:0})`、`set({road:0})` 分開拿掉；`ref19.npc=0`＝其他車照 1.8.1；`ref19.on()` 看現在哪些有開。
- `shot.js`＋`shots.js`：自己擺鏡頭，同一格開、關各拍一張（`CARS=` 一次換很多台車）；`table.py` 排總表、`compose.py` 排改前改後。
- `cost.js`：著色時間、繪製次數，每個開關分開列，`VAR=` 可以自己寫要比的東西。本機是軟體繪圖，只看比例。
- `flick19.py`：閃爍（算法跟 `tools/flick/flick.py` 一樣，分整張、車身、路面）；先 `REF19=1 node tools/flick/cap.js …`（雨絲會藏起來）。
- `contrast.js`：白線、斑馬線、行人跟路面差多少亮度；`pick.js`：選車預覽有沒有被影響；`probe.js`：在頁面裡跑一段 JS。

## 夏天、秋天不結冰（`tools/surf19/`、[1.9-SURF]）

- 原始檔 `surf.js`（只包一層 `surfAdjust`），`python3 tools/surf19/inject.py` 放進 index.html。
- `scan.js`：每關 × 四個時段每 2 公尺的路面種類；`base181.json`＝1.8.1 掃出來的；`table.py`＝改前改後對照表（含抓地係數）。
- 測試 `tools/suites/tsurf19.js`：夏、秋的濕路不能是冰、霜照舊、冬天的關跟 1.8.1 一模一樣；教練開完整關要 A（`RT=關:時段,…`）、教練示範（`DM=`）。改了任何一關的路面，要用 1.8.1 以外的新基準時重掃存回。

## 教練示範不撞對向車（`tools/demo19/`、[1.9-DEMO]）

- 原因：路線關示範時，路口規則每一格跑兩次，對向直行車變兩倍速、先走光，教練沒等就右轉。修正＝只跑一次，位置跟玩家自己開的一樣。原始檔 `demo.js`，`python3 tools/demo19/inject.py` 放進 index.html。
- `run.js 關:時段:亂數[:選項]`：跑一趟示範；`t` 印右轉路口前後兩台車的位置、`r` 照手機上的跑法（最外層教練、0.6 倍速）、`p` 教練當玩家開、`x` 把修正關掉、`e470` 開到 470 m 就停。`run.js ticks`：每一關規則每一格跑幾次。
- `sweep.js 關:時段:選項 組數`：掃很多組亂數，列出撞車、卡住、違規、不是 A 的。亂數要跟 1.8.1 對得上就給 `IDX181`（1.8.1 的 `run.js idx`）。
- 測試 `tools/suites/tdemo19.js`；`X=1` 把修正關掉，要看到 FAIL。

## 蓋場景變快（`tools/speed20/`、[2.0-SPEED]）

- 原始檔 `speed.js`，`python3 tools/speed20/inject.py` 放進 index.html（固定在 [1.8.1-FLICK] 前面）。網址加 `?sp20=0`＝全部走原本的函式（比對用）。動到的舊行由 `edit_old.py` 改（重跑不會重複改）。
- 改了被它換掉的舊函式（清單在 speed.js 裡 `SP20.old.*`、`sp20…`）要兩邊一起改，不然改了沒作用；`tspeed20.js` 會比出來。
- `same.js`：新舊兩份打包蓋出來的世界逐物件比（時鐘、亂數凍住）；`IDLE=1` 先做完空檔工作再比、`WINTER=1` 冬天、`PART=0of10` 分批。`fn.js`：新舊函式同一份輸入比（`WHAT=car|crash|lv`）。
- `table.js`：每關花多少（`TREE=20` 呼叫樹、`CPU=1` 只量主執行緒 CPU、`PRE=1` 空檔工作先做完）；`ab.js` 新舊交錯；`p.js` 分析一小段；`idle.js` 空檔工作每一步多久；`mem.js` 連開很多關的記憶體、著色器支數；`boot.js` 冷啟動；`keys.js` 每關要哪些著色器。
- 測試 `tools/suites/tspeed20.js`（`ONLY=same,idle,fn,time`；時間只印不判失敗）。
