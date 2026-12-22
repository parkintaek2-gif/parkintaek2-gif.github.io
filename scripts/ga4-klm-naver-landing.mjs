#!/usr/bin/env node
// ga4-klm-naver-landing.mjs — KLifeMap, last 28 days: landing pages reached from Naver, by users.
// usage: node scripts/ga4-klm-naver-landing.mjs [path-prefix] [limit]     default: content 60
import { 토큰받기 } from './ga4-report.mjs';
import fs from 'node:fs';
const property = process.env.GA4_PROPERTY || '549135289';
const prefix = '/' + (process.argv[2] || 'content').replace(/^\/+/, '');
const limit = Number(process.argv[3] || 60);
const envText = fs.existsSync('C:/Users/User/Documents/GitHub/dataeconomics/.env') ? fs.readFileSync('C:/Users/User/Documents/GitHub/dataeconomics/.env', 'utf8') : '';
const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS || ((envText.match(/^GOOGLE_APPLICATION_CREDENTIALS[ \t]*=[ \t]*(.+)$/m) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
const token = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const res = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', {
  method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
  body: JSON.stringify({
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [{ name: 'landingPage' }], metrics: [{ name: 'totalUsers' }],
    dimensionFilter: { andGroup: { expressions: [
      { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'CONTAINS', value: 'naver' } } },
      { filter: { fieldName: 'landingPage', stringFilter: { matchType: 'BEGINS_WITH', value: prefix } } } ] } },
    orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }], limit }),
});
const j = await res.json();
if (!res.ok) { console.error('GA4 error', res.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
console.log('rows ' + (j.rowCount ?? 0));
for (const r of j.rows ?? []) console.log(String(r.metricValues[0].value).padStart(5) + '  ' + r.dimensionValues[0].value);
