# 切水果 Fruit Ninja 落地頁包

解壓縮後直接上傳以下檔案即可上線（零外部相依、免建置、手機電腦都能玩）：

- `index.html`：落地頁首頁（含「立即開始切水果」全螢幕按鈕、本頁展開試玩區、模式介紹與一鍵複製網址）
- `game.html`：切水果完整遊戲（木紋道場背景、經典／禪宗／街機 3 模式、4 種刀光顏色、合成音效、手機觸控優化，左上角有回首頁按鈕）
- `.nojekyll`：讓 GitHub Pages 直接提供靜態檔案，不經過 Jekyll 處理

## 快速上線：GitHub Pages

1. 在 GitHub（`showtime0718`）建立一個公開 repo，例如 `fruit-ninja`。
2. 把解壓縮後的 `index.html`、`game.html`、`.nojekyll` 拖進 repo 上傳並 Commit。
3. 前往 **Settings → Pages → Build and deployment**：
   - Source 選 `Deploy from a branch`
   - Branch 選 `main`、資料夾選 `/ (root)`，按 **Save**。
4. 等約 1 分鐘後，開啟網址即可分享：
   `https://showtime0718.github.io/fruit-ninja/`

## 更快的免帳號方案：Netlify Drop

直接打開 [Netlify Drop](https://app.netlify.com/drop)，把解壓縮後的整個資料夾拖進去，幾秒就會產生分享網址。
