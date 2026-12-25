# [1.8.1-FLICK] 畫面閃爍的量法

| 檔案 | 用途 |
|---|---|
| `scenes.js` | 地點清單（市區、高速、輕井澤、二世谷、八甲田、箱根、富士、右轉關、雪市區夜晚；名稱加 `_in`＝車內） |
| `vclock.js`＋`page.js` | 虛擬時鐘、固定亂數、每格往前 1/60 秒（不進正式版） |
| `cap.js` | 本機 Chromium 逐格拍（393×852、3 倍螢幕、觸控＝跟 iPhone 一樣的判斷）：`flock … node tools/flick/cap.js <資料夾> hi,hi+ref all`；`+ref`＝同一格用 3 倍解析度＋4x MSAA 畫的參考圖 |
| `flick.py` | 算閃爍：測試圖減參考圖，再看這個誤差在相鄰兩格之間變多少（車在前進造成的正常變化會抵消）；輸出分數和熱圖 |
| `census.js` | 每關前後對照：沿路最多的三角形、繪製次數、最重那一點的著色時間（本機軟體繪圖，只能比比例） |
| `tri.js`／`od.js`／`cost.js` | 最重的點是誰畫的／每個像素畫幾層／每種材質花多少時間 |
| `govsim.js` | 調節器模擬：四種手機開 5 分鐘，數解析度、霧、樹、30/60 跳幾次 |
| `parity.py`、`zf.py` | 整片一格一格交替的幅度、深度打架的像素 |
| `simjobs.js`＋`simrun.js`＋`simbuild.js`＋`simsrv.py` | 雲端 iPhone 模擬器版：同一批地點、截真的螢幕（1320×2868）、錄影、記毫秒和 QL 跳級 |
| `simlocal.js` | 用本機 Chromium 先試跑模擬器流程 |

## 模擬器（GitHub Actions）

`gh workflow run ios-selftest.yml --ref <分支> -f mode=flick`（`-f base=<commit>` 換比較的舊版，預設 1.8.0＝46c11f1）。mode 不給＝原本的自我測試。
同一台模擬器裝兩個 App（base、new），各最多 16 分鐘，整趟不到 60 分鐘。截圖、數據、錄影在 `flick-results` 分支（每次蓋掉；不動 selftest-results）。
模擬器用 Mac 的顯示晶片：毫秒數只能比兩版的相對快慢，不是 iPhone 的效能；發燙、省電測不到。

算分數：`git fetch origin flick-results` 後用 `git archive origin/flick-results base/frames new/frames | tar x -C <資料夾>`，再 `python3 tools/flick/simscore.py <資料夾>`（舊版、新版都跟新版的參考圖比）。

## 修正在做什麼（index.html 檔尾 [1.8.1-FLICK]，原始檔 flick.js，`python3 tools/flick/inject.py` 放進去）

不閃：標準、高畫質 4x 反鋸齒；解析度一趟只降不升（高畫質從 1.5 倍開始，前一關量到有餘裕下一關才升）；電線固定最細 1.2 像素；白線永遠在路面補丁上面；路面細粒依像素大小淡掉。
省：鏡頭外的三角形和樹不送、遠處路面粗格子、影子用簡化車身、亮度 0 的頭燈和看不到的凹凸不算、陰影先取 5 點。
看狀態：`window.__flick.stat()`。關掉比對：載入前 `window.__FLICK_OFF=1`。測試：`tools/suites/tflick.js`。
