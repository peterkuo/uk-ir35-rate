/* Single-engine adapter for uk-ir35-rate backed by calculator-kit.
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ukIr35RateCalc = api;
  if (typeof module !== 'object' || !module.exports) {
    root.TAX_YEARS = api.TAX_YEARS;
    root.DEFAULT_PARAMS = api.DEFAULT_PARAMS;
    root.LAW_META = api.LAW_META;
    root.normalizeParams = api.normalizeParams;
    root.calculateInside = api.calculateInside;
    root.calculateOutside = api.calculateOutside;
    root.solveEquivalentInsideRate = api.solveEquivalentInsideRate;
    root.calculateComparison = api.calculateComparison;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('uk-ir35-rate: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const P = DESC.params.uk2026_27;

  const TAX_YEARS = Object.freeze({
    '2026-27': Object.freeze({ label: '2026/27', effectiveFrom: '2026-04-06', effectiveTo: '2027-04-05' }),
    '2025-26': Object.freeze({ label: '2025/26', effectiveFrom: '2025-04-06', effectiveTo: '2026-04-05' })
  });

  const LAW_META = Object.freeze({
    region: 'GB',
    jurisdiction: 'UK-HMRC',
    taxYear: '2026-27',
    effectiveFrom: '2026-04-06',
    effectiveTo: '2027-04-05',
    reviewDue: '2027-04-01',
    authority: 'HM Revenue & Customs (GOV.UK)',
    officialUrl: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027',
    checkedAt: '2026-12-31',
    timeZone: 'Europe/London'
  });

  const DEFAULT_PARAMS = Object.freeze({
    dayRate: 550,
    workingDays: 220,
    taxYear: '2026-27',
    nation: 'ruk',
    umbrellaMarginWeekly: 25,
    applyLevy: true,
    ltdExpensesAnnual: 1800,
    directorSalary: 12570,
    employmentAllowance: false,
    dividendCap: 'all'
  });

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function roundHalfUp2(num) {
    const scaled = Math.floor(Math.abs(num) * 100 + 0.5 + 1e-9);
    return (num < 0 ? -scaled : scaled) / 100;
  }

  function normalizeParams(raw = {}) {
    const safeRaw = raw && typeof raw === 'object' ? raw : {};
    return {
      dayRate: roundHalfUp2(clampNumber(safeRaw.dayRate, 50, 10000, DEFAULT_PARAMS.dayRate)),
      workingDays: Math.round(clampNumber(safeRaw.workingDays, 1, 365, DEFAULT_PARAMS.workingDays)),
      taxYear: Object.hasOwn(TAX_YEARS, safeRaw.taxYear) ? safeRaw.taxYear : DEFAULT_PARAMS.taxYear,
      nation: safeRaw.nation === 'scotland' ? 'scotland' : 'ruk',
      umbrellaMarginWeekly: roundHalfUp2(clampNumber(safeRaw.umbrellaMarginWeekly, 0, 500, DEFAULT_PARAMS.umbrellaMarginWeekly)),
      applyLevy: safeRaw.applyLevy === undefined ? DEFAULT_PARAMS.applyLevy : Boolean(safeRaw.applyLevy),
      ltdExpensesAnnual: roundHalfUp2(clampNumber(safeRaw.ltdExpensesAnnual, 0, 200000, DEFAULT_PARAMS.ltdExpensesAnnual)),
      directorSalary: Number(safeRaw.directorSalary) === 5000 ? 5000 : 12570,
      employmentAllowance: Boolean(safeRaw.employmentAllowance),
      dividendCap: ['all', 'basic', '100k'].includes(safeRaw.dividendCap) ? safeRaw.dividendCap : 'all'
    };
  }

  function toEngineInput(p) {
    return {
      dayRate: p.dayRate.toFixed(2),
      workingDays: String(p.workingDays),
      taxYear: p.taxYear,
      nation: p.nation,
      umbrellaMarginWeekly: p.umbrellaMarginWeekly.toFixed(2),
      applyLevy: p.applyLevy,
      ltdExpensesAnnual: p.ltdExpensesAnnual.toFixed(2),
      directorSalary: String(p.directorSalary),
      employmentAllowance: p.employmentAllowance,
      dividendCap: p.dividendCap
    };
  }

  function evalDateForTaxYear(taxYear) {
    return taxYear === '2025-26' ? '2025-10-01' : DESC.LAW_META.effectiveFrom;
  }

  function gbp(minorBig) {
    return Number(minorBig) / 100;
  }

  function evaluateOutputs(rawParams) {
    const params = normalizeParams(rawParams);
    const res = engine.evaluate(toEngineInput(params), {
      evaluationDate: evalDateForTaxYear(params.taxYear)
    });
    if (!res || !res.actionsAllowed || !res.snapshot) {
      throw new Error('uk-ir35-rate engine evaluation failed: ' + (res?.reason || 'unknown'));
    }
    return { params, outputs: res.snapshot.outputs };
  }

  function evalProgressiveTotal(amountMinor, bands, rateDenBig) {
    let prev = 0n;
    let numAcc = 0n;
    for (const band of bands) {
      if (amountMinor <= prev) break;
      const upper = band.upTo === null ? amountMinor : BigInt(band.upTo);
      const top = amountMinor < upper ? amountMinor : upper;
      numAcc += (top - prev) * BigInt(band.rateNum);
      if (band.upTo === null) break;
      prev = upper;
    }
    return CK.divRoundBigInt(numAcc, rateDenBig, 'HALF_UP');
  }

  function solveEquivalentInsideRate(targetNetTakeHome, rawParams) {
    const targetNum = Number(targetNetTakeHome);
    if (!Number.isFinite(targetNum) || targetNum <= 0) return 0;
    const p = normalizeParams(rawParams);
    const targetMinor = BigInt(Math.round(targetNum * 100));
    if (targetMinor <= 0n) return 0;
    const invBands = p.nation === 'scotland'
      ? (p.taxYear === '2025-26' ? P.invScotBands2025 : P.invScotBands2026)
      : P.invRukBands;
    const eqGrossSal = evalProgressiveTotal(targetMinor, invBands, BigInt(P.invDen));
    const fundBands = p.applyLevy ? P.salToFundLevy : P.salToFundNoLevy;
    const eqAvailFund = evalProgressiveTotal(eqGrossSal, fundBands, 10000n);
    const marginMinor = BigInt(Math.round(p.umbrellaMarginWeekly * 100));
    const fullMargin = CK.divRoundBigInt(marginMinor * BigInt(p.workingDays), 5n, 'HALF_UP');
    const eqBilling = eqAvailFund + fullMargin;
    return gbp(CK.divRoundBigInt(eqBilling, BigInt(p.workingDays), 'HALF_UP'));
  }

  function buildComparison(params, o) {
    const grossBilling = gbp(o.grossBilling);
    const insideNet = gbp(o.insideNetTakeHome);
    const outsideNet = gbp(o.outsideNetTakeHome);
    const outsideProfit = gbp(o.outsideCompanyProfit);
    const outsideCorpTax = gbp(o.outsideCorpTax);
    const inside = {
      grossBilling,
      umbrellaMargin: gbp(o.insideUmbrellaMargin),
      employerNi: gbp(o.insideEmployerNi),
      apprenticeshipLevy: gbp(o.insideLevy),
      employerCosts: gbp(o.insideEmployerCosts),
      grossSalary: gbp(o.insideGrossSalary),
      personalAllowance: gbp(o.insidePA),
      incomeTax: gbp(o.insideIncomeTax),
      employeeNi: gbp(o.insideEmployeeNi),
      personalTaxes: gbp(o.insidePersonalTaxes),
      netTakeHome: insideNet,
      netDaily: insideNet / params.workingDays,
      netMonthly: insideNet / 12,
      retentionPct: grossBilling > 0 ? (insideNet / grossBilling) * 100 : 0
    };
    const outside = {
      grossBilling,
      expenses: gbp(o.outsideExpenses),
      directorSalary: gbp(o.outsideDirectorSalary),
      employerNiSalary: gbp(o.outsideEmployerNiSalary),
      companyProfit: outsideProfit,
      corpTax: outsideCorpTax,
      corpTaxRatePct: outsideProfit > 0 ? (outsideCorpTax / outsideProfit) * 100 : 0,
      distributableProfit: gbp(o.outsideDistributableProfit),
      dividendsDrawn: gbp(o.outsideDividendsDrawn),
      retainedProfit: gbp(o.outsideRetainedProfit),
      totalPersonalIncome: gbp(o.outsideTotalPersonalIncome),
      personalAllowance: gbp(o.outsidePA),
      incomeTaxSalary: gbp(o.outsideIncomeTaxSalary),
      employeeNiSalary: gbp(o.outsideEmployeeNiSalary),
      dividendTax: gbp(o.outsideDividendTax),
      totalPersonalTax: gbp(o.outsideTotalPersonalTax),
      netTakeHome: outsideNet,
      netDaily: outsideNet / params.workingDays,
      netMonthly: outsideNet / 12,
      retentionPct: grossBilling > 0 ? (outsideNet / grossBilling) * 100 : 0
    };
    return {
      params,
      inside,
      outside,
      diffAnnual: gbp(o.diffAnnual),
      diffDaily: outside.netDaily - inside.netDaily,
      betterMode: o.betterMode,
      equivalentInsideDayRate: gbp(o.equivInsideDayRate),
      equivalentInsideAnnual: gbp(o.equivInsideAnnual)
    };
  }

  function calculateInside(rawParams) {
    const { params, outputs } = evaluateOutputs(rawParams);
    return buildComparison(params, outputs).inside;
  }

  function calculateOutside(rawParams) {
    const { params, outputs } = evaluateOutputs(rawParams);
    return buildComparison(params, outputs).outside;
  }

  function calculateComparison(rawParams) {
    const { params, outputs } = evaluateOutputs(rawParams);
    return buildComparison(params, outputs);
  }

  function evaluate(input, options) {
    return engine.evaluate(input, options);
  }

  return Object.freeze({
    TAX_YEARS,
    LAW_META,
    DEFAULT_PARAMS,
    normalizeParams,
    calculateInside,
    calculateOutside,
    solveEquivalentInsideRate,
    calculateComparison,
    evaluate
  });
});
