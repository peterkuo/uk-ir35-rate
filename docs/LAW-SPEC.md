# LAW-SPEC: UK HMRC 2026–27 IR35 Inside vs Outside Contractor Tax & NI (`uk-ir35-rate`)

## 1. Metadata & Effective Window
- **App Slug**: `uk-ir35-rate`
- **Jurisdiction**: United Kingdom (UK — HM Revenue & Customs / HMRC)
- **Statute / Scheme**: 2026–27 Employer Class 1 NI (15% Above £5,000 Secondary Threshold), Employee Class 1 NI (8% £12,570–£50,270 / 2% Above), & 2026–27 Dividend Tax Rates (10.75% / 35.75% / 39.35%, £500 Allowance)
- **Active Law Window**: `2026-04-06` to `2027-04-05`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: GBP (£); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | HM Revenue & Customs (GOV.UK) | Rates and Thresholds for Employers 2026 to 2027 (Employer NI 15% Above £5,000 ST; Employee NI 8% / 2% at £12,570 / £50,270) | https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 |
| S2 | HM Revenue & Customs (GOV.UK) | Tax on Dividends (2026–27: £500 Allowance; 10.75% Basic / 35.75% Higher / 39.35% Additional) | https://www.gov.uk/tax-on-dividends |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossSalaryGbp` | number | `>= 0` | `50000` | Annual PAYE salary (inside IR35 or Ltd director salary) in GBP. |
| `dividendsGbp` | number | `>= 0` | `0` | Annual dividends taken outside IR35 on top of `grossSalaryGbp`. |

### 3.2 Core Statutory Constants (2026–27, S1, S2)
1. **Employer Class 1 NI**: **`15.0%`** above **`£5,000`** Secondary Threshold (`round2(max(0, grossSalaryGbp - 5000) * 0.15)`).
2. **Employee Class 1 NI**: **`8.0%`** on `£12,570 – £50,270`; **`2.0%`** above `£50,270`.
3. **2026–27 Dividend Tax**: **`£500`** tax-free allowance; **`10.75%`** basic band (`<= £50,270`), **`35.75%`** higher band (`£50,270 – £125,140`), **`39.35%`** additional band (`> £125,140`).

### 3.3 Exact Calculation Algorithm
```text
employerNiGbp = round2(max(0, grossSalaryGbp - 5000) * 0.15)
employeeNiGbp = round2(max(0, min(grossSalaryGbp, 50270) - 12570) * 0.08 + max(0, grossSalaryGbp - 50270) * 0.02)
dividendTaxGbp = round2(calcDividendTax2026_27(grossSalaryGbp, dividendsGbp, 500))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Salary £50,000 -> Employer NI (50k-5k)×15% = £6,750.00; Employee NI (50k-12,570)×8% = £2,994.40)**: `grossSalaryGbp=50000, employerNiGbp=6750, employeeNiGbp=2994.4` (S1).
2. **Case 2 (Director salary £12,570 -> Employer NI (12,570-5,000)×15% = £1,135.50; Employee NI £0.00)**: `grossSalaryGbp=12570, employerNiGbp=1135.5, employeeNiGbp=0` (S1).
3. **Case 3 (Salary £60,270 -> Employee NI £3,016 + £200 = £3,216.00)**: `grossSalaryGbp=60270, employeeNiGbp=3216` (S1).
4. **Case 4 (Salary £12,570 + Dividends £37,700 = £50,270 -> £500 exempt + £37,200 × 10.75% = £3,999.00)**: `grossSalaryGbp=12570, dividendsGbp=37700, dividendTaxGbp=3999` (S2).
5. **Case 5 (Higher-rate dividend £10,000 above £50,270 after £500 allowance -> 10k × 35.75% = £3,575.00)**: `higherRateTaxableDiv=10000, dividendTaxGbp=3575` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UK HMRC 2026-27 Employer NI (15% over £5,000), Employee NI (8%/2%), and 2026-27 dividend tax rates (10.75%/35.75%/39.35%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js defaults to 2026-27 15% Employer NI, 8%/2% Employee NI, 10.75%/35.75%/39.35% dividends); upgraded to R0-VERIFIED. | S1, S2 |
