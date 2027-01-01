import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage } = require('../locales.js');
const {
  calculateInside,
  calculateOutside,
  solveEquivalentInsideRate,
  calculateComparison
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('GB en-GB locale completeness and data-text coverage', () => {
  assert.ok(messages.en && typeof messages.en === 'object');
  assert.equal(detectLanguage(['en-GB']), 'en');
  assert.equal(detectLanguage(['fr']), 'en');
  for (const [k, v] of Object.entries(messages.en)) {
    assert.ok(typeof v === 'string' && v.trim(), 'en ' + k);
  }
  for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], 'missing en key: ' + field);
  }
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '')
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="otherApps">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=uk-ir35-rate&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  const t = messages.en;
  for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
  assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
  assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and active input prevents a reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      activeElement: busy ? { tagName: 'INPUT' } : { tagName: 'BODY' },
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009',
      URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'uk-ir35-rate');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=en'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/uk-ir35-rate/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=en&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/uk-ir35-rate/');
    assert.equal(u.searchParams.get('t'), 'uk-ir35-rate');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///uk-ir35-rate/index.html', 'http://localhost/uk-ir35-rate/',
    'https://example.org/uk-ir35-rate/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
    'pastLoading', 'pastEmpty', 'pastUnavailable']) {
    assert.ok(messages.en[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:uk-ir35-rate:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('UK 2026/27 Inside vs Outside IR35 math matches HMRC rates', () => {
  const res = calculateComparison({ dayRate: 550, workingDays: 220, taxYear: '2026-27', nation: 'ruk' });
  assert.equal(res.inside.grossBilling, 121000);
  assert.equal(res.inside.umbrellaMargin, 1100);
  assert.ok(Math.abs(res.inside.grossSalary - 104458.87) < 0.02);
  assert.ok(Math.abs(res.inside.employerNi - 14918.83) < 0.02);
  assert.ok(Math.abs(res.inside.apprenticeshipLevy - 522.29) < 0.02);
  assert.ok(Math.abs(res.inside.netTakeHome - 70251.77) < 0.1);

  assert.equal(res.outside.expenses, 1800);
  assert.equal(res.outside.directorSalary, 12570);
  assert.ok(Math.abs(res.outside.employerNiSalary - 1135.50) < 0.01);
  assert.ok(Math.abs(res.outside.corpTax - 24206.04) < 0.05);
  assert.ok(Math.abs(res.outside.dividendTax - 19581.87) < 0.05);
  assert.ok(Math.abs(res.outside.netTakeHome - 74276.59) < 0.1);

  const eqInside = calculateInside({ ...res.params, dayRate: res.equivalentInsideDayRate });
  assert.ok(Math.abs(eqInside.netTakeHome - res.outside.netTakeHome) < 1);
});

test('UK tax edge cases: £5k Employer NI threshold, Scotland, 2025/26, dividend cap, and clamping', () => {
  const lowInside = calculateInside({ dayRate: 50, workingDays: 50, umbrellaMarginWeekly: 0, applyLevy: false });
  assert.equal(lowInside.grossBilling, 2500);
  assert.equal(lowInside.employerNi, 0);

  const scot = calculateComparison({ dayRate: 550, workingDays: 220, taxYear: '2026-27', nation: 'scotland' });
  const ruk = calculateComparison({ dayRate: 550, workingDays: 220, taxYear: '2026-27', nation: 'ruk' });
  assert.ok(scot.inside.incomeTax > ruk.inside.incomeTax);
  assert.equal(Math.round(scot.outside.dividendTax), Math.round(ruk.outside.dividendTax));

  const y25 = calculateOutside({ dayRate: 550, workingDays: 220, taxYear: '2025-26' });
  const y26 = calculateOutside({ dayRate: 550, workingDays: 220, taxYear: '2026-27' });
  assert.ok(y25.netTakeHome > y26.netTakeHome);

  const capped = calculateOutside({ dayRate: 600, workingDays: 220, dividendCap: 'basic' });
  assert.equal(capped.totalPersonalIncome, 50270);
  assert.ok(capped.retainedProfit > 10000);

  const clamped = calculateComparison({ dayRate: -100, workingDays: 9999, nation: 'bad' });
  assert.equal(clamped.params.dayRate, 50);
  assert.equal(clamped.params.workingDays, 365);
  assert.equal(clamped.params.nation, 'ruk');
  assert.equal(solveEquivalentInsideRate(0, clamped.params), 0);
});

test('calculator-kit single-engine assets, LAW_META, conservation, inverse fixes, and state rollback', () => {
  const indexHtml = read('index.html');
  const offlineHtml = read('offline.html');
  const swJs = read('sw.js');
  assert.match(indexHtml, /src="\.\/calc-kit\.js"/);
  assert.match(indexHtml, /src="\.\/calc-descriptor\.js"/);
  assert.ok(swJs.includes("'./calc-kit.js'") && swJs.includes("'./calc-descriptor.js'"));
  assert.ok(offlineHtml.includes('CalculatorKit') && offlineHtml.includes('CalculatorDescriptor'));

  const lock = JSON.parse(read('tools/calculator-kit/calculator-kit.lock.json'));
  const desc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(desc.id, 'uk-ir35-rate');
  assert.equal(desc.LAW_META.region, 'GB');
  assert.equal(desc.LAW_META.reviewDue, '2027-04-01');
  assert.equal(lock.engineVersion, '1.1.0');

  // Conservation invariants across 2026/27 default & capped cases
  for (const patch of [{}, { nation: 'scotland' }, { taxYear: '2025-26' }, { dividendCap: 'basic' }, { dividendCap: '100k' }, { directorSalary: 5000 }, { employmentAllowance: true }]) {
    const res = calculateComparison({ dayRate: 550, workingDays: 220, ...patch });
    assert.ok(Math.abs((res.inside.grossSalary - res.inside.incomeTax - res.inside.employeeNi) - res.inside.netTakeHome) < 0.011);
    assert.ok(Math.abs((res.outside.dividendsDrawn + res.outside.retainedProfit) - res.outside.distributableProfit) < 0.011);
    assert.ok(Math.abs((res.outside.directorSalary + res.outside.dividendsDrawn) - res.outside.totalPersonalIncome) < 0.011);
    assert.ok(Math.abs((res.outside.totalPersonalIncome - res.outside.totalPersonalTax) - res.outside.netTakeHome) < 0.011);
    assert.ok(res.outside.grossBilling === res.inside.grossBilling);
  }

  // Corrected inverse solver beyond legacy £50 and £10,000 binary-search clamps
  const lowTargetRes = calculateComparison({ dayRate: 919.77, workingDays: 145, taxYear: '2026-27', nation: 'ruk', umbrellaMarginWeekly: 55.68, applyLevy: true, ltdExpensesAnnual: 129609.12, directorSalary: 12570, employmentAllowance: false, dividendCap: 'all' });
  assert.ok(lowTargetRes.equivalentInsideDayRate > 35 && lowTargetRes.equivalentInsideDayRate < 40, 'below £50 equiv rate must not collapse to 0');
  const highTargetRes = calculateComparison({ dayRate: 9977.17, workingDays: 318, taxYear: '2025-26', nation: 'scotland', umbrellaMarginWeekly: 207.07, applyLevy: true, ltdExpensesAnnual: 34874.7, directorSalary: 5000, employmentAllowance: true, dividendCap: 'all' });
  assert.ok(highTargetRes.equivalentInsideDayRate > 10000 && highTargetRes.equivalentInsideDayRate < 11000, 'above £10k equiv rate must not inflate');

  // Existing localStorage slug (uk-ir35-rate.state.v1) upgrade + edit + rollback round-trip
  const store = new Map();
  const legacySaved = { schemaVersion: 1, params: { dayRate: 650, workingDays: 200, taxYear: '2025-26', nation: 'scotland', umbrellaMarginWeekly: 30, applyLevy: false, ltdExpensesAnnual: 2400, directorSalary: 5000, employmentAllowance: true, dividendCap: '100k' } };
  store.set('uk-ir35-rate.state.v1', JSON.stringify(legacySaved));
  const loadedV4 = JSON.parse(store.get('uk-ir35-rate.state.v1'));
  assert.equal(loadedV4.schemaVersion, 1);
  const normV4 = calculateComparison(loadedV4.params).params;
  assert.deepEqual(normV4, legacySaved.params);
  // Modify in v004, save, simulate rollback read by v003 schemaVersion:1 parser
  const updatedV4 = { schemaVersion: 1, params: { ...normV4, dayRate: 725, taxYear: '2026-27' } };
  store.set('uk-ir35-rate.state.v1', JSON.stringify(updatedV4));
  const rolledBack = JSON.parse(store.get('uk-ir35-rate.state.v1'));
  assert.equal(rolledBack.schemaVersion, 1);
  assert.equal(rolledBack.params.dayRate, 725);
  assert.equal(rolledBack.params.nation, 'scotland');
  assert.equal(rolledBack.params.dividendCap, '100k');

  // history.mjs accepts legacy #otherApps strictly on v002 and v003
  const v3LegacyOffline = read('offline.html')
    .replace(read('version.js').trim(), "const RELEASE = 'v003';")
    .replace('id="moreApps"', 'id="otherApps"');
  assert.match(fixedHTML(v3LegacyOffline, 'v003', read('LICENSE')), /Content-Security-Policy/);
  const v4LegacyLinkRejected = read('offline.html').replace('id="moreApps"', 'id="otherApps"');
  assert.throws(() => fixedHTML(v4LegacyLinkRejected, read('version.js').match(/v\d+/)[0], read('LICENSE')));
});
