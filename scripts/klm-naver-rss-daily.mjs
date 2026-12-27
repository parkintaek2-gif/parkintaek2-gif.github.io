#!/usr/bin/env node
// klm-naver-rss-daily.mjs — every 3 hours: how many of the pages in docs/klm-naver-rss-pages.txt are in the Naver index, and which ones are new since the last run. Read only.
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'docs/자국/네이버-RSS-색인/'; const d0 = new Date(); const day = d0.toLocaleDateString('sv-SE') + '-' + String(d0.getHours()).padStart(2, '0'); const out = D + day + '.json';
const prev = fs.readdirSync(D).filter((f) => /^\d{4}-\d\d-\d\d(-\d\d)?\.json$/.test(f) && f < day + '.json').sort().pop();
const r = spawnSync(process.execPath, ['scripts/measure-klm-naver-indexed.mjs', 'docs/klm-naver-rss-pages.txt', out], { encoding: 'utf8' }); if (r.status !== 0 || !fs.existsSync(out)) { console.log(day, 'FAILED', (r.stderr || r.stdout).slice(0, 200)); process.exit(1); }
const now = JSON.parse(fs.readFileSync(out, 'utf8')); const total = fs.readFileSync('docs/klm-naver-rss-pages.txt', 'utf8').split('\n').filter((s) => s.trim()).length; const old = prev ? new Map(JSON.parse(fs.readFileSync(D + prev, 'utf8')).map((x) => [x.p, x.있음])) : null;
const line = `${day} ${new Date().toTimeString().slice(0, 5)} 측정 ${now.length}/${total} · 색인 ${now.filter((x) => x.있음).length}` + (old ? ` · 새로 색인 ${now.filter((x) => x.있음 && old.get(x.p) === false).map((x) => x.p).join(' ') || '없음'}` : ' · 기준값');
fs.appendFileSync(D + '기록.txt', line + '\n'); console.log(line); for (const x of now.filter((x) => !x.있음)) console.log('  미색인', x.p);
