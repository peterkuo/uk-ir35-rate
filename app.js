'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'uk-ir35-rate.state.v1';
const SCHEMA_VERSION = 1;
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function showToast(message, durationMs = 1800, undoHandler = null) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.replaceChildren();
  toast.classList.remove('interactive');
  const textNode = document.createElement('span');
  textNode.textContent = String(message ?? '');
  toast.append(textNode);
  if (typeof undoHandler === 'function') {
    toast.classList.add('interactive');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo';
    btn.textContent = 'Undo';
    btn.onclick = () => {
      clearTimeout(toastTimer);
      hideToast();
      undoHandler();
    };
    toast.append(btn);
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show', 'interactive');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

window.addEventListener('error', () => {
  showToast('Something went wrong. Tap Reset defaults if needed.', 3500);
});
window.addEventListener('unhandledrejection', () => {
  showToast('An unexpected action failed safely.', 3000);
});

function renderHeaderVersion() {
  const node = el('version');
  if (!node) return;
  node.replaceChildren();
  const rel = typeof RELEASE === 'string' ? RELEASE : 'v001';
  const verText = document.createTextNode(rel + ' · Beta ');
  const by = document.createElement('span');
  by.className = 'byline';
  by.textContent = 'by TaiOne';
  node.append(verText, by);
}

function applyLocale() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  for (const id of ['help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'uk-ir35-rate', v: ver, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function loadState() {
  let base = { ...DEFAULT_PARAMS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.schemaVersion === SCHEMA_VERSION && parsed.params) {
        base = normalizeParams(parsed.params);
      }
    }
  } catch {}
  return applyHashParams(base);
}

function applyHashParams(base) {
  const hash = (location.hash || '').replace(/^#/, '');
  if (!hash) return base;
  const sp = new URLSearchParams(hash);
  const next = { ...base };
  if (sp.has('rate')) next.dayRate = sp.get('rate');
  if (sp.has('days')) next.workingDays = sp.get('days');
  if (sp.has('year')) next.taxYear = sp.get('year');
  if (sp.has('nation')) next.nation = sp.get('nation');
  if (sp.has('margin')) next.umbrellaMarginWeekly = sp.get('margin');
  if (sp.has('levy')) next.applyLevy = sp.get('levy') !== '0';
  if (sp.has('exp')) next.ltdExpensesAnnual = sp.get('exp');
  if (sp.has('sal')) next.directorSalary = sp.get('sal');
  if (sp.has('ea')) next.employmentAllowance = sp.get('ea') === '1';
  if (sp.has('cap')) next.dividendCap = sp.get('cap');
  return normalizeParams(next);
}

function saveState(params) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, params }));
  } catch {}
}

function buildShareHash(p) {
  const sp = new URLSearchParams();
  sp.set('rate', String(p.dayRate));
  sp.set('days', String(p.workingDays));
  if (p.taxYear !== DEFAULT_PARAMS.taxYear) sp.set('year', p.taxYear);
  if (p.nation !== DEFAULT_PARAMS.nation) sp.set('nation', p.nation);
  if (p.umbrellaMarginWeekly !== DEFAULT_PARAMS.umbrellaMarginWeekly) sp.set('margin', String(p.umbrellaMarginWeekly));
  if (p.applyLevy !== DEFAULT_PARAMS.applyLevy) sp.set('levy', p.applyLevy ? '1' : '0');
  if (p.ltdExpensesAnnual !== DEFAULT_PARAMS.ltdExpensesAnnual) sp.set('exp', String(p.ltdExpensesAnnual));
  if (p.directorSalary !== DEFAULT_PARAMS.directorSalary) sp.set('sal', String(p.directorSalary));
  if (p.employmentAllowance !== DEFAULT_PARAMS.employmentAllowance) sp.set('ea', p.employmentAllowance ? '1' : '0');
  if (p.dividendCap !== DEFAULT_PARAMS.dividendCap) sp.set('cap', p.dividendCap);
  return '#' + sp.toString();
}

const gbp0 = n => '£' + Math.round(n).toLocaleString('en-GB');
const gbp2 = n => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct1 = n => n.toFixed(1) + '%';

let state = loadState();
let lastResult = null;

function syncInputsFromState() {
  el('dayRate').value = String(state.dayRate);
  el('workingDays').value = String(state.workingDays);
  el('taxYear').value = state.taxYear;
  el('nation').value = state.nation;
  el('umbrellaMargin').value = String(state.umbrellaMarginWeekly);
  el('applyLevy').checked = state.applyLevy;
  el('ltdExpenses').value = String(state.ltdExpensesAnnual);
  el('directorSalary').value = String(state.directorSalary);
  el('employmentAllowance').checked = state.employmentAllowance;
  el('dividendCap').value = state.dividendCap;
}

function renderBreakdown(res) {
  const { inside, outside } = res;
  const rows = [
    ['Gross contract billing', gbp0(inside.grossBilling), gbp0(outside.grossBilling), false],
    ['Umbrella margin / Ltd costs', '−' + gbp0(inside.umbrellaMargin), '−' + gbp0(outside.expenses), false],
    ['Employer NI & Apprenticeship Levy', '−' + gbp0(inside.employerCosts), '−' + gbp0(outside.employerNiSalary), false],
    ['Corporation Tax', '—', '−' + gbp0(outside.corpTax), false],
    ['Personal gross (salary + dividends)', gbp0(inside.grossSalary), gbp0(outside.totalPersonalIncome), false],
    ['Income Tax / Dividend Tax', '−' + gbp0(inside.incomeTax), '−' + gbp0(outside.incomeTaxSalary + outside.dividendTax), false],
    ['Employee NI', '−' + gbp0(inside.employeeNi), '−' + gbp0(outside.employeeNiSalary), false],
    ['Net take-home (annual)', gbp0(inside.netTakeHome), gbp0(outside.netTakeHome), true],
    ['Net take-home (per day)', gbp2(inside.netDaily), gbp2(outside.netDaily), true]
  ];
  const tbody = el('breakdownBody');
  tbody.replaceChildren();
  for (const [label, inVal, outVal, isTotal] of rows) {
    const tr = document.createElement('tr');
    if (isTotal) tr.className = 'row-total';
    const tdLabel = document.createElement('td');
    tdLabel.textContent = label;
    const tdIn = document.createElement('td');
    tdIn.textContent = inVal;
    const tdOut = document.createElement('td');
    tdOut.textContent = outVal;
    tr.append(tdLabel, tdIn, tdOut);
    tbody.append(tr);
  }
}

function setBars(prefix, net, tax, emp, gross) {
  const safeGross = gross > 0 ? gross : 1;
  const n = Math.max(0, Math.min(100, (net / safeGross) * 100));
  const t = Math.max(0, Math.min(100 - n, (tax / safeGross) * 100));
  const e = Math.max(0, 100 - n - t);
  el(prefix + 'BarNet').style.width = n.toFixed(1) + '%';
  el(prefix + 'BarTax').style.width = t.toFixed(1) + '%';
  el(prefix + 'BarEmp').style.width = e.toFixed(1) + '%';
}

function render() {
  const res = calculateComparison(state);
  lastResult = res;
  const { params, inside, outside } = res;
  const nationLabel = params.nation === 'scotland' ? 'Scotland' : 'England, Wales & NI';
  const yearLabel = TAX_YEARS[params.taxYear].label;

  el('contextSummary').textContent = `GB · ${yearLabel} · ${nationLabel} · ${gbp0(params.umbrellaMarginWeekly)}/wk umbrella`;
  const weeks = (params.workingDays / 5).toFixed(params.workingDays % 5 === 0 ? 0 : 1);
  el('weeksHint').textContent = `${weeks} five-day equivalent weeks · ${gbp0(inside.grossBilling)} gross`;

  for (const btn of document.querySelectorAll('.preset-btn')) {
    btn.classList.toggle('active', Number(btn.dataset.rate) === params.dayRate);
  }

  el('insideDaily').textContent = gbp0(inside.netDaily);
  el('insideSub').textContent = `${gbp0(inside.netTakeHome)}/yr · ${gbp0(inside.netMonthly)}/mo · ${pct1(inside.retentionPct)}`;
  setBars('inside', inside.netTakeHome, inside.personalTaxes, inside.umbrellaMargin + inside.employerCosts, inside.grossBilling);

  el('outsideDaily').textContent = gbp0(outside.netDaily);
  el('outsideSub').textContent = `${gbp0(outside.netTakeHome)}/yr · ${gbp0(outside.netMonthly)}/mo · ${pct1(outside.retentionPct)}`;
  const retainedEl = el('outsideRetained');
  if (outside.retainedProfit > 1) {
    retainedEl.hidden = false;
    retainedEl.textContent = `+ ${gbp0(outside.retainedProfit)} retained in Ltd`;
  } else {
    retainedEl.hidden = true;
    retainedEl.textContent = '';
  }
  const outsideOtherCosts = outside.expenses + outside.employerNiSalary + outside.retainedProfit;
  const outsideTaxes = outside.corpTax + outside.totalPersonalTax;
  setBars('outside', outside.netTakeHome, outsideTaxes, outsideOtherCosts, outside.grossBilling);

  el('insideCard').classList.toggle('winner', res.betterMode === 'inside');
  el('outsideCard').classList.toggle('winner', res.betterMode === 'outside');

  const gapEl = el('gapHeadline');
  gapEl.replaceChildren();
  if (res.betterMode === 'equal') {
    gapEl.textContent = 'Inside and Outside IR35 deliver virtually identical take-home pay';
  } else {
    const label = res.betterMode === 'outside' ? 'Outside' : 'Inside';
    const dDay = res.betterMode === 'outside' ? res.diffDaily : -res.diffDaily;
    const dYr = res.betterMode === 'outside' ? res.diffAnnual : -res.diffAnnual;
    gapEl.append(`${label} pays +${gbp2(dDay)}/day more `);
    const yrSpan = document.createElement('span');
    yrSpan.className = 'nowrap';
    yrSpan.textContent = `(+${gbp0(dYr)}/yr)`;
    gapEl.append(yrSpan);
  }

  const equivNode = el('equivHeadline');
  equivNode.replaceChildren();
  equivNode.append('Equivalent Inside day rate needed to match Outside: ');
  const strong = document.createElement('strong');
  strong.textContent = gbp0(res.equivalentInsideDayRate) + '/day';
  equivNode.append(strong);
  if (outside.retainedProfit > 1) {
    equivNode.append(' (excluding retained Ltd cash)');
  }

  renderBreakdown(res);
  saveState(params);
}

function updateField(patch) {
  state = normalizeParams({ ...state, ...patch });
  render();
}

el('dayRate').oninput = e => updateField({ dayRate: e.target.value });
el('dayRate').onblur = () => { el('dayRate').value = String(state.dayRate); };
el('workingDays').oninput = e => updateField({ workingDays: e.target.value });
el('workingDays').onblur = () => { el('workingDays').value = String(state.workingDays); };

el('rateDown').onclick = () => {
  state = normalizeParams({ ...state, dayRate: state.dayRate - 25 });
  el('dayRate').value = String(state.dayRate);
  render();
};
el('rateUp').onclick = () => {
  state = normalizeParams({ ...state, dayRate: state.dayRate + 25 });
  el('dayRate').value = String(state.dayRate);
  render();
};
for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => {
    state = normalizeParams({ ...state, dayRate: Number(btn.dataset.rate) });
    el('dayRate').value = String(state.dayRate);
    render();
  };
}

el('taxYear').onchange = e => updateField({ taxYear: e.target.value });
el('nation').onchange = e => updateField({ nation: e.target.value });
el('umbrellaMargin').oninput = e => updateField({ umbrellaMarginWeekly: e.target.value });
el('umbrellaMargin').onblur = () => { el('umbrellaMargin').value = String(state.umbrellaMarginWeekly); };
el('ltdExpenses').oninput = e => updateField({ ltdExpensesAnnual: e.target.value });
el('ltdExpenses').onblur = () => { el('ltdExpenses').value = String(state.ltdExpensesAnnual); };
el('directorSalary').onchange = e => updateField({ directorSalary: Number(e.target.value) });
el('dividendCap').onchange = e => updateField({ dividendCap: e.target.value });
el('applyLevy').onchange = e => updateField({ applyLevy: e.target.checked });
el('employmentAllowance').onchange = e => updateField({ employmentAllowance: e.target.checked });

function openHelpDialog(focusSettings = false) {
  if (!dialog.open) dialog.showModal();
  if (focusSettings) el('taxYear')?.focus({ preventScroll: false });
}
el('help').onclick = () => openHelpDialog(false);
el('openSettings').onclick = () => openHelpDialog(true);
el('close').onclick = () => dialog.close();
dialog.addEventListener('keydown', e => {
  if (e.key === 'Escape' && dialog.open) dialog.close();
});
document.addEventListener('keydown', e => {
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey &&
      !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    openHelpDialog(false);
  }
});

async function copyTextSafe(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function buildShareUrl() {
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/uk-ir35-rate/'
    : location.origin + location.pathname;
  return base + buildShareHash(state);
}

el('share').onclick = async () => {
  const res = lastResult || calculateComparison(state);
  const { params, inside, outside } = res;
  const shareUrl = buildShareUrl();
  const nationLabel = params.nation === 'scotland' ? 'Scotland' : 'England/Wales/NI';
  const summary = [
    `UK IR35 Rate (${TAX_YEARS[params.taxYear].label}, ${nationLabel})`,
    `Rate: ${gbp0(params.dayRate)}/day × ${params.workingDays} days (${gbp0(inside.grossBilling)} gross)`,
    `Inside IR35 (Umbrella): ${gbp2(inside.netDaily)}/day (${gbp0(inside.netTakeHome)}/yr, ${pct1(inside.retentionPct)})`,
    `Outside IR35 (Ltd): ${gbp2(outside.netDaily)}/day (${gbp0(outside.netTakeHome)}/yr, ${pct1(outside.retentionPct)})`,
    `Equivalent Inside rate: ${gbp0(res.equivalentInsideDayRate)}/day`,
    shareUrl
  ].join('\n');

  if (navigator.share) {
    try {
      await navigator.share({ title: 'UK IR35 Rate Comparison', text: summary, url: shareUrl });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  const copied = await copyTextSafe(summary);
  showToast(copied ? 'Summary & link copied' : 'Copy unavailable in this browser');
};

el('copyLink').onclick = async () => {
  const copied = await copyTextSafe(buildShareUrl());
  showToast(copied ? 'Settings link copied' : 'Copy unavailable in this browser');
};

el('reset').onclick = () => {
  const snapshot = { ...state };
  state = { ...DEFAULT_PARAMS };
  if (location.protocol !== 'file:' && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  syncInputsFromState();
  render();
  showToast('Defaults restored', 4500, () => {
    state = normalizeParams(snapshot);
    syncInputsFromState();
    render();
    showToast('Previous figures restored');
  });
};

window.addEventListener('hashchange', () => {
  state = applyHashParams(state);
  syncInputsFromState();
  render();
});

renderHeaderVersion();
applyLocale();
syncInputsFromState();
render();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const copied = await copyTextSafe(u);
    showToast(copied ? 'App link copied' : 'Copy unavailable in this browser');
  });
})();

// Keep invalid drafts out of the saved calculation.
(() => {
  if (typeof document === 'undefined') return;
  const rules = [
    { el: document.getElementById('dayRate'), msg: '⚠ £50–£10,000 day rate', test: v => { const n = Number(v); return v !== '' && Number.isFinite(n) && n >= 50 && n <= 10000; } },
    { el: document.getElementById('workingDays'), msg: '⚠ 1–365 working days', test: v => { const n = Number(v); return v !== '' && Number.isInteger(n) && n >= 1 && n <= 365; } },
    { el: document.getElementById('umbrellaMargin'), msg: '⚠ £0–£500 weekly margin', test: v => { const n = Number(v); return v !== '' && Number.isFinite(n) && n >= 0 && n <= 500; } },
    { el: document.getElementById('ltdExpenses'), msg: '⚠ £0–£200,000 annual costs', test: v => { const n = Number(v); return v !== '' && Number.isFinite(n) && n >= 0 && n <= 200000; } }
  ].filter(r => r.el);
  const byEl = new Map(rules.map(r => [r.el, r]));
  const results = document.querySelectorAll('.cards-grid,.gap-card,.breakdown-card,#weeksHint');
  const buttons = document.querySelectorAll('#share,#copyLink');
  const drafts = new Map();
  const paused = new Map();
  function refresh() {
    const invalid = drafts.size > 0;
    results.forEach(node => node.classList.toggle('pending-input', invalid));
    for (const button of buttons) {
      if (invalid) {
        if (!paused.has(button)) paused.set(button, button.disabled);
        button.disabled = true;
      } else if (paused.has(button)) {
        button.disabled = paused.get(button);
        paused.delete(button);
      }
    }
    for (const rule of rules) {
      const input = rule.el;
      const id = input.id + 'DraftError';
      if (!drafts.has(input)) {
        document.getElementById(id)?.remove();
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-errormessage');
        continue;
      }
      if (input.value !== drafts.get(input)) input.value = drafts.get(input);
      if (document.getElementById(id)) continue;
      const note = document.createElement('small');
      note.id = id;
      note.className = 'draft-error';
      note.setAttribute('role', 'alert');
      note.textContent = rule.msg;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-errormessage', id);
      const anchor = input.closest('.stepper-row') || input.parentElement;
      anchor.insertAdjacentElement('afterend', note);
    }
  }
  function validate(event) {
    const input = event.target;
    const rule = byEl.get(input);
    if (!rule) {
      if (drafts.size) queueMicrotask(refresh);
      return;
    }
    const raw = input.value.trim();
    if (rule.test(raw)) {
      drafts.delete(input);
    } else {
      drafts.set(input, input.value);
      event.stopImmediatePropagation();
    }
    refresh();
  }
  for (const type of ['input', 'change']) document.addEventListener(type, validate, true);
  document.addEventListener('blur', event => {
    if (drafts.has(event.target)) event.stopImmediatePropagation();
  }, true);
  document.addEventListener('click', event => {
    if (!drafts.size) return;
    if (event.target.closest('button[id*="reset" i],button[id*="sample" i],.preset-btn,#rateDown,#rateUp')) drafts.clear();
    queueMicrotask(refresh);
  }, true);
})();
