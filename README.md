# 日本自駕道場

日本冬季自駕的行前練習模擬（3D）。iOS App 用 Capacitor 包裝。這個 repo 是 public（任何人都看得到程式碼、提交紀錄和 GitHub Actions 的執行紀錄，不要放密碼或個人資料），沒有開 GitHub Pages；網頁試玩版是 Claude artifact（見 HANDOFF.md）。交接資訊看 `HANDOFF.md`，測試工具看 `tools/README.md`。
發行者：星光工作室 Starlight Studio　·　App ID：`tw.starlight.japandrive`

## 結構

| 路徑 | 用途 |
|---|---|
| `index.html` | 遊戲本體（單檔 three.js） |
| `privacy.html`、`support.html` | 舊網址，只轉址到 japandrive-site（不要再改內容） |
| `apple-touch-icon.png`、`icon-192/512.png`、`manifest.webmanifest` | 網頁版圖示 |
| `app/mkapp.py` | 把 `index.html` 做成 App 用的離線網頁 `app/www`（不進 git） |
| `app/vendor/` | App 內建的 three.js r128 和 Barlow Condensed 字型 |
| `app/ios/` | Xcode 專案（圖示、啟動畫面、Info.plist、隱私清單） |
| `app/selftest.js` | 模擬器自我測試的腳本 |
| `app/ci_sign.py`、`app/ci_pbx.py` | 雲端打包簽名用 |
| `appstore/` | App Store 說明、關鍵字、審查備註、截圖 |

App Store 要填的隱私權政策和客服網址在另一個公開 repo（japandrive-site，GitHub Pages）：

- 隱私權政策：https://albertliuspielbery-cloud.github.io/japandrive-site/privacy.html（英文 privacy_en.html）
- 客服：https://albertliuspielbery-cloud.github.io/japandrive-site/support.html（英文 support_en.html）

內容要改就改 japandrive-site；`appstore/metadata/*/privacy_url.txt`、`support_url.txt` 和 App 內的 `PRIVACY_URL` 都指向那裡。

## GitHub Actions 費用（2026-12 查官方文件）

- 公開 repo 用標準機器（standard GitHub-hosted runners）免費，也不扣每月額度；大型機器（larger runners）公開 repo 也要付錢。[計費說明](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- 哪些是標準機器：[機器清單](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)（雲端長測用 `ubuntu-24.04`，4 核、16 GB）。
- 如果改回 private，就要算時間：Linux 2 核每分鐘 US$0.006，macOS（3 或 4 核）每分鐘 US$0.062。[單價表](https://docs.github.com/en/billing/reference/actions-runner-pricing)
- 免費帳號最多同時 20 個工作，單一工作最長 6 小時，artifact 空間 500 MB。[上限](https://docs.github.com/en/actions/reference/limits)

## 更新遊戲

1. 修改根目錄的 `index.html`（大改時由代理改副本再合併），並升 `GAME_VERSION`。
2. 如果新檔開頭沒有 `<!doctype html>`，先跑一次 `python3 app/mkapp.py --fix-web`（補 doctype、charset、viewport、圖示；已經有就不會動）。
3. 想在本機確認：`python3 app/mkapp.py`，會檢查 App 版沒有任何從網路載入的資源。
4. 先用 `tools/` 跑完測試，再 push 到 `main`；改到 index.html 或 app/ 時，「iOS App」和「iOS 模擬器自我測試」會自動跑。

遊戲若換了 three.js 版本或字型，`mkapp.py` 會直接報錯，要一起更新 `app/vendor/`。

## Workflow（GitHub → Actions）

- **iOS App**（`ios.yml`）：平常只編譯模擬器版本。手動執行並勾「上傳」→ 簽名、上傳到 TestFlight。需要 4 個 secret：`ASC_KEY_ID`、`ASC_ISSUER_ID`、`ASC_KEY_P8`、`APPLE_TEAM_ID`。
- **iOS 模擬器自我測試**（`ios-selftest.yml`）：在 iPhone 6.9 吋模擬器打開 App，走過同意 → 首頁 → 暖身 → 一關 → 結果 → 設定，再轉橫重開。截圖和紀錄在 `selftest-results` 分支。
- **App Store 上架資料**（`ios-metadata.yml`）：上傳 `appstore/` 的說明、關鍵字、截圖（不會送審）。

## 本機開發

```
cd app
npm ci
python3 mkapp.py        # 產生 app/www
npx cap sync ios        # 複製到 iOS 專案（Mac 上才能用 Xcode 打開）
```
