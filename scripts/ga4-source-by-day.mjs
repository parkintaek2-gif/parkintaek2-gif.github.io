#!/usr/bin/env node
// ga4-source-by-day.mjs — one host, last N days (today included, partial): users per day split by session source, and per day by first path segment of the landing page.
// usage: node scripts/ga4-source-by-day.mjs [host=100yearmap.com] [days=10]
import fs from 'node:fs';
import { 토큰받기 } from './ga4-report.mjs';
const host = process.argv[2] || '100yearmap.com', days = Number(process.argv[3] || 10);
const property = process.env.GA4_PROPERTY || '549135289';
const envText = fs.existsSync('C:/Users/User/Documents/GitHub/dataeconomics/.env') ? fs.readFileSync('C:/Users/User/Documents/GitHub/dataeconomics/.env', 'utf8') : '';
const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS || ((envText.match(/^GOOGLE_APPLICATION_CREDENTIALS[ \t]*=[ \t]*(.+)$/m) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
const 토큰 = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const run = async (dimensions) => {
  const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + 토큰, 'content-type': 'application/json' },
    body: JSON.stringify({ dateRanges: [{ startDate: days + 'daysAgo', endDate: 'today' }], dimensions: dimensions.map((name) => ({ name })), metrics: [{ name: 'totalUsers' }], limit: 5000,
      dimensionFilter: { filter: { fieldName: 'hostName', stringFilter: { matchType: 'EXACT', value: host } } } }) });
  const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300));
  return (j.rows || []).map((x) => [...x.dimensionValues.map((d) => d.value), Number(x.metricValues[0].value)]);
};
const table = (rows, keyOf, title) => {
  const dates = [...new Set(rows.map((r) => r[0]))].sort(); const sum = {};
  for (const [d, k, u] of rows) { const key = keyOf(k); (sum[key] ||= {})[d] = ((sum[key] || {})[d] || 0) + u; }
  const keys = Object.keys(sum).sort((a, b) => Object.values(sum[b]).reduce((x, y) => x + y, 0) - Object.values(sum[a]).reduce((x, y) => x + y, 0)).slice(0, 9);
  console.log(title + ' | ' + dates.map((d) => d.slice(4)).join(' '));
  for (const k of keys) console.log(k.padEnd(24) + ' | ' + dates.map((d) => String(sum[k][d] || 0).padStart(4)).join(' '));
};
table(await run(['date', 'sessionSource']), (s) => s, host + ' users by source');
table(await run(['date', 'landingPage']), (p) => '/' + (decodeURIComponent(p).split('/')[1] || '').split('?')[0], host + ' users by landing section');
