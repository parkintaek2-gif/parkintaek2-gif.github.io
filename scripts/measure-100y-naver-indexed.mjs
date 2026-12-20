#!/usr/bin/env node
// measure-100y-naver-indexed.mjs — for every 100yearmap /report/area page: is it in Naver's index (site: query with the region name), and how many visitors did it get in 28 days (GA4 landing page).
// Purpose: decide whether the pages with no visitors are missing from the index or indexed but outranked. Stops at the first 403/429. usage: node --env-file=.env scripts/measure-100y-naver-indexed.mjs [limit] [path prefix] [high|elementary|middle]
import fs from 'node:fs';
import { 토큰받기 } from './ga4-report.mjs';
const limit = Number(process.argv[2] || 999);
const prefix = process.argv[3] || '/report/area/'; const word = process.argv[4] || 'high'; const kw = { high: '고등학교', elementary: '초등학교', middle: '중학교' }[word];
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const envText = fs.readFileSync('.env', 'utf8');
const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS || ((envText.match(/^GOOGLE_APPLICATION_CREDENTIALS[ \t]*=[ \t]*(.+)$/m) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
const token = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const g = await (await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + (process.env.GA4_PROPERTY || '549135289') + ':runReport', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
  body: JSON.stringify({ dateRanges: [{ startDate: '28daysAgo', endDate: 'yesterday' }], dimensions: [{ name: 'landingPage' }], metrics: [{ name: 'totalUsers' }], limit: 5000,
    dimensionFilter: { andGroup: { expressions: [{ filter: { fieldName: 'hostName', stringFilter: { matchType: 'CONTAINS', value: '100yearmap' } } }, { filter: { fieldName: 'landingPage', stringFilter: { matchType: 'BEGINS_WITH', value: prefix } } }, { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'CONTAINS', value: 'naver' } } }] } } }) })).json();
const users = new Map((g.rows || []).map((r) => [decodeURIComponent(r.dimensionValues[0].value).replace(/\/$/, ''), Number(r.metricValues[0].value)]));
const sm = await (await fetch('https://100yearmap.com/sitemap.xml')).text();
const pages = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeURIComponent(m[1])).filter((u) => u.includes(prefix)).slice(0, limit);
const out = [];
for (const u of pages) {
  const path = u.replace('https://100yearmap.com', ''); const name = path.split('/').pop(); const last = name.split('-').slice(1).join(' ') || name;
  const r = await fetch('https://search.naver.com/search.naver?query=' + encodeURIComponent('site:100yearmap.com ' + last + ' ' + kw), { headers: { 'user-agent': ua, 'accept-language': 'ko-KR,ko' } });
  if (r.status === 403 || r.status === 429) { console.log('stopped: HTTP ' + r.status + ' after ' + out.length); break; }
  const h = await r.text(); const enc = encodeURI(path);
  const hit = h.includes(enc) || h.includes(path) || h.includes(enc.replace(/%/g, '%25'));
  out.push({ path, indexed: hit, users: users.get(path) || 0 });
  await new Promise((s) => setTimeout(s, 1500));
}
fs.writeFileSync('logs/100y-' + word + '-area-naver-indexed.json', JSON.stringify(out, null, 1));
const cell = (f) => { const a = out.filter(f); return a.length + ' pages, ' + a.reduce((t, x) => t + x.users, 0) + ' users, with visitors ' + a.filter((x) => x.users > 0).length; };
console.log('checked ' + out.length + '\nin index:     ' + cell((x) => x.indexed) + '\nnot in index: ' + cell((x) => !x.indexed));
