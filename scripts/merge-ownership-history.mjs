#!/usr/bin/env node
/* merge-ownership-history.mjs — DART returns only the last two years of ownership filings, so each new collection drops the oldest ones.
   This adds filings older than the current window from the saved earlier collections. Filings inside the window that are missing now were replaced or withdrawn and stay out. */
import fs from 'node:fs'; import path from 'node:path';
const dir = 'archive/raw/dart-ownership', main = path.join(dir, 'ownership.ndjson');
const load = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const now = load(main), by = new Map(now.map((d) => [d.종목, d])), KEYS = ['대량보유', '임원주주'];
if (now.some((d) => d.이력합침)) { console.log('already merged'); process.exit(0); }
const start = Object.fromEntries(KEYS.map((k) => [k, now.flatMap((d) => d[k] ?? []).reduce((a, r) => (r.접수일 < a ? r.접수일 : a), '99999999')])); console.log('window starts', start);
const old = fs.readdirSync(dir).filter((f) => f.startsWith('ownership.ndjson.')).sort().reverse(); let added = 0, gone = 0;
for (const f of old) for (const d of load(path.join(dir, f))) { const t = by.get(d.종목); if (!t) { gone += 1; continue; } for (const k of KEYS) { const have = new Set((t[k] ??= []).map((r) => r.접수번호)); for (const r of d[k] ?? []) if (r.접수일 < start[k] && !have.has(r.접수번호)) { t[k].push(r); have.add(r.접수번호); added += 1; } } }
for (const d of now) for (const k of KEYS) d[k]?.sort((a, b) => a.접수일.localeCompare(b.접수일) || a.접수번호.localeCompare(b.접수번호)); now[0].이력합침 = true;
fs.copyFileSync(main, `${main}.window`.replace('ownership.ndjson.window', 'window-only.ndjson')); fs.writeFileSync(main, now.map((d) => JSON.stringify(d)).join('\n') + '\n'); console.log(`files ${old.length} · added ${added} · companies no longer listed ${gone}`);
