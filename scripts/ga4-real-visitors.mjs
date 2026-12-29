#!/usr/bin/env node
// ga4-real-visitors.mjs — daily users per site with the Singapore collector traffic removed (boss 2026-11-30: report real visitors).
// "real" here = GA4 totalUsers whose country is not Singapore, minus users with our own check-browser signature (boss 2026-11-30). Today is left out (partial day). Prints the last N full days, weekly means, and 28-day sources.
// usage: node scripts/ga4-real-visitors.mjs [days, default 56]
import fs from 'node:fs';
import { 토큰받기 } from './ga4-report.mjs';
const days = Number(process.argv[2] || 56);
const byDay = Number((process.argv.find((a) => a.startsWith("--byday=")) || "").slice(8)) || 7;
const property = process.env.GA4_PROPERTY || '549135289';
const envText = fs.existsSync('C:/Users/User/Documents/GitHub/dataeconomics/.env') ? fs.readFileSync('C:/Users/User/Documents/GitHub/dataeconomics/.env', 'utf8') : '';
const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS || ((envText.match(/^GOOGLE_APPLICATION_CREDENTIALS[ \t]*=[ \t]*(.+)$/m) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
const token = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const sites = { 'klifemap.ai': 'KLifeMap', 'www.klifemap.ai': 'KLifeMap', 'seoulmarkets.com': 'SeoulMarkets', 'www.seoulmarkets.com': 'SeoulMarkets', '100yearmap.com': '100yearmap', 'www.100yearmap.com': '100yearmap' };
const notSG = { notExpression: { filter: { fieldName: 'country', stringFilter: { value: 'Singapore' } } } };
const run = async (dimensions, start, filter) => {
  const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    body: JSON.stringify({ dateRanges: [{ startDate: start + 'daysAgo', endDate: '1daysAgo' }], dimensions: dimensions.map((name) => ({ name })), metrics: [{ name: 'totalUsers' }], limit: 5000, ...(filter ? { dimensionFilter: filter } : {}) }) });
  const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300));
  return (j.rows || []).map((x) => [...x.dimensionValues.map((d) => d.value), Number(x.metricValues[0].value)]);
};
const runM = async (dimensions, start, filter) => { // engaged sessions instead of users
  const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify({ dateRanges: [{ startDate: start + 'daysAgo', endDate: '1daysAgo' }], dimensions: dimensions.map((name) => ({ name })), metrics: [{ name: 'engagedSessions' }], limit: 5000, dimensionFilter: filter }) });
  const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300)); return (j.rows || []).map((x) => [...x.dimensionValues.map((d) => d.value), Number(x.metricValues[0].value)]);
};
const fold = (rows) => { const m = new Map(); for (const [date, host, u] of rows) { const s = sites[host]; if (!s) continue; const k = s + ' ' + date; m.set(k, (m.get(k) || 0) + u); } return m; };
// our own check browser (Chrome 9222 on the office PC): desktop Chrome, 1366x768, South Korea, no referrer. Each check opens a fresh browser context, so GA4 counts every run as a new user.
const eq = (fieldName, value) => ({ filter: { fieldName, stringFilter: { value } } });
const ownCheck = { andGroup: { expressions: [eq('country', 'South Korea'), eq('browser', 'Chrome'), eq('screenResolution', '1366x768'), eq('deviceCategory', 'desktop'), { orGroup: { expressions: [eq('sessionSource', '(direct)'), eq('sessionSource', '(not set)'), { filter: { fieldName: 'sessionSource', emptyFilter: {} } }] } }] } };
// 2026-12-14~ a second collector: many countries (not South Korea), desktop Chrome 1920x1080, no referrer, 0 seconds on page, one page each. 1407 of 1471 KLifeMap users on 12-15 were direct like this.
// It only counts as the collector when the session is not engaged, so a foreign desktop reader who stays is kept.
const fleet = { andGroup: { expressions: [{ notExpression: eq('country', 'South Korea') }, { notExpression: eq('country', 'Singapore') }, eq('browser', 'Chrome'), eq('screenResolution', '1920x1080'), eq('sessionSource', '(direct)')] } };
const fleetAll = fold(await run(['date', 'hostName'], days, fleet)), fleetStay = fold((await runM(['date', 'hostName'], days, fleet)));
const all = fold(await run(['date', 'hostName'], days)), noSG = fold(await run(['date', 'hostName'], days, notSG)), own = fold(await run(['date', 'hostName'], days, ownCheck));
// 2026-12-20: the fleet signature (Chrome 1920x1080) missed a US collector with 0 seconds on page (KLifeMap 12-19: 118 users, 0s), which inflated the report to 164.
// Foreign visitors now count only up to the number of engaged sessions from that country that day; South Korea is users minus our own check browser.
const kr = fold(await run(['date', 'hostName'], days, eq('country', 'South Korea')));
const foreign = new Map();
{ const users = new Map(), eng = new Map();
  // 2026-12-23: 26 US users in one hour, headless Chrome with an 800x600 screen and no referrer, each on a different article for about 60 seconds. 800x600 is left out for foreign visitors.
  const headless = { filter: { fieldName: 'screenResolution', stringFilter: { value: '800x600' } } }, notHeadless = { notExpression: headless };
  for (const [date, host, country, u] of await run(['date', 'hostName', 'country'], days, notHeadless)) { if (country === 'South Korea' || country === 'Singapore') continue; users.set(date + '|' + host + '|' + country, u); }
  for (const [date, host, country, e] of await runM(['date', 'hostName', 'country'], days, notHeadless)) eng.set(date + '|' + host + '|' + country, e);
  for (const [k, u] of users) { const [date, host] = k.split('|'); const s = sites[host]; if (!s) continue; const kk = s + ' ' + date; foreign.set(kk, (foreign.get(kk) || 0) + Math.min(u, eng.get(k) || 0)); } }
// 2026-12-29 (사장님 「실 방문자만? 우리 점검, 수집기 빼고」): 우리 점검은 화면 크기를 여러 가지로 바꿔 접속한다(1280x900, 390x844 등). 1366x768만 빼면 나머지가 남는다.
// 한국 직접 접속은 실제로 읽은 세션(참여 세션) 수까지만 센다. 검색·챗GPT 등 경로가 있는 방문자는 그대로 센다.
const noRef = { orGroup: { expressions: [eq('sessionSource', '(direct)'), eq('sessionSource', '(not set)'), { filter: { fieldName: 'sessionSource', emptyFilter: {} } }] } };
const krDirect = { andGroup: { expressions: [eq('country', 'South Korea'), noRef] } };
const krD = fold(await run(['date', 'hostName'], days, krDirect)), krDE = fold(await runM(['date', 'hostName'], days, krDirect));
const krRef = fold(await run(['date', 'hostName'], days, { andGroup: { expressions: [eq('country', 'South Korea'), { notExpression: noRef }] } }));
const krReal = (k) => Math.min(Math.max(0, (kr.get(k) || 0) - (own.get(k) || 0)), (krRef.get(k) || 0) + Math.min(krD.get(k) || 0, krDE.get(k) || 0));
const before = new Map([...all.keys()].map((k) => [k, Math.max(0, (kr.get(k) || 0) - (own.get(k) || 0)) + (foreign.get(k) || 0)]));
const real = new Map([...all.keys()].map((k) => [k, krReal(k) + (foreign.get(k) || 0)]));
if (process.argv.includes('--비교')) for (const s of ['KLifeMap', 'SeoulMarkets', '100yearmap']) console.log(s, [...all.keys()].filter((k) => k.startsWith(s)).sort().slice(-7).map((k) => `${k.slice(-4)} 전체 ${all.get(k)} 이전 ${before.get(k)} 수정 ${real.get(k)} (한국 ${krReal(k)}, 해외 ${foreign.get(k) || 0})`).join('\n  '));
const dates = [...new Set([...all.keys()].map((k) => k.split(' ')[1]))].sort();
for (const s of ['KLifeMap', 'SeoulMarkets', '100yearmap']) {
  console.log('\n' + s + ' — week ending | all users/day | real users/day (Singapore collector and our own check browser removed)');
  for (let i = dates.length; i >= 7; i -= 7) {
    const w = dates.slice(i - 7, i); const a = w.reduce((t, d) => t + (all.get(s + ' ' + d) || 0), 0) / 7, r = w.reduce((t, d) => t + (real.get(s + ' ' + d) || 0), 0) / 7;
    console.log('  ' + w[6] + ' | ' + a.toFixed(1) + ' | ' + r.toFixed(1));
  }
  console.log('  last ' + byDay + ' days by day (real): ' + dates.slice(-byDay).map((d) => d.slice(4) + ' ' + (real.get(s + ' ' + d) || 0)).join(' · '));
}
// where the real visitors came from, last 28 days
const src = new Map();
for (const [host, source, u] of await run(['hostName', 'sessionSource'], 28, notSG)) { const s = sites[host]; if (!s) continue; const m = src.get(s) || new Map(); m.set(source, (m.get(source) || 0) + u); src.set(s, m); }
console.log('\nreal visitors by source, 28 days');
for (const [s, m] of src) console.log('  ' + s + ' | ' + [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' ' + v).join(' · '));
const cty = new Map();
for (const [host, country, u] of await run(['hostName', 'country'], 28)) { const s = sites[host]; if (!s) continue; const m = cty.get(s) || new Map(); m.set(country, (m.get(country) || 0) + u); cty.set(s, m); }
console.log('\ncountries, 28 days (all)');
for (const [s, m] of cty) console.log('  ' + s + ' | ' + [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => k + ' ' + v).join(' · '));
