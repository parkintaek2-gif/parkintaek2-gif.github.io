#!/usr/bin/env node
// ga4-landing-week-compare.mjs — 한 사이트의 네이버 유입을 도착 페이지별로 두 기간 비교한다(읽기 전용).
// 사용: node scripts/ga4-landing-week-compare.mjs <호스트> <앞시작> <앞끝> <뒤시작> <뒤끝>
import fs from 'node:fs'; import { 토큰받기 } from './ga4-report.mjs';
const [host, a1, a2, b1, b2] = process.argv.slice(2); const property = process.env.GA4_PROPERTY || '549135289';
const keyFile = (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim().replace(/^["']|["']$/g, '');
const t = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8'))); const 토큰 = t.토큰 || t;
const q = async (dims, 범위, 네이버) => { const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, { method: 'POST', headers: { authorization: 'Bearer ' + 토큰, 'content-type': 'application/json' }, body: JSON.stringify({ dateRanges: [{ startDate: 범위[0], endDate: 범위[1] }], dimensions: dims.map((name) => ({ name })), metrics: [{ name: 'totalUsers' }], limit: 10000, dimensionFilter: { andGroup: { expressions: [{ filter: { fieldName: 'hostName', stringFilter: { matchType: 'CONTAINS', value: host } } }, { filter: { fieldName: 'country', stringFilter: { value: 'South Korea' } } }, ...(네이버 ? [{ filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'CONTAINS', value: 'naver' } } }] : [])] } } }) }); const j = await r.json(); if (!j.rows && j.error) throw new Error(j.error.message); return (j.rows || []).map((x) => [x.dimensionValues.map((d) => d.value), Number(x.metricValues[0].value)]); };
const 합 = (rows, f) => { const m = new Map(); for (const [d, n] of rows) { const k = f(d); m.set(k, (m.get(k) || 0) + n); } return m; };
const 표 = (제목, A, B, n) => { console.log('\n' + 제목); const k = [...new Set([...A.keys(), ...B.keys()])].map((x) => [x, A.get(x) || 0, B.get(x) || 0]).sort((x, y) => Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1])); for (const [x, p, r] of k.slice(0, n)) console.log(`  ${p} → ${r} (${r - p > 0 ? '+' : ''}${r - p})  ${x}`); };
const A = [a1, a2], B = [b1, b2];
표('유입 경로(한국)', 합(await q(['sessionSource'], A), (d) => d[0]), 합(await q(['sessionSource'], B), (d) => d[0]), 8);
const la = await q(['landingPage'], A, true), lb = await q(['landingPage'], B, true);
const 묶 = (d) => '/' + (d[0] || '').split('/').slice(1, 3).join('/').replace(/^([^/]+)\/[^/]*\.html$/, '$1').slice(0, 40);
표('네이버 도착 묶음', 합(la, 묶), 합(lb, 묶), 16); 표('네이버 도착 페이지', 합(la, (d) => decodeURIComponent(d[0])), 합(lb, (d) => decodeURIComponent(d[0])), 16);
