#!/usr/bin/env node
// run-jb-reporter-recount.mjs - 2026-12-13 instruction: recount articles per reporter per month from fresh CMS section lists (read only).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
process.chdir('C:/Users/User/Documents/GitHub/dataeconomics');
const log = (s) => fs.appendFileSync('docs/jb-reporter-recount.log', '[' + new Date().toLocaleString('sv-SE') + '] ' + s + '\n');
const env = { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5', JB_SECTIONS: 'S1N1,S1N2,S1N3,S1N4,S1N10,S1N32,S1N9,S1N27,S1N29,S1N11,S1N33' };
const D = fs.readdirSync('docs/자국').find((d) => d.includes('섹션별-기사목록-2026'));
const dir = 'docs/자국/' + D + '/';
const keep = 'docs/자국/jb-list-prev-20261213/'; fs.mkdirSync(keep, { recursive: true });
const old = fs.readdirSync(dir).filter((f) => /-\d\d\.json$/.test(f));
for (const f of old) fs.renameSync(dir + f, keep + f);
log('start - moved ' + old.length + ' old lists from ' + D);
for (let k = 1; k <= 6; k += 1) {
  const r = spawnSync(process.execPath, [fs.readdirSync('scripts').find((f) => f.includes('섹션별-기사목록-받는다')).replace(/^/, 'scripts/'), '2026', '12'], { env, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 5 * 3600 * 1000 });
  const got = fs.readdirSync(dir).filter((f) => /-\d\d\.json$/.test(f));
  log('round ' + k + ' - got ' + got.length + ' / ' + old.length + ' - ' + String((r.stdout || '') + (r.stderr || '')).trim().split('\n').pop().slice(0, 160));
  if (got.length >= old.length) break;
  spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},1200000)']);
}
const got = fs.readdirSync(dir).filter((f) => /-\d\d\.json$/.test(f));
for (const f of old) if (!got.includes(f)) { fs.copyFileSync(keep + f, dir + f); log('missing, restored old: ' + f); }
log('DONE lists ' + got.length + ' / ' + old.length);
