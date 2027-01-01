# 產品評審報告 — `uk-ir35-rate`（UK IR35 Rate）

- **評審日期**：2026-12-27（多觀點產品評審團 2.0 · 批次 B6-B）
- **綜合評分**：**91 / 100**（🏆 推薦轉正候選｜本批 UK 最佳典範，補齊 R105 `!important` 後建議直接過 `PERSONA-QA` 摘除 Beta）
- **地區與版本**：`data-region="GB"`（硬法規地區限定，UI `en-GB`、`v001 · Beta`）

## 五維評分

| 構面 | 分數 | 評語 |
|---|---:|---|
| 價值與痛點契合 | 94 | 零會計師廣告導流，精確解算 Umbrella 雇主 NI／學徒稅反推與 2026/27 股利稅上調、二分搜尋等值日薪 |
| 視覺品味與克制 | 94 | 無印良品級教科書表現！Inside vs Outside 雙卡對比＋比例色條＋單一深綠 CTA，呼吸感極佳 |
| 跨端版面與實機體驗 | 93 | 桌機與手機頂列皆為 `hdrH=44`、零破版零重疊，手機首屏一次看完日薪輸入、雙卡對比、等值日薪與分享鈕 |
| 技術體質與離線隱私 | 89 | 零錯誤、零 CDN、`calc.js` 模組化完整，僅缺 CSS R105 `!important`（live `hidViol=0`） |
| 雙導流與規範合規 | 92 | `#otherApps` 放「？」底部、`#share` 依 R053 放主頁、Reset 具 4.5 秒 Undo，完全合規 |

## 底線核查（R105 / R110 / R042）
- **R105**：⚠️ 缺全域 `[hidden] { display: none !important; }`（實機 `hidViol=0`）。
- **R110 / R042**：✅ `#otherApps` 僅放「？」底部，`#share` 放主頁結果區符合帶參數計算器規範。
- **尊重 `KNOWLEDGE.md`**：高度肯定 80/20 克制策略（將低頻蘇格蘭稅制、2025/26 比較、傘公司週費收進 `Tax settings`）。

## 實機截圖觀察（Desktop 1280×800 / Mobile 390×844）
- **桌機**：`Inside £319/day` vs `Outside £338/day` 與 `Equivalent Inside day rate: £606/day` 一目了然，年度明細對齊精準。
- **手機**：390×844 竟能單屏直見完整輸入、雙欄對比卡、差距結論與 `Share summary / Reset defaults`，無任何折行破版。

## Top 2 高槓桿優化建議
1. **補齊 R105**：在 `style.css` 加入全域 `[hidden] { display: none !important; }`。
2. **立即推進轉正**：補完 R105 後送 `PERSONA-QA` 即可作為 UK 系列標竿摘除 Beta。
