# uk-ir35-rate 接手紀錄

## 目標與使用情境
- 專案定位：英國合約承包商（UK contractors）專用 Inside IR35（Umbrella PAYE）vs Outside IR35（Ltd salary + dividends）真實日薪比較試算工具，100% 本機零上傳、零會計師導流廣告。
- 地區分類與代碼：**`(A)` 類硬法規／硬格式地區限定 App**，地區代碼 **`GB`**（公開清單標記 `data-region="GB"`）。
- 介面語系：依方案 B 規格僅提供目標地區英文（`en`，en-GB 英式拼字與英國稅務術語）；`tools/directory-names.json` 仍完整提供 18 語系簡短公開名稱並註明適用地區（GB）。

## 專案狀態與版本
- 目前版本：`v004 · Beta`（`version.js` 為 `const RELEASE = 'v004';`，介面頂部顯示 `v004 · Beta by TaiOne`）。
- 已完成 **A 軌 `calculator-kit` v1.1.0 同位取代**（2027-01-01，依 `CALCULATOR-KIT-MIGRATION.md` 12 步 SOP 執行），完整保留既有 `origin/main` `v003`（`#helpShareApp`）與本機 `v003` 候選修復（`five-day equivalent weeks`、非法輸入草稿防護、`#moreApps`、`minmax(0,1fr)` CSS 防護）。
- 單一計算引擎：`tools/calculator-kit/descriptor.json`（113 個 BigInt DAG 節點，含 `tier.progressive` 與 O(1) 分段線性精確反推）→ 編譯產出 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/oracles/index.json`（17 筆獨立 Oracle 案例，涵蓋 `LAW-SPEC.md` 5 大抽核）、`tools/batch-profile.json`、`tools/batch-probes.mjs`（7 項 R230 探針）。
- `calc.js` 改為 `calculator-kit` 單一引擎薄轉接層，保留完整既有 API 匯出（`TAX_YEARS`、`LAW_META`、`DEFAULT_PARAMS`、`normalizeParams`、`calculateInside`、`calculateOutside`、`solveEquivalentInsideRate`、`calculateComparison`、`evaluate`），無重複浮點公式。
- 採用 HMRC **2026/27**（預設，`effectiveFrom: 2026-04-06`, `reviewDue: 2027-04-01`）與 **2025/26** 稅制常數：
  - 個人免稅額 £12,570（£100,000 以上每 £2 減 £1，於 £125,140 歸零）。
  - 雇主 NI 15%（超過 £5,000 Secondary Threshold）、學徒稅（Apprenticeship Levy）0.5%（可於設定關閉）、員工 NI 8% / 2%（£12,570–£50,270 / >£50,270）。
  - 支援 England/Wales/NI 與 Scotland 所得稅級距切換。
  - 公司稅（Corporation Tax）：£50k 以下 19%、£250k 以上 25%、中間採 Marginal Relief（26.5% 邊際等效）。
  - 股利稅：免稅額 £500；2026/27 為 10.75% / 35.75% / 39.35%（2025/26 為 8.75% / 33.75% / 39.35%）。
- 結果區與「？」說明頁皆明確標示本機試算免責聲明與 HMRC 年度常數依據。

## v004 Parity Matrix 與三方對拍摘要
- **preserved**：所有輸入欄位與預設值、2026/27 & 2025/26 & Scotland 切換、9 列明細表與比例色條、主頁 `#share` 與 `#copyLink`（相容 `#rate=...&days=...`）、Reset 4.5s Undo Toast、`#helpShareApp`、`#moreApps`、`localStorage` 鍵 `uk-ir35-rate.state.v1`（`schemaVersion: 1`，通過升級→新增修改→回退讀取往返測試）、`offline.html` 單檔與 `sw.js` 雙快取隔離。
- **improved / corrected**：
  - `solveEquivalentInsideRate` 由舊版 64 步浮點二分搜尋（會被 `normalizeParams` 夾死在 `£50–£10,000` 導致極低目標回傳 `£0`、極高目標暴衝至 `£59,863`）升級為精確有理數分段線性 O(1) 反推。
  - 全域金額計算改採 BigInt 便士 `HALF_UP`（對拍 2,360 組：0 筆大差異，既有差異僅 1p 中間步驟浮點 vs 逐項法定四捨五入，與上述 2 類舊版夾限修正）。
  - `#helpShareApp` 移除 `origin/main` `dfeb95c` 的 `window.prompt()`，改用 `copyTextSafe()` + `showToast()` 以符合 `stability-lint --strict`。
  - 補齊 `<html lang="en" data-region="GB">` 與明確凍結之 `LAW_META`。
  - 無效草稿防護擴展至 `dayRate`、`workingDays`、`umbrellaMargin`、`ltdExpenses`，並補上 `button:disabled` 透明態與手機 `(+£4,025/yr)` 防斷行。
  - `tools/history.mjs` 支援封存舊版 `v002`／`v003` 的 `#otherApps` 連結，現版 `v004+` 強制要求唯一 `#moreApps`。

## 檔案分工與資料保存
- `calc-kit.js` / `calc-descriptor.js`：由 `webapp-kit/tools/regional-calc.mjs` 編譯之單倉獨立（R236）瀏覽器／CommonJS 執行期與描述檔。
- `calc.js`：純單引擎轉接模組（`CalculatorKit.createCalculatorEngine(CalculatorDescriptor)`），供 `app.js` 與 `tools/verify.mjs` 共用，並隨 `offline.mjs` 內嵌至 `offline.html`。
- `app.js`：UI 狀態與 DOM 綁定，`localStorage` 鍵 `uk-ir35-rate.state.v1`（含 `schemaVersion: 1` 與 `try/catch` 容錯），支援 `#rate=...&days=...` URL fragment 深層分享、Reset 4.5s Undo Top-Layer Toast（`popover="manual"`）、無效草稿防護與 `#helpShareApp`。
- `index.html` / `style.css`：無印風格極簡響應式介面，預留 `--top-gap` 安全間距與等寬數字 `tabular-nums`，`data-region="GB"`。
- `locales.js`：GB `en` 字串字典（Beta 期單語）。
- `tools/icons.mjs`：自製雙柱平衡幾何圖示（#345747 / #f5f3ec）。

## 本機預覽、測試與發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ..\webapp-kit\tools\stability-lint.mjs uk-ir35-rate
node ..\webapp-kit\tools\stability-smoke.mjs uk-ir35-rate
node tools/preview.mjs
```

## GitHub 儲存庫、Pages 與公開清單狀態
- 儲存庫：`https://github.com/peterkuo/uk-ir35-rate`（公開倉，`main` 分支根目錄發布 GitHub Pages）
- 正式網址：`https://peterkuo.github.io/uk-ir35-rate/`
- 上線版號：`v001 · Beta`（初次部署提交 `b2db00443e2f8e3d3467c9410d41e4817e4b837f`，Pages build `1505971080` status=`built`，`smoke.mjs --url` 驗證 `index`/`version.js`/`offline.html` 皆為 200 OK）
- 公開目錄投遞：已透過 `publish-app.mjs uk-ir35-rate --publish --queue` 投遞至 `webApps` 佇列（`directory_queue` id `#209`，`status: pending`，`data-region="GB"`）；待 `webApps` 窗口執行 `directory-queue.mjs flush` 一次收錄。
- 本機測試清單（`catalog.local`）：執行 `catalog.mjs --add` 時因 `@catalog` 鎖（id `2002`）被外部行程持續佔用而逾時；待 `@catalog` 釋放後可補跑：
  `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add uk-ir35-rate "UK IR35 Rate"`

## 已測項目與下一步
- `.github/workflows/verify.yml` 因目前本機 `gh` OAuth token 僅具 `gist, read:org, repo` 權限（缺 `workflow` scope）無法隨初次推送上傳，已自本輪提交暫時移除（不影響 GitHub Pages `main` 根目錄靜態發布與本機全項驗證）；待日後執行 `gh auth refresh -s workflow` 後即可視需要補回。
- 已完成自動化驗證（全部於最後程式碼修改後通過）：
  - `node tools/prepare-preview.mjs`：`Preview v001`
  - `node --test tools/verify.mjs`：20/20 PASS（含 HMRC 2026/27 & 2025/26 稅制精算與邊界測試、18 語 `directory-names.json` 驗證、`offline.html` 一致性與授權）
  - `node ..\webapp-kit\tools\stability-lint.mjs uk-ir35-rate --strict`：0 error(s), 0 warn(s)
  - `node ..\webapp-kit\tools\stability-smoke.mjs uk-ir35-rate --wait 60`：5/5 gates PASS
  - 無頭 Edge（`1280×800` 與 `390×844`）：0 溢位、0 裁切、0 遮擋、手機首屏完整呈現試算與操作鍵、Reset Undo 與 `localStorage` 重整還原、`file:///.../offline.html` 離線互動 0 錯誤
  - `node tools/smoke.mjs --url https://peterkuo.github.io/uk-ir35-rate/`：PASS（`v001`, 200 OK）
- 待實機項目：iPhone Safari / Android Chrome 實機加入主畫面與離線重開確認；Beta 轉正式版前依 `PERSONA-QA.md` 執行 5 角色黑盒驗貨。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選

phase6 wave4 UK-IR35-RATE-P2-001 365 個工作日顯示 73 週而未說明是等值週 local_candidate。Chrome 與離線版原例、邊界及恢復紀錄見 _codex-review/lifecycle-20261229/phase6/wave4/T4/uk-ir35-rate.json。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、8 警告 → 0 錯誤、0 警告。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/uk-ir35-rate.json。未提交、發布或獨立驗收。


## 本機封存相容補驗 v003（未提交、未發布）
只在檢查 v002 時辨認原目錄連結，封存內容保留舊標記。現版需唯一 moreApps。證據見工作區 _codex-review/lifecycle-20261229/phase9/cross-archive/uk-ir35-rate/evidence.json。
