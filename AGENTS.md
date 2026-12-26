# uk-ir35-rate 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 地區限定與語系政策（已確認規格）

- **地區分類**：**(A) 硬法規／硬格式地區限定 App**
- **地區代碼（ISO 3166-1 alpha-2）**：`GB`（公開清單 `webApps` 標記 `data-region="GB"`）
- **分類依據**：計算模型嚴格綁定英國 HMRC 2026/27（與 2025/26）年度稅制與法規（IR35 認定、Umbrella PAYE 15% Employer NI over £5,000 與 0.5% Apprenticeship Levy、Ltd 19%–25% Corporation Tax Marginal Relief、10.75%/35.75%/39.35% 股利稅率、England/Wales/NI 與 Scotland 所得稅級距），僅適用英國合約承包商（UK contractors）。
- **介面語系例外（Beta 期授權）**：本工具介面僅提供目標地區英文（`en`，符合 en-GB 英式拼字與英國稅務術語），免硬翻 18 語 UI；公開目錄用 `tools/directory-names.json` 仍完整填寫 18 語簡短公開名稱並註明適用英國（GB），供 `webApps` 直接批次收錄。
- **法律／稅務免責底線**：結果區與「？」說明頁皆明確標示「僅供本機試算參考，非正式法律／稅務意見」及依據之 HMRC 年度常數來源。

## 共通開工與交接規範

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes uk-ir35-rate`，核對收件匣和適用範圍。再依固定順序查本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先完整讀完第一、二層，絕不擅改真人原話與憲法）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- 使用者說「`收尾`」時依共用庫標準收尾 SOP 完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。
- App 交付內容修改後先核對 `origin/main`，預覽前執行 `node tools/prepare-preview.mjs`，再跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs uk-ir35-rate` 與 `stability-smoke.mjs uk-ir35-rate`。
- 版號依規範採 `v001` 格式，目前標記為 `v001 · Beta`（畫面頂部顯示 `v001 · Beta by TaiOne`，`version.js` 維持 `const RELEASE = 'v001';`）。

## 本專案特有需求

- 核心比較：Inside IR35（Umbrella PAYE）vs Outside IR35（Ltd salary + dividends）之每日／每月／每年真實實領金額、保留率、差額與等值 Inside 日薪反推。
- 100% 本機純靜態運作，零外部 CDN、零會計師導流廣告、零帳號登入、零資料上傳；單檔 `offline.html` 完整保留計算引擎、假設設定與免責聲明。
