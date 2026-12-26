'use strict';

const TAX_YEARS = {
  '2026-27': {
    label: '2026/27',
    personalAllowance: 12570,
    taperStart: 100000,
    basicBandWidth: 37700,
    additionalThreshold: 125140,
    niPrimaryThreshold: 12570,
    niUpperLimit: 50270,
    niEmployeeMain: 0.08,
    niEmployeeUpper: 0.02,
    niSecondaryThreshold: 5000,
    niEmployerRate: 0.15,
    apprenticeshipLevyRate: 0.005,
    dividendAllowance: 500,
    dividendRates: { basic: 0.1075, higher: 0.3575, additional: 0.3935 },
    corpSmallRate: 0.19,
    corpSmallLimit: 50000,
    corpMainRate: 0.25,
    corpMainLimit: 250000,
    corpMarginalFraction: 3 / 200,
    rukBands: [
      { limit: 37700, rate: 0.20 },
      { limit: 125140, rate: 0.40 },
      { limit: Infinity, rate: 0.45 }
    ],
    scotlandBands: [
      { limit: 3967, rate: 0.19 },
      { limit: 16956, rate: 0.20 },
      { limit: 31092, rate: 0.21 },
      { limit: 62430, rate: 0.42 },
      { limit: 125140, rate: 0.45 },
      { limit: Infinity, rate: 0.48 }
    ]
  },
  '2025-26': {
    label: '2025/26',
    personalAllowance: 12570,
    taperStart: 100000,
    basicBandWidth: 37700,
    additionalThreshold: 125140,
    niPrimaryThreshold: 12570,
    niUpperLimit: 50270,
    niEmployeeMain: 0.08,
    niEmployeeUpper: 0.02,
    niSecondaryThreshold: 5000,
    niEmployerRate: 0.15,
    apprenticeshipLevyRate: 0.005,
    dividendAllowance: 500,
    dividendRates: { basic: 0.0875, higher: 0.3375, additional: 0.3935 },
    corpSmallRate: 0.19,
    corpSmallLimit: 50000,
    corpMainRate: 0.25,
    corpMainLimit: 250000,
    corpMarginalFraction: 3 / 200,
    rukBands: [
      { limit: 37700, rate: 0.20 },
      { limit: 125140, rate: 0.40 },
      { limit: Infinity, rate: 0.45 }
    ],
    scotlandBands: [
      { limit: 2827, rate: 0.19 },
      { limit: 14921, rate: 0.20 },
      { limit: 31092, rate: 0.21 },
      { limit: 62430, rate: 0.42 },
      { limit: 125140, rate: 0.45 },
      { limit: Infinity, rate: 0.48 }
    ]
  }
};

const DEFAULT_PARAMS = {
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
};

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeParams(raw = {}) {
  return {
    dayRate: clampNumber(raw.dayRate, 50, 10000, DEFAULT_PARAMS.dayRate),
    workingDays: Math.round(clampNumber(raw.workingDays, 1, 365, DEFAULT_PARAMS.workingDays)),
    taxYear: Object.hasOwn(TAX_YEARS, raw.taxYear) ? raw.taxYear : DEFAULT_PARAMS.taxYear,
    nation: raw.nation === 'scotland' ? 'scotland' : 'ruk',
    umbrellaMarginWeekly: clampNumber(raw.umbrellaMarginWeekly, 0, 500, DEFAULT_PARAMS.umbrellaMarginWeekly),
    applyLevy: raw.applyLevy === undefined ? DEFAULT_PARAMS.applyLevy : Boolean(raw.applyLevy),
    ltdExpensesAnnual: clampNumber(raw.ltdExpensesAnnual, 0, 200000, DEFAULT_PARAMS.ltdExpensesAnnual),
    directorSalary: Number(raw.directorSalary) === 5000 ? 5000 : 12570,
    employmentAllowance: Boolean(raw.employmentAllowance),
    dividendCap: ['all', 'basic', '100k'].includes(raw.dividendCap) ? raw.dividendCap : 'all'
  };
}

function computePersonalAllowance(totalIncome, rules) {
  if (totalIncome <= rules.taperStart) return rules.personalAllowance;
  const reduction = (totalIncome - rules.taperStart) / 2;
  return Math.max(0, rules.personalAllowance - reduction);
}

function computeNonDividendTax(taxableIncome, bands) {
  if (taxableIncome <= 0) return 0;
  let tax = 0;
  let prev = 0;
  for (const band of bands) {
    if (taxableIncome <= prev) break;
    const slice = Math.min(taxableIncome, band.limit) - prev;
    if (slice > 0) tax += slice * band.rate;
    prev = band.limit;
  }
  return tax;
}

function computeEmployeeNi(salary, rules) {
  if (salary <= rules.niPrimaryThreshold) return 0;
  const mainSlice = Math.min(salary, rules.niUpperLimit) - rules.niPrimaryThreshold;
  const upperSlice = Math.max(0, salary - rules.niUpperLimit);
  return mainSlice * rules.niEmployeeMain + upperSlice * rules.niEmployeeUpper;
}

function computeDividendTax(nonDividendTaxable, dividendTaxable, rules) {
  if (dividendTaxable <= 0) return 0;
  let allowanceLeft = rules.dividendAllowance;
  let tax = 0;
  const divBands = [
    { limit: rules.basicBandWidth, rate: rules.dividendRates.basic },
    { limit: rules.additionalThreshold, rate: rules.dividendRates.higher },
    { limit: Infinity, rate: rules.dividendRates.additional }
  ];
  let cursor = nonDividendTaxable;
  const end = nonDividendTaxable + dividendTaxable;
  for (const band of divBands) {
    if (cursor >= end) break;
    if (cursor >= band.limit) continue;
    const slice = Math.min(end, band.limit) - cursor;
    const taxFree = Math.min(slice, allowanceLeft);
    allowanceLeft -= taxFree;
    tax += (slice - taxFree) * band.rate;
    cursor += slice;
  }
  return tax;
}

function computeCorporationTax(profit, rules) {
  if (profit <= 0) return 0;
  if (profit <= rules.corpSmallLimit) return profit * rules.corpSmallRate;
  if (profit >= rules.corpMainLimit) return profit * rules.corpMainRate;
  const mainTax = profit * rules.corpMainRate;
  const relief = (rules.corpMainLimit - profit) * rules.corpMarginalFraction;
  return Math.max(0, mainTax - relief);
}

function calculateInside(rawParams) {
  const p = normalizeParams(rawParams);
  const rules = TAX_YEARS[p.taxYear];
  const grossBilling = p.dayRate * p.workingDays;
  const weeks = p.workingDays / 5;
  const umbrellaMargin = Math.min(grossBilling, p.umbrellaMarginWeekly * weeks);
  const availableFund = Math.max(0, grossBilling - umbrellaMargin);
  const levyRate = p.applyLevy ? rules.apprenticeshipLevyRate : 0;
  const threshold = rules.niSecondaryThreshold;
  const thresholdFund = threshold * (1 + levyRate);
  const grossSalary = availableFund <= thresholdFund
    ? availableFund / (1 + levyRate)
    : (availableFund + rules.niEmployerRate * threshold) / (1 + rules.niEmployerRate + levyRate);
  const employerNi = Math.max(0, grossSalary - threshold) * rules.niEmployerRate;
  const apprenticeshipLevy = grossSalary * levyRate;
  const personalAllowance = computePersonalAllowance(grossSalary, rules);
  const taxableSalary = Math.max(0, grossSalary - personalAllowance);
  const bands = p.nation === 'scotland' ? rules.scotlandBands : rules.rukBands;
  const incomeTax = computeNonDividendTax(taxableSalary, bands);
  const employeeNi = computeEmployeeNi(grossSalary, rules);
  const netTakeHome = Math.max(0, grossSalary - incomeTax - employeeNi);
  return {
    grossBilling,
    umbrellaMargin,
    employerNi,
    apprenticeshipLevy,
    employerCosts: employerNi + apprenticeshipLevy,
    grossSalary,
    personalAllowance,
    incomeTax,
    employeeNi,
    personalTaxes: incomeTax + employeeNi,
    netTakeHome,
    netDaily: netTakeHome / p.workingDays,
    netMonthly: netTakeHome / 12,
    retentionPct: grossBilling > 0 ? (netTakeHome / grossBilling) * 100 : 0
  };
}

function calculateOutside(rawParams) {
  const p = normalizeParams(rawParams);
  const rules = TAX_YEARS[p.taxYear];
  const grossBilling = p.dayRate * p.workingDays;
  const expenses = Math.min(grossBilling, p.ltdExpensesAnnual);
  const postExpense = Math.max(0, grossBilling - expenses);

  let directorSalary = Math.min(postExpense, p.directorSalary);
  let employerNiSalary = p.employmentAllowance
    ? 0
    : Math.max(0, directorSalary - rules.niSecondaryThreshold) * rules.niEmployerRate;

  // Ensure salary + employer NI never exceed available post-expense company revenue.
  if (directorSalary + employerNiSalary > postExpense) {
    if (p.employmentAllowance || postExpense <= rules.niSecondaryThreshold) {
      directorSalary = postExpense;
      employerNiSalary = 0;
    } else {
      directorSalary = (postExpense + rules.niEmployerRate * rules.niSecondaryThreshold) / (1 + rules.niEmployerRate);
      employerNiSalary = Math.max(0, directorSalary - rules.niSecondaryThreshold) * rules.niEmployerRate;
    }
  }

  const companyProfit = Math.max(0, postExpense - directorSalary - employerNiSalary);
  const corpTax = computeCorporationTax(companyProfit, rules);
  const distributableProfit = Math.max(0, companyProfit - corpTax);

  let dividendsDrawn = distributableProfit;
  if (p.dividendCap === 'basic') {
    dividendsDrawn = Math.min(distributableProfit, Math.max(0, rules.niUpperLimit - directorSalary));
  } else if (p.dividendCap === '100k') {
    dividendsDrawn = Math.min(distributableProfit, Math.max(0, rules.taperStart - directorSalary));
  }
  const retainedProfit = Math.max(0, distributableProfit - dividendsDrawn);

  const totalPersonalIncome = directorSalary + dividendsDrawn;
  const personalAllowance = computePersonalAllowance(totalPersonalIncome, rules);
  const nonDividendTaxable = Math.max(0, directorSalary - personalAllowance);
  const unusedAllowance = Math.max(0, personalAllowance - directorSalary);
  const dividendTaxable = Math.max(0, dividendsDrawn - unusedAllowance);

  const bands = p.nation === 'scotland' ? rules.scotlandBands : rules.rukBands;
  const incomeTaxSalary = computeNonDividendTax(nonDividendTaxable, bands);
  const employeeNiSalary = computeEmployeeNi(directorSalary, rules);
  const dividendTax = computeDividendTax(nonDividendTaxable, dividendTaxable, rules);
  const totalPersonalTax = incomeTaxSalary + employeeNiSalary + dividendTax;
  const netTakeHome = Math.max(0, totalPersonalIncome - totalPersonalTax);

  return {
    grossBilling,
    expenses,
    directorSalary,
    employerNiSalary,
    companyProfit,
    corpTax,
    corpTaxRatePct: companyProfit > 0 ? (corpTax / companyProfit) * 100 : 0,
    distributableProfit,
    dividendsDrawn,
    retainedProfit,
    totalPersonalIncome,
    personalAllowance,
    incomeTaxSalary,
    employeeNiSalary,
    dividendTax,
    totalPersonalTax,
    netTakeHome,
    netDaily: netTakeHome / p.workingDays,
    netMonthly: netTakeHome / 12,
    retentionPct: grossBilling > 0 ? (netTakeHome / grossBilling) * 100 : 0
  };
}

function solveEquivalentInsideRate(targetNetTakeHome, rawParams) {
  if (targetNetTakeHome <= 0) return 0;
  const p = normalizeParams(rawParams);
  let lo = 0;
  let hi = Math.max(5000, p.dayRate * 3);
  while (calculateInside({ ...p, dayRate: hi }).netTakeHome < targetNetTakeHome && hi < 50000) {
    hi *= 2;
  }
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    const net = calculateInside({ ...p, dayRate: mid }).netTakeHome;
    if (net < targetNetTakeHome) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function calculateComparison(rawParams) {
  const params = normalizeParams(rawParams);
  const inside = calculateInside(params);
  const outside = calculateOutside(params);
  const diffAnnual = outside.netTakeHome - inside.netTakeHome;
  const diffDaily = outside.netDaily - inside.netDaily;
  const betterMode = Math.abs(diffAnnual) < 1 ? 'equal' : diffAnnual > 0 ? 'outside' : 'inside';
  const equivalentInsideDayRate = solveEquivalentInsideRate(outside.netTakeHome, params);
  return {
    params,
    inside,
    outside,
    diffAnnual,
    diffDaily,
    betterMode,
    equivalentInsideDayRate,
    equivalentInsideAnnual: equivalentInsideDayRate * params.workingDays
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_YEARS,
    DEFAULT_PARAMS,
    normalizeParams,
    calculateInside,
    calculateOutside,
    solveEquivalentInsideRate,
    calculateComparison
  };
}
