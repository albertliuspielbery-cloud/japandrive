# [1.9-ANI] 更真實的動物

- 做模型（離線，不進 App）：`gen/`。先編譯 `gcc -O3 -march=native -ffast-math -shared -fPIC -fopenmp gen/core.c -o $ANITMP/core.so -lm`，再 `python gen/pack.py [名字,…]` → `p0_data.js`。
  - 需要 numpy、scipy、scikit-image、Pillow。`python gen/cow.py 0 .012` 會畫一張預覽（不用瀏覽器）。
- 放進遊戲：`python3 tools/ani19/inject.py`（[1.9-ANI] 放在 [1.8.1-FLICK] 前面）→ `node tools/m17/dup.js index.html` → `python3 app/mkapp.py`。
- 拍圖：`shots.js 名稱 on|off|ultra 場景.json 輸出資料夾`。
- 關掉比對：載入前 `window.__ANI_OFF=1`。

## 放牛群（給 [1.9-ASO]）
```js
// 在 world 建好之後呼叫（nkBuild 裡、asCows 的位置就可以）；換關自動收掉
const L=[];L.push({x,y,z,h,pose:'graze',breed:'akaushi',seed:123,sc:1});
aniHerd(L,{far:240});
```
- `y`＝地面高度（牛蹄底就在這個高度，不用再減 2 公分）；`h` 朝向，跟 `posAt().h` 一樣的弧度。
- `pose`：`graze` 吃草、`stand` 站著看、`lie` 趴著反芻、`walk` 慢慢走（沿 `h` 來回 `len` 公尺，要貼地就給 `opt.gy=(x,z)=>高度`）。
- `breed`：`akaushi` 赤牛、`holstein` 乳牛（每頭花紋不同，看 `seed`）。`sc:.6`＝小牛（頭會自動大一點）。
- 牛自己會吃草、甩尾、動耳朵、反芻、看玩家的車，不用每幀呼叫任何東西。
- 繪製次數：近的（15 m 內）每個品種、每種體態各 1 次；中距離站、趴各 1 次；遠的整群 1 次。乳牛中、遠距離借用赤牛的外形換顏色（看不出差）。影子只有車子 30 m 內有牛才畫。

## 檢查工具（都要先 `export CHROMIUM=…`，用 flock 排隊）
- `slip.js`：走路腳滑不滑（node，不用瀏覽器）。
- `meas.js on|off 場景.json`：動物藏起來和顯示，各畫一次比時間、三角形、繪製次數。先看「鏡頭差」是不是 0，不是 0 那次不算。
- `hit.js 名稱 on|off 輸出資料夾`：真的開車撞鹿、熊；猴子直接叫撞到的那段程式。印撞後的位置、角度，拍 0.15／0.6／2.2 秒。
- 撞到後側躺：角度完全跟著遊戲給群組的傾斜（1.8.1 的 `c161Fall`），群組的位置、旋轉、碰撞都沒動。
- `down.js 名稱 on|off 輸出資料夾`（測試版＝`tools/suites/tani19.js`，雲端清單有）：真的撞猴子（上坡、下坡、雪地）、鹿、熊，等結果畫面出來再量真正的頂點離地多少（`low.js`）；路邊六種動物撞後有沒有離地。
- 猴子被撞後（`aniMkHit`）：遊戲的位置、時間不動，只改畫的樣子——沿原本的拋物線落完、側躺、貼著坡面；車子還在往前滑時被保險桿推著走，不會躺到車底下。
- 側躺的角度、墊高在 `ANI_LAY`（用實際頂點算的）；模型改了要重算。
- `night.js`（測試版＝`tani19+PART=night`）：晚上開車燈，6、15、20、30 公尺跟背景的明暗比；`SWEEP_鹿的英文=上限:弱光放大:貼近剩幾成` 可以一次試好幾組。數值在 `ANI_NT`。
- 猴子坐在護欄上：屁股在最上面那根鋼管正上方（離路中心 4.27 m、高 0.92 m，[1.9-RAIL] 的 `p` 型），小腿垂下來 10 公分；護欄高度或位置改了，`p5_game.js` 的 4.27 要跟著改。
- 撞到人或動物時車上掉的碎片改灰黑色（`ANI_PLA`）。
- `inject.py` 跑完要再跑 `python3 tools/m19/order19.py`（段落順序）。
