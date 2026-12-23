# 交接文件：日本自駕道場（2026-10-22）

給接手的 Claude 對話看的。先讀這份，再讀 `README.md`、`ROADMAP.md`、`tools/README.md`。
（這些檔案都在 main 分支上。如果 clone 下來找不到，請使用者確認 GitHub 上的 main。）

## 1. 現況（2026-10-22 台灣時間）

- 版本：
  - 遊戲內容版本 **v24.1**：`index.html` 的 `GAME_VERSION='24.1'`。
  - App Store 版本 **1.0**。
- App Store Connect（以下簡稱 ASC，App ID 6823452470）：
  - 1.0 版狀態「準備提交」，**還沒送審**。
  - 已選建置版本 **202610210949**：從 commit bfaa63b 打包，程式和 v24.1（e9c48d9）相同。
  - 內購「解鎖完整版」（ID 6825171294）已加進提交草稿，價格 NT$190，狀態「準備提交」。
  - 中英文說明、關鍵字、截圖各 8 張、審查備註、審查聯絡人都已存好。
  - App 本體免費。付費 App 協議有效。
  - App 隱私標籤是「不收集資料」。
  - 年齡分級全球 13+，巴西、韓國等地是 12+。
  - 類別：教育／旅遊。
  - 歐盟：已聲明不是貿易商，所以不在歐盟上架。
- **使用者還要自己做的**：
  1. 用 TestFlight 裝 202610210949，試買一次、恢復購買一次。
  2. 到 ASC 版本頁按「新增以供審查」→「提交以供審查」。

## 2. 使用者與規則（一定要遵守）

- 使用者：Albert，在台灣。**一律用繁體中文回覆，短、白話、一步一步。** 多半用手機看。
- 長時間工作不要一直傳進度。**做完，或需要他決定時才說。**
- 大工作拆給多個代理平行做，再找**沒參與修改的代理**交叉審查。
- **每次交付都要升版本號。** 測試和代理審查都跑過才上線，然後直接 push 到 main，不用再問他。
- **密碼、付款、Apple 金鑰只能他自己輸入。**
- ASC 由他自己在 Claude 桌面版的內建瀏覽器登入，帳密和雙重認證都是他輸入。登入後你可以操作 ASC 頁面，例如填說明、選建置版本、加內購。但審查聯絡人的姓名、電話、Email 這類個資一律由他自己打。
- **GitHub 的「iOS App」（勾上傳）和「App Store 上架資料」這兩個 Run workflow 要他自己按**，系統也不允許你代按。給他連結就好：
  - https://github.com/albertliuspielbery-cloud/japandrive/actions/workflows/ios.yml
  - https://github.com/albertliuspielbery-cloud/japandrive/actions/workflows/ios-metadata.yml
- 不要用有版權的角色。對外一律用「星光工作室 Starlight Studio」，不用他的本名。
- 已知的坑：
  - 要用 Xcode 26，CI 找不到會直接失敗。
  - 商店說明和關鍵字不要放注音。
  - App 內 fetch 本機檔案時回傳 status 0 是正常的。
  - 不要選兒童類別，會觸發審查準則 1.3（兒童類別）的額外要求。
  - 審查狀態「已拒絕 2.1.0」常常只是 Apple 在等你回覆問題，在 ASC 回覆就好。
  - 歐盟要有貿易商身分才能販售。
  - **上架後要輪換 ASC API 金鑰**，步驟見 §7。
- 平行代理的規矩：
  - headless Chromium 同一時間整台機器只開一個。
  - 代理只能 kill 自己開的 PID，**禁止 pkill／killall**。以前有代理 pkill 掉所有人的瀏覽器。
  - 每個代理改自己的 index.html 副本，協調者用 `git merge-file` 合併，不要讓多個代理同時改同一個檔。

## 3. 程式和服務在哪裡

| 東西 | 位置 |
|---|---|
| App／遊戲原始碼（public，任何人都看得到程式碼、提交紀錄和 Actions 執行紀錄，不要放密碼或個人資料） | GitHub `albertliuspielbery-cloud/japandrive`，main 分支。用 add_repo 加進對話時要選 `access: push` 才能 push |
| 隱私／客服網頁（public，GitHub Pages，main 分支根目錄） | `albertliuspielbery-cloud/japandrive-site`：privacy.html、privacy_en.html、support.html、support_en.html。push 後約 1 分鐘生效 |
| 模擬器自我測試結果 | japandrive 的 `selftest-results` 分支，每次 force-push，只留最新一次 |
| v25 半成品 | 分支 `v24-wip`，見 §8 |
| 網頁試玩版（Claude artifact） | claude.ai/artifact/YDDy2Moz9p7SJxCwAovrJ9，目前是 v24，見 §8 |
| 測試、截圖工具 | 本 repo 的 `tools/`，說明在 `tools/README.md` |

注意：japandrive 是 public，但**沒有開 GitHub Pages**，所以沒有公開的網頁版。README 裡舊的「網頁版用 GitHub Pages」已刪掉。

GitHub Actions 的費用：公開 repo 用標準機器免費，也不扣每月額度；大型機器（larger runners）要付錢（[GitHub 官方計費說明](https://docs.github.com/en/billing/concepts/product-billing/github-actions)）。改回 private 才要算時間，單價、上限和出處見 `README.md`「GitHub Actions 費用」。

### GitHub Actions

- 看狀態：
  - `gh run list -R albertliuspielbery-cloud/japandrive -L 5`
  - 失敗時看 `gh run view <id> --log-failed`
  - 下載完整 log 可能被 proxy 擋，改看 annotations：`gh api repos/<repo>/check-runs/<job id>/annotations`
- **iOS App**（`ios.yml`）：
  - push 到 main、而且改到 `index.html`、`app/**` 或 ios.yml 時，自動編譯模擬器版本。
  - 手動執行並勾「上傳」，才會簽名、上傳到 TestFlight。
  - build 號（CFBundleVersion）在上傳時用 UTC 時間 `date -u +%Y%m%d%H%M` 覆寫。
  - `cap sync` 之後會檢查 `capacitor.config.json` 有沒有 `NativePurchasesPlugin`，沒有就讓 build 失敗。這是有效的檢查；同時也檢查 Package.swift，但那一項一定會通過。
- **iOS 模擬器自我測試**（`ios-selftest.yml`）：
  - push 而且改到 index.html、app/selftest.js、app/mkapp.py 或 ios-selftest.yml 時才跑。
  - 它會先記下系統語言，然後固定用**中文**跑完整流程。所以英文介面要靠 `tools/` 的 @en 測試和 `tl10n_full` 來測。
  - 原生環境另外會檢查內購外掛能不能用。
- **App Store 上架資料**（`ios-metadata.yml`）：
  - 用 fastlane deliver 上傳 `appstore/metadata`（說明、關鍵字、網址、版權、類別）和 `appstore/screenshots`。
  - 最後一步「檢查 App Store Connect 上的截圖」中英文各 8 張，才算成功。
  - **審查備註和聯絡人不經過 fastlane**，因為缺聯絡人會讓 fastlane 失敗。備註原稿在 `appstore/review/notes.txt`，改了要到 ASC 版本頁手動貼上並儲存。
  - **已送審或已上架的版本，說明和截圖都鎖住不能改**，要開新版本，見 §5。
- Secrets 有四個：`ASC_KEY_ID`、`ASC_ISSUER_ID`、`ASC_KEY_P8`、`APPLE_TEAM_ID`。只有使用者能改。

## 4. 技術重點

- **架構**：
  - 單檔 three.js r128 遊戲 `index.html`，約 15,600 行，用 Capacitor 8.5.2 包成 iOS App。
  - `app/mkapp.py` 把它轉成離線的 `app/www`：不從網路載入任何資源，three.js 和字型都在 `app/vendor/`。
- **內購**：
  - 套件 `@capgo/native-purchases` 8.9.6（StoreKit 2，SPM）。商品 ID `tw.starlight.japandrive.full`，非消耗型。
  - 程式在 `index.html` 的 `[IAP]` 區塊，約 11498–11643 行。
  - 免費範圍寫在 `IAP_FREE`（約 11506 行）和 `IAP_BOOK_FREE`（約 11507 行），判斷函式是 `iapLocked()`（約 11543 行）。
  - **改免費範圍時**，`appstore/metadata/*/description.txt` 和審查備註要一起改。
  - 只有明確撤銷（revocationDate）才會重新上鎖；購買清單是空的不會上鎖。
  - 找不到外掛時 `IAP.active=false`，`iapLocked()` 一律回傳 false，內容全開。網頁版就是這樣，所以 App 一定要靠 CI 檢查外掛有打包進去。
  - 購買鈕上方一定要有同意字句，依據是台灣《通訊交易解除權合理例外情事適用準則》第 2 條第 5 款。條款版號 `TERMS_VERSION='2026-10-21.1'`，**條款內容有改就要升版號**，使用者會被要求重新同意。
  - 「恢復購買」在三個地方：解鎖頁、設定、關於。
- **免費內容**：
  - 暖身、基礎 5 關（交通規則、高速公路、市區、停車、雨天）、雪地坡道起步、沖繩路線。
  - 一般駕駛題庫、號誌圖鑑、行前清單、大補帖 7/13 章。
  - 其餘內容要買「解鎖完整版」。
- **英文介面**：
  - 主字典 `I18N_EN` 約 3,550 條，用中文原文當 key。
  - 另有教練短句 `I18N_EN_COACH` 94 條，最長 75 字。沒有短句的用完整翻譯，太長會在句尾或單字邊界截斷，不會切到單字中間。
  - DOM 用 MutationObserver 翻譯，`gameTxt()` 讀中文原文。
  - 語言設定存在 localStorage 的 `snowdojo.lang`（auto/zh/en）。auto 時，手機語言是 zh 開頭就用中文，其他用英文。
  - **新增或修改中文字串時一定要補英文 key**，然後跑 `tl10n_full`，並找英文翻譯代理檢查。
- **iOS 設定**：
  - Info.plist 宣告 zh-Hant 和 en。顯示名稱：`en.lproj/InfoPlist.strings` 是 "Japan Drive Dojo"，`zh-Hant.lproj` 是「日本自駕道場」。
  - 有 PrivacyInfo.xcprivacy；`ITSAppUsesNonExemptEncryption=false`。
  - `TARGETED_DEVICE_FAMILY=1`，只支援 iPhone，iPad 會用相容模式跑。
- **測試用旗標**（只在測試頁用）：
  - `__I18N_SRC_READ`：讓英文頁也能讀中文原文來比對。
  - `__IAP_FORCE`、`__IAP_TEST_UNLOCK`：模擬內購狀態。正式版打不開。

## 5. 版本號規則

- **GAME_VERSION**（`index.html` 約 6680 行）**每次交付都要升**，例如 24.1 → 24.2。
  - `tools/suites/t30.js`、`t31.js`、`t35.js`、`tools/harness/p25a/vmisc.js` 寫死了 '24.1'，要一起改，不然會 FAIL。
- **App Store 版本**（目前 1.0）：
  - 還沒送審、或被退件時，**不要改**。修好後重新上傳 build，在 ASC 版本頁換選新的 build 就好。
  - 送審中要換 build，得先在 ASC「從審查中移除」。
  - 上一版通過或已上架後，下一版才升到 1.0.1 或 1.1。要改 5 處：
    1. `app/ios/App/App.xcodeproj/project.pbxproj` 的 `MARKETING_VERSION`（兩處，約 329、351 行）
    2. `index.html` 的 `APP_VERSION='1.0'`（約 7107 行，關於頁會顯示）
    3. `.github/workflows/ios-metadata.yml` 的 `--app_version`
    4. `tools/harness/p25a/vmisc.js` 和 `t30.js`、`t31.js` 裡的 `1\.0`
  - 然後在 ASC 新增新版本，請使用者按「iOS App」並勾上傳。
  - **只改 `--app_version` 不改 `MARKETING_VERSION` 的話，build 還是 1.0，ASC 會拒收。**
- CFBundleVersion（build 號）不用手動改，CI 會自動用時間戳。

## 6. 每次交付的流程

1. 改程式。大工作拆給代理，各自改副本，最後合併。
2. 升 `GAME_VERSION`，並更新測試裡寫死的版本，見 §5。
3. 用 `tools/run_all.sh` 跑全套回歸測試。
   - 全套要 2～3 小時，要**背景執行**，跑完看 `tools/work/results/status.txt`。
   - 只印數字的測試（例如 t2、t11、t20–t29），過關條件是 `errs []`、沒有 FAIL、沒有例外。
   - 會偶爾失敗的項目，和在 v24 基準就一樣失敗的項目，都列在 `tools/README.md`。
4. 找代理分工審查：遊戲、介面、內購、英文翻譯、效能、上架規範。修完再找**沒參與修改的代理**交叉複查。
5. commit 後 push 到 main，確認「iOS App」和「iOS 模擬器自我測試」都是綠燈。
6. 畫面有變就重拍截圖：
   - 照 `tools/README.md` 的截圖流程，中英文各 8 張，1320×2868。
   - 付費內容要標「完整版／Full Version」：2_snow、5_result、6_demo、8_cert。7_signs 號誌圖鑑是免費的。
   - 放進 `appstore/screenshots` 後 commit、push，請使用者按「App Store 上架資料」。
7. 請使用者按「iOS App」並勾上傳。在 ASC 選新 build；需要的話更新審查備註。
8. 請使用者用 TestFlight 確認後送審。

## 7. 常見狀況怎麼處理

- **被 Apple 退件**：
  1. 請使用者貼 ASC「App Review」的完整訊息。
  2. 只是提問 → 你寫回覆，他貼到 ASC 的回覆欄，不用重傳。
  3. 要改程式 → 照 §6 修好、升 GAME_VERSION、測試、push。請他上傳，在 1.0 換新 build；內購要確認還在提交草稿裡。App Store 版本號不變。
  4. 只改說明或截圖 → 改 `appstore/`，請他按「App Store 上架資料」。
  5. 內購讀不到價格，多半是 ASC 的設定問題（內購沒有一起送審、協議沒生效），不是程式問題。
- **改隱私或客服頁**：
  - 改 japandrive-site 的中英文兩頁，「最後更新」日期一起改，push 後約 1 分鐘生效。
  - 如果開始收集任何資料，ASC 的「App 隱私」標籤和 `PrivacyInfo.xcprivacy` 都要一起改。
- **輪換 ASC API 金鑰**（上架後做）：
  1. 使用者在 ASC「使用者與存取權限 → 整合」建新金鑰、下載 .p8。
  2. 他自己到 GitHub repo 的 Settings → Secrets 更新 `ASC_KEY_ID`、`ASC_KEY_P8`（`ASC_ISSUER_ID` 不變）。
  3. 跑一次「App Store 上架資料」確認可用。
  4. 再撤銷舊金鑰。
- **更新網頁試玩版**：先用 Artifact 的 read 讀 `claude.ai/artifact/YDDy2Moz9p7SJxCwAovrJ9`，再用 repo 的 `index.html` publish 到同一個網址。

## 8. 下一步（使用者決定才做）

- 等審查結果，必要時回覆 Apple。
- 上架後輪換 ASC API 金鑰。
- **已知小問題**（下一版修）：英文介面的題庫按鈕帶成績時會露出中文，例如 "Pre-trip judgment: 交通規則（C）"。
  - 位置：`index.html` 約 7678 行，`l.name+(best[k]?'（'+best[k]+'）':'')`。搜尋 `G19_ORDER.quiz` 也找得到。
  - 修法：題庫名稱先翻成英文再接成績；或幫「名稱（成績）」補英文樣板 key。
- **v25**（照 `ROADMAP.md`）：季節路線、5 條新路線、租車劇情、電動車／露營車／高頂輕自動車、車內與街景。
  - 分支 `v24-wip` 只有一個 commit，是從 v23（c8b5029）分出去的，落後 main 很多。
  - 內容是 `wip24/` 資料夾裡的三份獨立 index.html 和 js 區塊（遊戲、介面、視覺），**不能直接 merge**，要手動移植到目前的 index.html。
  - 新字串要補 I18N_EN。
- v26 也已決定全部要做，見 ROADMAP。其中「UI 首頁改版由設計師整理」是指之前由設計代理負責，沒有外部設計師或設計稿。
- **待討論**（要使用者決定）：
  - 隱私和客服網址用的是 GitHub 帳號 `albertliuspielbery-cloud`，網址看得出本名。要改的話可以開「星光工作室」名義的 GitHub 組織，把 japandrive-site 移過去，或綁自訂網域。改完要一起更新：
    - `index.html` 的 `PRIVACY_URL`
    - `appstore/metadata` 的 4 個網址檔
    - ASC 裡的網址
  - App 內關於頁寫「遊戲分級：普遍級」，ASC 是 13+。審查員可能會問，可以考慮統一。
  - 英文說明裡和台灣對照的內容，美國使用者看了可能覺得奇怪。目前保留，因為 App 主要給台灣駕駛用。
  - App 預覽影片目前沒有。
  - 外部 TestFlight 公開連結要先過 Beta 審查。
