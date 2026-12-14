# 🎒 作業監視器（公開版）

給國小孩子在平板上寫作業用的網頁 App：今天作業計時、完成拍照、喝水上廁所登記、點數與獎勵、生字筆順複習、ㄋ本練習、唐詩、數學、英語，還有家長手機即時監控、傳語音、派任務。

**每個家庭用自己的 Firebase、自己的 Google 帳號**，資料只存在你自己的專案裡；要複習的生字、ㄋ本、數學題目、英語單字都由爸爸媽媽自己輸入。

## 開始使用（約 10 分鐘）

1. 打開網站（例如 `https://<你的帳號>.github.io/homework-monitor/`），第一次會自動進入 **設定精靈**。
2. 照精靈的步驟：
   1. 在 [Firebase 主控台](https://console.firebase.google.com/) 建立免費專案。
   2. Authentication → 啟用 **Google** 登入，並把網站網域加進「已授權網域」。
   3. 建立 **Firestore 資料庫**，把精靈產生的安全規則（只允許你填的信箱）貼到「規則」並發布。
   4. 專案設定 → 新增「網頁」應用程式 → 把 `firebaseConfig` 整段貼回精靈。
   5. 按「登入 Google 測試」，看到成功就完成了。
3. 用精靈第 6 步的 **QR code／設定連結** 設定孩子的平板和爸爸媽媽的手機。
4. 平板右上角 **⚙️ → 📚 內容管理**，輸入要複習的內容（或先在「備份／範例」載入範例試玩）。

## 內容管理可以輸入什麼

| 分頁 | 說明 |
|---|---|
| ✏️ 生字課程 | 每課直接打生字，注音、部首、部首外筆畫、造詞會自動帶出，可以修改。筆順自動下載。 |
| 📒 ㄋ本 | 詞語字卡（開頭詞、結尾詞、例句）與照樣造句（`{2}`、`{~14}`、`{+24}` 標示空格）。 |
| 🔢 數學題目 | 出現在「數學 → 老師的題目」，可一次貼上很多題。 |
| 🔤 英語單字 | 出現在「英語」主題清單最上面。 |
| 💾 備份／範例 | 下載／匯入內容備份檔，可以分享給其他家長。 |

內容存在裝置上，登入 Google 後會同步到自己的 Firebase（`family/main/meta/content`），平板會自動更新。

## 自己架一份

Fork 這個 repository → Settings → Pages → Source 選 `main` 分支根目錄。
如果不想每台裝置都貼設定，可以把 `firebase-config.js` 裡的 `window.GY_FIREBASE_CONFIG = null;` 換成你的 firebaseConfig 物件。

## 資料來源與授權

- 筆順：教育部《國字標準字體筆順學習網》資料，經 [taiwan-strokes](https://github.com/taiwancards/taiwan-strokes) 套件由 jsDelivr 即時載入（CC BY-NC-ND 3.0 TW，**僅限非商業使用**）；缺字改用 [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)（Make Me a Hanzi，Arphic Public License）。
- 部首與部首外筆畫：Unicode Unihan 資料庫（康熙部首）；注音：pypinyin 轉換並校正部分台灣讀音（`chardb.txt`）。
- QR code：qrcode-generator（MIT）。

蔣育霖　製作分享
