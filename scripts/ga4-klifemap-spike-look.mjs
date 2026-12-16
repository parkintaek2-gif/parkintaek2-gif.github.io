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

const q = async (dims, d) => { const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify({ dateRanges: [{ startDate: d, endDate: d }], dimensions: dims.map((name) => ({ name })), metrics: ['totalUsers', 'averageSessionDuration', 'screenPageViewsPerUser'].map((name) => ({ name })), orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }], limit: 14, dimensionFilter: { filter: { fieldName: 'hostName', stringFilter: { matchType: 'CONTAINS', value: 'klifemap.ai' } } } }) }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300)); return (j.rows || []).map((x) => x.dimensionValues.map((v) => v.value).join(' / ') + ' = ' + x.metricValues.map((v) => Math.round(+v.value * 10) / 10).join(' , ')); };
for (const d of ['2026-12-14', '2026-12-15', '2026-12-16']) for (const dims of [['country'], ['sessionSource'], ['browser', 'screenResolution', 'country'], ['landingPage'], ['hour']]) console.log('\n' + d + ' ' + dims.join('+') + '\n  ' + (await q(dims, d)).join('\n  '));
