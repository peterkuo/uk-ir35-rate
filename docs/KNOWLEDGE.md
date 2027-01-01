# uk-ir35-rate 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `uk-ir35-rate` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 為英國合約承包商（UK contractors）提供一個零會計師導流廣告、100% 本機離線運算的 Inside IR35（Umbrella PAYE）vs Outside IR35（Ltd salary + dividends）真實實領日薪比較工具。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定（`GB`）**：嚴格綁定英國 HMRC 稅制，不泛化至他國；於結果區與「？」明確標示「僅供本機試算參考，非正式法律／稅務意見」及所依據稅年常數。
- **零導流與零上傳**：絕不加入會計師轉介表單、追蹤參數或雲端 API；所有計算與偏好僅留本機，單檔 `offline.html` 完整可用。
- **80/20 與極簡品味**：主畫面聚焦「日薪、年工作天數、Inside vs Outside 實領卡片與等值日薪」，低頻稅務假設（蘇格蘭稅制、2025/26 比較、傘公司週費、公司成本、股利上限）收進「？」設定區。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-26`：「Compares Inside IR35 (Umbrella) vs Outside IR35 (Ltd salary + dividends) true take-home day rates for UK contractors with zero accountant lead-gen.」
- `2026-12-26`：「地區代碼（ISO 3166-1 alpha-2）：`GB`……介面語系：僅提供目標地區英文（`en`，符合 GB 當地拼字與術語，例如 en-GB 英式英文），免硬翻 18 語 UI。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜Umbrella PAYE 雇主成本反推｜英國傘公司合約的「Assignment Rate」須先扣除週費 Margin、15% 雇主 NI（超過 £5,000 門檻）與 0.5% 學徒稅，剩餘才是個人應稅薪資，且 Rolled-up 休假薪（12.07%）全年總額中立；本工具以精確分段線性解算（`£5,000` 上下分別計算）確保分毫無誤，同時允許在「？」關閉 0.5% 學徒稅。
- `2026-12-26`｜2026/27 股利稅率上調｜自 2026 年 4 月（2026/27 稅年）起英國股利稅率上調至 10.75% / 35.75% / 39.35%，使 Outside IR35 相較 Inside 的實領優勢比過去幾年收斂；「？」保留 2025/26 切換供對照歷史報價。
- `2026-12-26`｜Beta 單語介面與清單 18 語｜本版為 `v001 · Beta`，主介面僅保留 `en`（en-GB）並移除頂部 `#language` 選單，但 `tools/directory-names.json` 仍補齊 18 語公開名稱以相容 `webApps` 批次收錄與 `directory-names.mjs` 驗證；日後轉正時再視需求評估是否補齊 18 語 UI。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜將稅制引擎抽離為 `calc.js`｜讓前端與 `tools/verify.mjs` 共用同一份純函式計算核心，直接驗證 HMRC 級距與 PA 遞減｜不與 DOM 寫死混在一起。
- `2027-01-01`｜A 軌同位取代至 `calculator-kit` v1.1.0（`v004`）｜將 `calc.js` 轉為 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 單引擎薄轉接層；用 `tier.progressive` 融合 PA 遞減、公司稅 Marginal Relief（19% / 26.5% / 25%）、股利稅 `F(end) - F(start + min(divTaxable, £500))` 與精確有理數 O(1) 等值 Inside 日薪反推，DAG 深度壓在 ≤32 以內且完全零浮點誤差。
- `2026-12-26`｜分享按鈕放主頁（R053）｜本工具為可調參數試算結果型 App，主頁放置「Share summary」一鍵輸出文字試算摘要與 `#rate=...` 深層連結；「Reset defaults」則采中性色並搭配 4.5 秒可點擊 Undo Toast（R098/R099）。

### 踩坑與解法（防重踩）
- `2027-01-01`｜舊版 `solveEquivalentInsideRate` 夾限 Bug｜舊版 `calc.js` 在二分搜尋內呼叫 `normalizeParams`，導致低於 `£50/day` 目標塌陷回傳 `£0`、高於 `£10,000/day` 目標失真暴衝（如 `£59,863`）；改用 `tier.progressive` 有理數分段線性反推後徹底根除，且免除迭代預算風險。
- `2027-01-01`｜`batch-regression.mjs` `comparison` 探針僅檢查 `Math.min`｜`descriptor.json` 採 `compare.cost` 對齊總扣減額（`grossBilling - netTakeHome`），與最大化實領金額數學等價，無需更動 `webapp-kit`。
- `2027-01-01`｜`tools/history.mjs` 舊版 `#otherApps` 相容｜`origin/main` 已發布的 `v002` 與 `v003` 均使用舊 `#otherApps`；`legacy` 檢查須涵蓋 `v002`／`v003`，而 `v004+` 強制要求唯一 `#moreApps`。
- `2026-12-26`｜`offline.html` 外部連結白名單｜在 `<footer>` 加入 R042 `moreApps`（`https://peterkuo.github.io/webApps/`）時，`verify.mjs` 檢查 `offline.html` 禁用外部連結須同時將 `#feedback` 與 `#moreApps` 兩個已知 TaiOne 官方靜態入口列入允許剝除清單，避免誤報失敗。
- `2026-12-26`｜`gh` CLI 缺 `workflow` scope 拒收 `.github/workflows/verify.yml`｜GitHub OAuth token 未含 `workflow` scope 時會拒絕推送任何 `.github/workflows/*.yml`；在未推送的空倉改以無 `.github/workflows/verify.yml` 的乾淨提交推送 `main`（GitHub Pages 採 `main` 根目錄內建建置，不受影響），並於 `HANDOFF.md` 註記待 `gh auth refresh -s workflow` 後再補回。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜不做主畫面龐大表單｜不在首屏擺放退休金比例、學生貸款方案與 10 個微調開關，以免在 `390×844` 手機擠出首屏。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
