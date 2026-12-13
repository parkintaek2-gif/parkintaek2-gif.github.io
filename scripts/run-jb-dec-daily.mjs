#!/usr/bin/env node
// run-jb-dec-daily.mjs — 12월 일반 기사 매일 점검(2026-12-27 까지). 예약 작업 SeoulMarkets-jb-dec-daily 가 03:10 에 부른다.
//  1) 12월 새 기사의 유사도를 잰다(읽기만)  2) 기준(80% 이상 문장 비중 50% 이상)을 넘은 기사와 월 70건에 닿은 기자를 뽑는다
//  3) 걸린 것이 있으면 메일로 알린다. 없으면 기록만 남긴다. 기사 고치기는 이 파일이 하지 않는다.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const root = 'C:/Users/User/Documents/GitHub/dataeconomics';
process.chdir(root);
const log = (s) => fs.appendFileSync('docs/jb-dec-daily.log', '[' + new Date().toLocaleString('sv-SE') + '] ' + s + '\n');
const env = { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' };
const node = process.execPath;
const today = new Date().toLocaleDateString('sv-SE');
if (today > '2026-12-28') { log('기간이 끝났다 — 아무것도 하지 않는다'); process.exit(0); }
/* 12월 섹션별 기사 목록을 새로 받는다 — 유사도 측정은 이 목록에 든 기사만 잰다(옛 목록은 지우고 다시 받는다) */
{
  const D = 'docs/자국/중부매일-섹션별-기사목록-2026/';
  const old = fs.readdirSync(D).filter((f) => f.endsWith('-12.json'));
  const keep = 'docs/자국/jb-dec-list-prev/'; fs.mkdirSync(keep, { recursive: true });
  for (const f of old) fs.renameSync(D + f, keep + f);
  const r = spawnSync(node, ['scripts/중부매일-섹션별-기사목록-받는다.mjs', '2026', '12'], { env: { ...env, JB_SECTIONS: 'S1N1,S1N2,S1N3,S1N4,S1N10,S1N32,S1N9,S1N27,S1N29,S1N11,S1N33' }, encoding: 'utf8', timeout: 3600 * 1000 });
  const got = fs.readdirSync(D).filter((f) => f.endsWith('-12.json'));
  if (got.length < old.length) { for (const f of old) if (!got.includes(f)) fs.copyFileSync(keep + f, D + f); log('목록을 다 받지 못해 옛 목록으로 채웠다 · 받은 것 ' + got.length + ' / ' + old.length + ' · ' + String(r.stdout || '').trim().split('\n').pop()); }
  else log('12월 목록 새로 받음 · ' + got.length + '개 섹션');
}
for (let k = 1; k <= 4; k += 1) {
  const r = spawnSync(node, ['scripts/중부매일-유사도-확인한다.mjs', '--월', '12', '--본문채우기'], { env, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 3 * 3600 * 1000 });
  const out = (r.stdout || '') + (r.stderr || '');
  fs.writeFileSync('docs/jb-dec-daily-run.log', out);
  log(k + '바퀴 · ' + (out.trim().split('\n').pop() || '출력 없음').slice(0, 200));
  if (!/다섯 건 연속/.test(out)) break;
  spawnSync(node, ['-e', 'setTimeout(()=>{},1200000)']);
}
const v = Object.values(JSON.parse(fs.readFileSync('docs/자국/중부매일-유사도-2026/12.json', 'utf8')));
const saved = new Set(JSON.parse(fs.readFileSync('docs/자국/중부매일-전면데스킹-20261208/저장기록-자체80.json', 'utf8')).filter((x) => x.된것).map((x) => String(x.번호)));
const bad = v.filter((x) => x.비중80 >= 50 && !saved.has(String(x.번호)));
const by = {}; for (const x of v) by[x.바이라인 || '(없음)'] = (by[x.바이라인 || '(없음)'] || 0) + 1;
const unsePath = 'docs/자국/중부매일-유사도-2026/운세.json';
if (fs.existsSync(unsePath)) for (const x of Object.values(JSON.parse(fs.readFileSync(unsePath, 'utf8')))) if (String(x.시각).slice(0, 7) === '2026-12') by[x.바이라인 || '(없음)'] = (by[x.바이라인 || '(없음)'] || 0) + 1;
const near = Object.entries(by).filter(([, n]) => n >= 65).sort((a, b) => b[1] - a[1]);
const last = v.map((x) => String(x.시각).slice(0, 10)).sort().pop();
log('12월 일반 ' + v.length + '건 · 마지막 게재일 ' + last + ' · 기준 넘은 기사 ' + bad.length + ' · 65건 이상 기자 ' + near.map((e) => e.join(' ')).join(', '));
if (bad.length || near.some(([, n]) => n >= 70)) {
  const body = ['12월 일반 기사 매일 점검 결과입니다. (' + today + ')', '', '■ 기준을 넘은 기사 (80% 이상 문장 비중 50% 이상) ' + bad.length + '건',
    ...bad.map((x) => '- 「' + x.제목 + '」(' + x.바이라인 + ', ' + String(x.시각).slice(5, 10) + ') ' + x.비중80 + '%'), '', '■ 월 65건 이상 기자', ...near.map(([k, n]) => '- ' + k + ' ' + n + '건'), '', '기준을 넘은 기사는 다시 써서 저장한 뒤 결과를 따로 보고하겠습니다.'].join('\n');
  const f = 'docs/메일-5번-jb-dec-daily-' + today.replace(/-/g, '') + '.txt';
  fs.writeFileSync(f, body, 'utf8');
  const r = spawnSync(node, ['scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', '--제목=[5번] 중부매일 12월 기사 매일 점검 — 확인할 것 있음 (' + today + ')', '--글=' + f, '--봤다', '--흐르게', '--보낸다'], { env, encoding: 'utf8' });
  log('메일 · ' + ((r.stdout || '') + (r.stderr || '')).split('\n').filter((l) => /보냈다|⛔|🔴/.test(l)).join(' ').slice(0, 200));
}
