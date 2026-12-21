#!/usr/bin/env node
// ga4-klm-funnel.mjs — klifemap.ai, a date range: where visitors land, which pages they see after, how long they stay, by country and device.
// Answers "thousands came, did any of them reach a price or checkout page?". Read-only.
// usage: node scripts/ga4-klm-funnel.mjs [start=2026-12-15] [end=2026-12-20]
import fs from 'node:fs';
import { 토큰받기 } from './ga4-report.mjs';
const start = process.argv[2] || '2026-12-15', end = process.argv[3] || '2026-12-20', host = 'klifemap.ai';
const property = process.env.GA4_PROPERTY || '549135289';
const envText = fs.readFileSync('C:/Users/User/Documents/GitHub/dataeconomics/.env', 'utf8');
const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS || ((envText.match(/^GOOGLE_APPLICATION_CREDENTIALS[ \t]*=[ \t]*(.+)$/m) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
const 토큰 = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const run = async (dims, mets, extra) => {
  const filters = [{ filter: { fieldName: 'hostName', stringFilter: { matchType: 'EXACT', value: host } } }, ...(extra || [])];
  const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + 토큰, 'content-type': 'application/json' },
    body: JSON.stringify({ dateRanges: [{ startDate: start, endDate: end }], dimensions: dims.map((name) => ({ name })), metrics: mets.map((name) => ({ name })), limit: 5000, orderBys: [{ metric: { metricName: mets[0] }, desc: true }], dimensionFilter: { andGroup: { expressions: filters } } }) });
  const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300));
  return (j.rows || []).map((x) => [...x.dimensionValues.map((d) => d.value), ...x.metricValues.map((m) => Number(m.value))]);
};
const show = (title, rows, n = 12) => { console.log('\n' + title); for (const r of rows.slice(0, n)) console.log('  ' + r.map((v) => typeof v === 'number' ? (Number.isInteger(v) ? v : v.toFixed(1)) : decodeURIComponent(String(v)).slice(0, 60)).join(' | ')); };
console.log(host + ' ' + start + ' ~ ' + end);
show('landing page | users | sessions | avg engagement sec per session | views per session', (await run(['landingPage'], ['totalUsers', 'sessions', 'userEngagementDuration', 'screenPageViews'])).map((r) => [r[0], r[1], r[2], r[3] / Math.max(r[2], 1), r[4] / Math.max(r[2], 1)]));
show('source | country | device | users | engaged sessions | sessions', await run(['sessionSource', 'country', 'deviceCategory'], ['totalUsers', 'engagedSessions', 'sessions']));
const pages = await run(['pagePath'], ['totalUsers', 'screenPageViews']);
const pick = (re) => pages.filter((r) => re.test(r[0])).reduce((a, r) => [a[0] + r[1], a[1] + r[2]], [0, 0]);
console.log('\npage group | users (summed over pages) | views');
for (const [name, re] of [['all pages', /./], ['content articles', /^\/content/], ['pricing page', /pricing/], ['checkout page', /checkout/], ['saju page', /^\/saju|self-saju/], ['gunghap / taekil / naming pages', /mingli-|ireum/], ['login or signup', /login|signup|join|account|auth/], ['my records', /my|mypage|history/]]) console.log('  ' + name + ' | ' + pick(re).join(' | '));
show('event | count | users', await run(['eventName'], ['eventCount', 'totalUsers']), 25);
