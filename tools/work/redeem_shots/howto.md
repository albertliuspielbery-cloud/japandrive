# 「完整版」優惠代碼：建立、發送、兌換

整理日期：2026-11-04　星光工作室 Starlight Studio

Apple 審核規定（3.1.1）不能用 App 自己的序號解鎖付費內容，所以「序號兌換」一律用 Apple 的優惠代碼（Offer Code）。代碼由 Apple 發行、兌換，兌換後等同買了「完整版」。

## 先確認

- 角色：Account Holder、Admin、App Manager 或 Marketing 才能建。
- 正式代碼（一次性、自訂）要 App 狀態是「可供發佈（Ready for Distribution）」，而且「完整版」內購已核准。還沒上架只能先建測試用的 Sandbox 代碼。
- 對方的 iPhone 要 iOS 16.3 以上（一次性購買的優惠代碼從 iOS 16.3 開始支援）。

## 1. 建立優惠（Offer）

1. App Store Connect →「App」→ 日本自駕道場 → 左邊「App 內購買項目」→ 點「完整版」（tw.starlight.japandrive.full）。
2. 捲到「優惠代碼（Offer Codes）」→「建立優惠」。
3. 參考名稱：自己看的，例如「2026 媒體試用」。之後不能改。
4. 適用對象：可勾「從未購買」等選項，全勾＝所有人。
5. 國家／地區：選要開放的地區（至少台灣）。
6. 選「免費優惠」（送完整版）或「付費優惠」（打折，設定優惠價）。
7. 確認後建立。優惠建好就不能修改，要改條件只能另建一個。

## 2. 產生代碼（兩種擇一）

| | 一次性代碼 | 自訂代碼 |
|---|---|---|
| 適合 | 發給特定的人（媒體、合作單位、抽獎得主） | 公開活動（例如 JAPANDRIVE2026） |
| 格式 | Apple 隨機產生，每個只能用一次 | 自己取名，最多 64 字元，不能有特殊符號 |
| 數量 | 每批 500～25,000 個 | 每個代碼可兌換次數上限 25,000 |
| 到期 | 一定要設，最長 6 個月 | 可不設；要設最長 6 個月 |
| 怎麼兌換 | 兌換連結、App Store、App 內 | 兌換連結、App 內 |

總量：每個 App 每季最多 100 萬個代碼（兩種合計）；同時最多 10 個有效優惠。

- 一次性代碼：在該優惠的「一次性代碼」→「建立」→ 選數量和到期日 → 建好後按「下載」拿到 .csv。最多要等 1 小時才能用。代碼到期是在美西時間當天 0:00。
- 自訂代碼：在「自訂代碼」→ 輸入代碼、兌換上限、到期日 → 建立。

想先測試：建「Sandbox 代碼」（每批 10～10,000 個，每季最多 1 萬個），在 iPhone 用沙盒 Apple 帳號測。

## 3. 發給別人

- 一次性代碼：從 .csv 一人一組，用 Email、LINE 傳都可以。代碼要保管好，外流就被別人用掉。
- 也可以發兌換連結，對方點了直接開兌換頁：
  `https://apps.apple.com/redeem?ctx=offercodes&id=<App 的 Apple ID 數字>&code=<代碼>`
- 不要再放到 App 外的付款或自己的序號系統，代碼只走 Apple。
- 要提前停用：到該優惠按「停用」，沒用掉的代碼立刻失效，已兌換的人不受影響。

## 4. 對方怎麼兌換

任選一種：

1. App 內：打開日本自駕道場 → 任一鎖住的關卡或「解鎖完整版」→ 點「兌換優惠代碼」→ 輸入代碼 → 確認。
2. 點兌換連結。
3. App Store（只限一次性代碼）：App Store → 右上角頭像 →「兌換禮品卡或代碼」→ 輸入代碼。沒裝 App 的話會順便請他下載。

兌換完回到 App 通常會自動解鎖（App 會自己向 App Store 確認，解鎖後顯示「兌換完成，已解鎖完整版」）。確認後還沒解鎖，畫面會提示並附「恢復購買」按鈕，按一下就好。

## 來源

- Apple：Create offer codes for In-App Purchases — https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/create-offer-codes-for-in-app-purchases
- Apple：Supporting offer codes in your app（iOS 16.3 起支援非消耗型、每季 100 萬、10 個有效優惠）— https://developer.apple.com/documentation/storekit/supporting-offer-codes-in-your-app
- 兌換連結格式（RevenueCat 整理，非 Apple 官方頁面）— https://www.revenuecat.com/docs/subscription-guidance/subscription-offers/ios-subscription-offers
