#!/usr/bin/env node
// ga4-realtime.mjs — GA4 active users in the last 30 minutes, by country and page title, to compare with our own visitor counter.
import fs from 'node:fs'; import { 토큰받기 } from './ga4-report.mjs';
const envText = fs.readFileSync(new URL('../.env', import.meta.url), 'utf8'); const keyFile = (envText.match(/^GOOGLE_APPLICATION_CREDENTIALS[ \t]*=[ \t]*(.+)$/m) || [])[1].trim().replace(/^["']|["']$/g, '');
const token = await 토큰받기(JSON.parse(fs.readFileSync(keyFile, 'utf8')), 'https://www.googleapis.com/auth/analytics.readonly');
const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + (process.env.GA4_PROPERTY || '549135289') + ':runRealtimeReport', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify({ dimensions: ['country', 'unifiedScreenName', 'minutesAgo'].map((name) => ({ name })), metrics: [{ name: 'activeUsers' }], limit: 200 }) });
const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 300));
for (const x of (j.rows || []).sort((a, b) => a.dimensionValues[2].value - b.dimensionValues[2].value)) console.log(x.dimensionValues.map((d) => d.value.slice(0, 60)).join(' | '), x.metricValues[0].value);
