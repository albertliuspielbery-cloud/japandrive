# 日本自駕道場 1.1.0 上架資料正確性檢查

整理日期：2026-11-05　星光工作室 Starlight Studio
分支 proto-meta（基底 proto-R2fin，GAME_VERSION 25.0，MARKETING_VERSION 1.1.0）。行號是本分支 `index.html`。

## 1. 字數限制（Python `len()`，去掉結尾換行）

| 欄位 | 上限 | zh-Hant | en-US |
|---|---|---|---|
| name | 30 | 6 | 16 |
| subtitle | 30 | 17 | 28 |
| keywords（逗號分隔、無空格） | 100 | 67 | 99 |
| promotional_text | 170 | 70 | 165 |
| description | 4000 | 1625 | 3988 |
| release_notes | 4000 | 518 | 1608 |

## 2. release notes 每一句對應的程式

| 說明 | 程式／測試 |
|---|---|
| 畫質：自動／標準／高畫質／極高，位置「設定 → 畫面 → 畫質」 | `HQ_OPTS`、`hqUiRow()`（約 18730），插在 `gmSec_view`（「畫面」／Display）；英文 Graphics／Auto／Standard／High／Ultra（18740）；測試 `tools/hq2/func.js` |
| 自動依手機效能選、太卡或系統降速（例如過熱）降一級（只有「自動」會降；App 內說明寫「開車時太慢或手機變燙會自動降一級」，意思相同） | `hqCeil()` 機型上限、`hqBenchMaybe()` 第一次效能測試、`HQL.drop` 執行中降級（18579–18621，註解「手動選標準／高畫質／極高時不會自動改」）；`tools/rev/bench.js` |
| 天空雲層、遠景分層（高畫質以上；release notes／description 都標明「需高畫質以上」） | `[HQ]` 段（18401）；commit 72f8cc7 |
| 房子造型、輕井澤別墅、札幌雪國住宅、沖繩水泥平頂屋、圍牆 | 12091 地區風格註解、`[R2]` 段（12512）；commit f1f7f85、68d9d4f |
| 便利商店、加油站（虛構招牌） | 3585「虛構『コンビニ』配色」、8133「超商（無品牌：白牆＋色帶＋空白招牌）」 |
| 材質凹凸 | `[R2]` bump（12512） |
| 後照鏡、車燈、輪框 | `[HQ2]` 段（17977 起、17538 輪框依車型） |
| 車頂積雪、雪泥、雨天水珠、雨刷 | 17540；commit 8c868dc、e112bf2、6b1af27（積雪網格） |
| 車內儀表板、方向盤重做 | commit 8c868dc（方向盤皮革握圈、曲面儀表板） |
| 極高：即時反射、抗鋸齒 | 18181 CubeCamera（hqLevel()>=2）；18596 4x MSAA／FXAA；`tools/rev/postfb.js` |
| 頭燈照路、路燈光圈、雪地胎痕、雨夜水窪倒影 | `[R4]` 段（18759）；commit b350313；`tools/hq2/check_r4lvl.js` |
| 12 款車引擎聲各不相同（三缸、油電低速電動、柴油渦輪） | 10541、10825；commit 23f163b；`tools/snd/render.js`＋`analyze.py`，t36 spec-phoneBand |
| 兌換優惠代碼（Apple Offer Code，iOS 16.3 以上） | `iapRedeem()`（12936–12960）；commit 987e55f；`tools/harness/p25a/tredeem.js`（30/30） |
| 購買頁先看對照表 | 另一個分支（/home/claude/wk/FIN）正在改版面，合併前要確認已進 1.1；對照表本身 `iapRows()`（12884） |
| 修正：隧道牆太亮、電線桿夜裡發白、車內雨絲穿到車頂 | commit 6b1af27；`tools/fin/shots.js`（tun／tunck、rainnck）、`tools/work/fin/` 對照圖 |

## 3. description／promotional_text 對照購買頁比較表

用 headless 讀 `iapRows()`（`tools/work/asc11_probe.js`）：

| 對照表列 | 免費 | 全部 | 說明裡的寫法 |
|---|---|---|---|
| 暖身與基礎必練 | 5 | 5 | 免費：暖身、5 個基礎必練 ✓ |
| 雪地關卡 | 1（雪坡起步） | 10 | 8 技術關＋2 大雪進階；免費只有雪坡起步 ✓ |
| 熱門路線 | 1（沖繩） | 6 | 6 條，免費沖繩 ✓ |
| 無限雪路、打滑練習場、自由練習 | 0 | 3 | 完整版 ✓ |
| 題庫 | 1（一般駕駛） | 3 | 3 套，免費一般駕駛 ✓ |
| 號誌圖鑑、行前清單 | ✓ | ✓ | 免費 ✓ |
| 大補帖 | 7 | 13 | 13 章中的 7 章 ✓ |
| 行前練習完成證明 | 0 | 2 | 兩種證明，完整版 ✓ |

- 沒寫價格（價格只由 App Store 顯示）✓
- 新增：畫面與聲音一段、優惠代碼一句、隱私段「兌換優惠代碼需要連網」、操作段補「流暢度」（1.1 原本的「畫質」改名流暢度）。
- 中文補上「遊戲手把」（`pollPad()` 2331，英文原本就有）。
- 英文精簡以符合 4000 字；「Age rating」一句刪掉（App Store 本來就顯示）。
- 審查後：畫面段標明需「高畫質」以上（英文段名 GRAPHICS AND SOUND (most visuals need High or Ultra)）；「濕路倒影」改成「雨夜路面映出燈光」；英文隱私句改回 we never see your payment details。
- review/notes.txt 的「還沒解鎖」提示先寫成方案 B 的字串，購買頁方案 B 合併時要再核對。

## 4. 截圖

- 中英各 8 張，1320×2868（440×956 @3x），檔名 1_city … 8_result。
- 原始畫面：`tools/shots/cap11.js`（App 打包 app/www/index.html，存檔 hq:'ultra'，每張拍前確認 hqLevel()===2，16 張都是 2）；合成：`tools/shots/compose11.py`（沿用 compose24 版型，標題文案框相同）。
- 總覽：`tools/work/asc11_overview_zh.png`、`tools/work/asc11_overview_en.png`。

| 檔名 | 畫面（關卡／時段／天氣） | 中文標題 | 英文標題 | 完整版標籤 |
|---|---|---|---|---|
| 1_city | 市區路口與行人，白天 | 第一次在日本自駕？ | First time driving in Japan? | 無（免費） |
| 2_snow | 成田→輕井澤，白天小雪，車頂積雪 | 雪地、結冰路面 | Snow & ice | 有 |
| 3_okinawa | 那霸機場→本部，白天（關卡內有那霸 IC ETC 柵欄） | 沖繩海邊公路 | Okinawa coast roads | 無 |
| 4_night | 市區路口，夜晚，頭燈＋路燈 | 夜間開車 | Driving at night | 無（時段可在設定選） |
| 5_rain | 雨天與夜間，濕路倒影 | 雨夜也能練 | Rainy nights | 無 |
| 6_cockpit | 新千歲→札幌，車內視角，儀表板 | 車內視角 | Cockpit view | 有 |
| 7_car | 選車視窗（遊戲內通用車名） | 選你要租的車 | Pick the car you will rent | 無 |
| 8_result | 路口鏡面冰結算（A、三星、教練講評） | 教練講評＋三星 | Coach feedback + 3 stars | 有 |

- 審查後修正：截圖前呼叫 `ui23Wake()`，HUD 次要元件不再是 4.5 秒後淡成 18% 的樣子；5_rain 隱藏頭燈按鈕「燈：近光」；8_result 收起「路線回顧」並捲到頂，標題、教練講評、底部按鈕都完整；2_snow 改拍 s=1700（碓氷軽井沢 IC 前的雪路），英文 HUD 不再只露出「碓氷」。
- 舊版 7_signs、8_cert 拿掉（說明文字仍有號誌圖鑑、證明，功能還在）。舊 4_car 副標「到七人座」改成「到 10 人座」（遊戲有 10 人座廂型車）。

## 5. 沒有真實品牌

- metadata、review notes、compose11.py 掃過 Toyota／Honda／Nissan／Subaru／Mazda／Suzuki／Daihatsu／Lexus／Mitsubishi／內部車鍵名（prius、aqua、yaris、alphard、hiace、serena、noah、sienta、freed、forester）／便利商店與加油站品牌：0 筆。
- 截圖用遊戲內通用車名（輕自動車（黃牌）、小型保母車…），選車畫面就是遊戲顯示的名稱。
- 對外只寫「星光工作室 Starlight Studio」。

## 6. 隱私與 IAP 說法和 review/notes.txt 一致

- 無帳號、無廣告、不收集資料、Apple 處理付款：description（中英）＝notes「Account / payment / data」。
- 連網：description「購買、恢復購買和兌換優惠代碼需要連網」＝notes 第 3 行（已補 redeeming an offer code）。
- 免費內容清單：description＝notes「Free without purchase」。
- notes 新增「Offer codes (new in 1.1)」：只開 Apple 的兌換畫面、不用自己的序號（3.1.1）、iOS 16.3+、沙盒代碼測試步驟、兌換後的訊息用 App 實際的英文字串（Code redeemed. Full Version unlocked／Not unlocked yet? …）。
- notes 新增「Graphics (new in 1.1)」：只是畫面設定，不影響解鎖。
- notes 第 6 步分頁名稱改成現在的 Learn／Settings（舊寫法 Guides & quiz／Checklist 已不存在）。

## 7. 截圖與自動檢查結果

```
zh-Hant name: 6/30 OK
zh-Hant subtitle: 17/30 OK
zh-Hant keywords: 67/100 OK
zh-Hant promotional_text: 70/170 OK
zh-Hant description: 1625/4000 OK
zh-Hant release_notes: 518/4000 OK
en-US name: 16/30 OK
en-US subtitle: 28/30 OK
en-US keywords: 99/100 OK
en-US promotional_text: 165/170 OK
en-US description: 3988/4000 OK
en-US release_notes: 1608/4000 OK
zh-Hant screenshots: 8 張 {(1320, 2868)} OK
en-US screenshots: 8 張 {(1320, 2868)} OK
品牌掃描： 0 筆 OK
app_version： OK
全部 OK
```

待確認：購買頁「表格優先」版面在 FIN 分支，合併到 1.1 前要確認已進主線，否則 release notes 那一句要拿掉。
