# [1.9-GND] 草地和山坡：怎麼接到別的關

程式：`gnd.js`（用 `python3 tools/gnd19/inject.py` 放進 index.html，排在 [1.8.1-FLICK] 前面）。

## 接法（三種，選一種就好）

**1. 關卡用 `MAT.terrain` 畫地形**（gridMesh／splitGrid，一列＝沿路、一欄＝往路外；`v19Terrain`、`nkTerrain`、高速公路都是）→ 只要一行：

```js
lv.gnd19 = {pal:'summer'};              // 寫在關卡資料裡，或
GND.use['aso'] = {pal:'summer', mow:4}; // 照關卡 key
```

建完世界會自動算好每個頂點要的值。草、水泥、砂、水是看**頂點顏色**分的：灰的（飽和度低）不變成草、很暗的（林床）保留原本顏色只加紋理。

**2. 想自己指定哪裡是草**（例如阿蘇：草原／火山灰／岩石）→ 幾何自己帶 `gw`（Uint8、4 個、normalized）和 `gq`（Float32、2 個；第 3 個可以不給＝草紋淡掉多少 0～1），有帶就不會被蓋掉：

| `gw` | 0 | 255 |
|---|---|---|
| x 草的比重 | 完全照舊 | 完全換成草地 |
| y 可以露岩石 | 不會 | 陡的地方露 |
| z 離路緣 | 0 m | 40 m 以上 |
| w 保留頂點顏色 | 用調色盤 | 用頂點顏色（只加紋理） |

`gq`＝沿坡面量的座標（公尺，跟世界 x、z 同方向）；平地直接放世界的 x、z。

**3. 自己的材質**：在 onBeforeCompile 裡 `gndUni(sh)`、片段著色器前面加 `GND_GLSL`，再呼叫
`gndCol(世界座標, 世界法線, vec3(gq, 0.), gw, 頂點顏色, spCam, gndS, A)`（A＝`texture2D(gndL, 大片座標)`，座標算式在 `GND_UVA`；地形在建關時算好存在頂點 `ga`，由 `gndApply` 自動加，不用自己給） 拿到顏色。寫法照 `gndPlaneMat()`。

## 可以調的（沒寫的用預設）

| 名稱 | 預設 | 意思 |
|---|---|---|
| `pal` | `'summer'` | `'summer'`、`'autumn'`，或自己給 6 個線性色 `[深草, 一般草, 枯草, 裸土, 岩石, 路邊砂土]` |
| `dry` | 0 | 枯草多寡，−0.3（很綠）～0.3（很枯） |
| `mow` | 6 | 路邊割過的草多寬（m），0＝沒割 |
| `bare` | 0.5 | 平地露土的多寡，0～1 |
| `soil` | 0.35 | 陡坡露土 |
| `rock` | 0.5 | 陡坡露岩石，0～1 |
| `edge` | 0.25 | 路邊砂土到離路緣幾公尺（有側溝的 v19 路用 1.6） |
| `wind` | 1 | 草浪明顯程度 |
| `tuft` | 1 | 路邊矮草高度倍率，0＝不要 |

阿蘇的草原建議從 `{pal:'summer', dry:.08, mow:3, soil:.45, rock:.35, edge:1.6, wind:1.5}` 開始調；冬天用 `pal:'autumn'`。

## 注意

- 只有 `f24Sum(lv)` 為真的關會開（`lv.v19` 而且 `season` 是 `'summer'`／`'autumn'`，或 `lv.g19`）；雪地關就算寫了也不會動。
- **調色盤不會跟著季節自動換**：秋天要自己寫 `pal:'autumn'`。遠山會照 `season` 自己換綠／褐。
- 地形著色器有兩份，照「這一關有沒有套」在建世界時換（`gndComp`）。有套的關：雪地細粒、閃光、雪牆刮痕、v24 色斑都不編進去。這段之後才加進來、沒有 `gw` 的地形網格＝只有頂點顏色，沒有草。
- 呼叫順序：`buildWorld` 外面第 3 層 microtask 才跑 `gndApply(lv)`。自己的地形要在這之前放進 `world`（直接在 buildWorld 裡，或 1～2 層 microtask 的包裝）。要重算：先 `deleteAttribute('gw')`、`deleteAttribute('gq')` 再叫 `gndApply(lv)`。
- 路右側、中央分隔帶、店家停車場的地形要在 buildWorld 裡改完；這一段在最後才算。之後再改高度，紋理不會跟著重算（只會拉長一點）。
- 矮草是每關一次繪製（換掉原本的 `V22S.tuft`），只畫車子後 7 m～前 40 m；沒有碰撞。
- 開關：`GND.on`、`relief`、`near`、`tuft`、`plane`、`mtn`；載入前 `window.__GND_OFF=1` 全關。

## 工具

| 檔案 | 用途 |
|---|---|
| `run.sh` | 改前、改後在同一點各拍一張（`ONLY=a` 只拍改後、`CAM=` 自己放鏡頭、`SZ=` 畫面大小） |
| `time.sh` | 跟 base181 比著色時間 |
| `part.js` | 每個效果各花多少時間 |
| `texview.js` | 不開瀏覽器看貼圖 |
| `sheet.py`、`card.py` | 排給自己看的對照、做給使用者看的圖 |
