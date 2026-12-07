// 잰다-새글-유입.mjs — 새로 낸 글 묶음에 사람이 왔는지 GA4에서 읽는다(읽기 전용). 7일을 기다리지 않고 다음 날부터 매일 잰다.
// 쓰는 법: node scripts/잰다-새글-유입.mjs <호스트> <주소 정규식> [며칠=8]   예) seoulmarkets.com "market-cap.*since-27-aug" 8
// 읽는 법: direct 이고 머문 시간 0초이면 수집기로 본다. 검색·ChatGPT 유입만 사람으로 센다.
import fs from 'node:fs';
import { 토큰받기 } from './ga4-report.mjs';
const [host, 말, 날 = '8'] = process.argv.slice(2);
const property = process.env.GA4_PROPERTY || '549135289';
const envText = fs.readFileSync('C:/Users/User/Documents/GitHub/dataeconomics/.env', 'utf8');
const line = envText.split('\n').find((l) => l.trim().startsWith('GOOGLE_APPLICATION_CREDENTIALS')) || '';
const keyFile = line.slice(line.indexOf('=') + 1).trim().split('"').join('').split("'").join('');
const token = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
  body: JSON.stringify({ dateRanges: [{ startDate: 날 + 'daysAgo', endDate: 'today' }], dimensions: [{ name: 'pagePath' }, { name: 'sessionSource' }, { name: 'country' }], metrics: [{ name: 'totalUsers' }, { name: 'userEngagementDuration' }],
    dimensionFilter: { andGroup: { expressions: [{ filter: { fieldName: 'hostName', stringFilter: { matchType: 'CONTAINS', value: host } } }, { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'PARTIAL_REGEXP', value: 말 } } }] } }, limit: 5000 }) });
const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300));
const rows = (j.rows || []).map((x) => ({ p: x.dimensionValues[0].value, s: x.dimensionValues[1].value, c: x.dimensionValues[2].value, u: +x.metricValues[0].value, t: +x.metricValues[1].value }));
const P = new Map(); for (const o of rows) { const k = P.get(o.p) || { u: 0, t: 0, d: [] }; k.u += o.u; k.t += o.t; k.d.push(o.s + '/' + o.c + ' ' + o.u); P.set(o.p, k); }
console.log(host, 말, '지면', P.size, '줄', rows.length);
for (const [p, k] of [...P].sort((a, b) => b[1].u - a[1].u).slice(0, 60)) console.log(k.u + '\t' + Math.round(k.t / Math.max(1, k.u)) + 's\t' + p.slice(0, 60) + '\t' + k.d.slice(0, 5).join(' · '));
const S2 = new Map(); for (const o of rows) S2.set(o.s + '/' + o.c, (S2.get(o.s + '/' + o.c) || 0) + o.u);
console.log('유입원: ' + [...S2].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([s, u]) => s + ' ' + u).join(' · '));
