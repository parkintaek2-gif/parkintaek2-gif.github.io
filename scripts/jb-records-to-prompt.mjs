#!/usr/bin/env node
/**
 * jb-records-to-prompt.mjs — 전날 농구·배구 공식 기록을 받아 중부계정 「스포츠 09시」 회차 지시문에 넣는다.
 * 2026-12-28: 회차가 08:30에 실행됐지만 계정이 전날 경기 기록을 찾지 못해 기사가 0건이었다.
 * 사용  node scripts/jb-records-to-prompt.mjs [--날 YYYY-MM-DD] [--본다]   예약 08:10
 */
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module';
const 본다 = process.argv.includes('--본다'), 인자 = process.argv.indexOf('--날');
const 어제 = new Date(Date.now() - 86400000); const 날 = 인자 > 0 ? process.argv[인자 + 1] : 어제.toLocaleDateString('sv-SE');
const 말 = (t) => console.log(new Date().toLocaleString('sv-SE') + ' ' + t);
const 파일 = `docs/자료-어제경기-${날.replace(/-/g, '')}.md`;
if (!fs.existsSync(파일)) spawnSync(process.execPath, ['scripts/받는다-어제경기-농구배구.mjs', '--날', 날], { encoding: 'utf8', timeout: 420000 });
let 기록 = ''; if (fs.existsSync(파일)) {
  const d = fs.readFileSync(파일, 'utf8').replace(/\r/g, ''); const i = d.indexOf('## KOVO');
  const kbl = (i > 0 ? d.slice(0, i) : d).replace(/\nKBL 소개\n[\s\S]*?All rights reserved\./g, '').replace(/KBL 30주년\n경기\n[\s\S]*?경기차트\n문자중계\n/g, '').replace(/\n예상 기록\n[\s\S]*?(?=\n```|\n경기 영상)/g, '').replace(/\n경기 영상[\s\S]*?(?=\n```)/g, '');
  const k = d.indexOf('### https://kovo.co.kr'); const kovo = k > 0 ? d.slice(k).split('ANTIDOPING')[0] + '\n```' : '';
  기록 = (kbl + '\n\n' + kovo).replace(/\n{2,}/g, '\n').slice(0, 24000);
}
const 있나 = /WIN|주심|TOTAL/.test(기록);
/* 2026-12-30: 승부처·순위·맞대결·다음 경기·선수 득점을 함께 전달한다. 이 자료가 없어 결승 장면이 빠진 원고가 나왔다 */
if (있나) { try { const { 모두 } = await import('./받는다-승부처-순위-일정.mjs'); const 더 = await 모두(날); if (더) 기록 = '## 승부처, 순위, 다음 경기 (공식 자료, 제목과 본문에 먼저 활용한다)\n' + 더 + '\n\n' + 기록; } catch (e) { 말('승부처 자료 실패 ' + e.message); } }
const 표시 = '[공식 기록 자동 전달]', 끝 = '[공식 기록 끝]';
const 칸 = [`## 🔴 ${표시} ${날} 경기`, '', 있나 ? '- 아래는 KBL·KOVO 공식 화면에서 그대로 받은 전날 기록이다. 점수와 선수 기록은 이 기록만 쓴다. 기록을 다시 찾거나 자료를 요청하지 않는다.' : '- 전날 KBL 프로농구와 V리그 여자부 경기 기록이 없다. 경기가 없는 날이면 기사 없이 끝낸다.',
  '- KBL 경기는 종합 기사 한 건, V리그 여자부 경기는 기사 한 건으로 쓴다. 승부처, 순위, 맞대결 전적, 다음 경기는 아래 「승부처, 순위, 다음 경기」 자료로 쓴다. 선수 발언은 뉴스에서 확인하고, 확인하지 못한 내용은 쓰지 않는다. 같은 날 열린 다른 대회 경기는 쓰지 않는다.', '- 계산한 숫자(득점 합산, 비중, 격차 계산)를 넣지 않는다. 본문은 1,000자 이상이다. 날씨 기사는 쓰지 않는다.', '- 이 날짜가 어제가 아니면 이 칸을 무시한다.', '', 기록, '', 끝, '', '---', ''].join('\n');
말(`${날} 기록 ${있나 ? 기록.length + '자' : '없음'}`); if (본다) { console.log(칸.slice(0, 900)); process.exit(0); }
const p = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const b = await p.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 90000 }); let 새탭 = null, 됨 = false;
try {
  // 새로 연 탭은 403 이 날 때가 있어, 이미 열린 claude.ai 탭을 먼저 쓴다
  let g = (await b.pages()).find((x) => /^https:\/\/claude\.ai\/(projects|recents|new)/.test(x.url())); if (!g) { g = 새탭 = await b.newPage(); await g.goto('https://claude.ai/projects', { waitUntil: 'domcontentloaded', timeout: 60000 }); await new Promise((r) => setTimeout(r, 6000)); }
  const U = '/api/organizations/953d4e54-f96e-4d6d-b33e-33311fbd09ad/cowork/scheduled_tasks/trig_01GeyrdjqmGjtu3cCt6ynZHm';
  const 읽기 = () => g.evaluate(async (u) => { const r = await fetch(u); if (!r.ok) return { s: r.status }; const j = await r.json(); return { s: 200, p: (j.trigger || j).derived_state?.prompt || '' }; }, U);
  const 전 = await 읽기(); if (전.s !== 200 || 전.p.length < 500) throw new Error('지시문을 읽지 못했다 ' + 전.s);
  const 폴더 = path.join('archive', 'raw', 'jbnews-sports-prompt', 날); fs.mkdirSync(폴더, { recursive: true }); fs.writeFileSync(path.join(폴더, '기록넣기전.txt'), 전.p);
  const i = 전.p.indexOf('## 🔴 ' + 표시), j = 전.p.indexOf(끝); const 바탕 = i >= 0 && j > i ? 전.p.slice(0, i) + 전.p.slice(j + 끝.length).replace(/^\s*---\s*/, '') : 전.p;
  const s = await g.evaluate(async (u, t) => (await fetch(u, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: t }) })).status, U, 칸 + 바탕);
  const 후 = await 읽기(); 됨 = s === 200 && 후.p.startsWith(칸.slice(0, 200)) && 후.p.includes(바탕.slice(0, 200)); 말(됨 ? '지시문에 넣었다 · 전체 ' + 후.p.length + '자' : '넣지 못했다 ' + s);
} catch (e) { 말('실패 ' + e.message); } finally { if (새탭) await 새탭.close().catch(() => {}); await b.disconnect(); }
process.exit(됨 ? 0 : 1);
