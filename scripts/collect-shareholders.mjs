#!/usr/bin/env node
// collect-shareholders.mjs — who owns each listed company, from DART annual reports: largest-shareholder group, minority holders, treasury shares.
// usage: node --env-file=.env scripts/collect-shareholders.mjs [--codes 030000,005930] [--year 2025]   (resumes; writes archive/raw/dart-shareholders/<year>.ndjson)
import fs from 'node:fs'; import path from 'node:path'; import { 상장사목록 } from './collect-executives.mjs';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const year = arg('--year') ?? '2025', key = process.env.DART_API_KEY; if (!key) { console.error('DART_API_KEY missing: run with --env-file=.env'); process.exit(1); }
const dir = path.resolve('archive/raw/dart-shareholders'); fs.mkdirSync(dir, { recursive: true }); const out = path.join(dir, `${year}.ndjson`);
const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).code) : []);
const onSite = new Set(JSON.parse(fs.readFileSync('src/data/korea-financials-tape.json', 'utf8')).rows.map((r) => String(r.code)));
const only = arg('--codes')?.split(','); const list = 상장사목록(fs.readFileSync(path.resolve('archive/raw/dart-corpcode/CORPCODE.xml'), 'utf8')).filter((c) => onSite.has(c.종목) && !done.has(c.종목) && (!only || only.includes(c.종목)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let failed = 0, saved = 0;
const call = async (name, corp) => { const r = await fetch(`https://opendart.fss.or.kr/api/${name}.json?crtfc_key=${key}&corp_code=${corp}&bsns_year=${year}&reprt_code=11011`, { signal: AbortSignal.timeout(20000) }); const j = await r.json(); await wait(230); if (j.status === '000') return j.list; if (j.status === '013') return []; throw new Error('DART ' + j.status); };
console.log('to collect', list.length, 'already', done.size);
for (const c of list) { try { const h = await call('hyslrSttus', c.corp), m = await call('mrhlSttus', c.corp), s = await call('stockTotqySttus', c.corp); fs.appendFileSync(out, JSON.stringify({ code: c.종목, corp: c.corp, h, m, s }) + '\n'); saved += 1; if (saved % 200 === 0) console.log(saved); }
  catch (e) { failed += 1; console.log(c.종목, e.message.replace(key, '***')); if (/020/.test(e.message) || failed > 40) { console.log('stopped'); break; } } }
console.log('saved', saved, 'failed', failed);
