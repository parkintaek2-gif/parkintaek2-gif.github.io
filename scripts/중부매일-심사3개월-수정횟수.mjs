#!/usr/bin/env node
/** 중부매일-심사3개월-수정횟수.mjs — 네이버 «첫 전송 뒤» 저장한 수정만 월별로 센다(사장님 2026-12-23 「전송 뒤만 횟수를 넣어」 「11월 27일 전과 이후로 나눠 집계해」 — 27일은 이후에 넣는다). 읽기만 한다. */
import fs from 'node:fs';
const 방 = 'docs/자국/중부매일-심사3개월-20261223/';
const 이력 = new Map(fs.readFileSync(방 + '이력.jsonl', 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((x) => [x.n, x.줄]));
for (const m of ['04', '08', '11']) {
  const 목 = JSON.parse(fs.readFileSync(방 + '목록-' + m + '.json', 'utf8')).filter((x) => !x.표.includes('승인신청'));
  const r = { 전체: 목.length, 읽음: 0, 전송기록없음: 0, 수정기사: 0, 횟수: 0, '11월27일전': 0, '11월27일이후': 0, 이후_사장님계정: 0, 이후_그밖: 0, 전_기사: 0, 이후_기사: 0, 최다: 0, 분포: {} };
  for (const x of 목) {
    const z = 이력.get(x.n); if (!z) continue; r.읽음 += 1;
    const 첫 = z.filter((t) => t[0] === '네이버 전송' && t[2]).map((t) => t[2]).sort()[0]; if (!첫) { r.전송기록없음 += 1; continue; }
    const 뒤 = z.filter((t) => /수정/.test(t[0]) && t[2] > 첫);
    r.횟수 += 뒤.length; const 이후 = 뒤.filter((t) => t[2] >= '2026-11-27'); const 내 = 이후.filter((t) => t[1] === '박인택').length; r['11월27일이후'] += 이후.length; r['11월27일전'] += 뒤.length - 이후.length; r.이후_사장님계정 += 내; r.이후_그밖 += 이후.length - 내; if (이후.length) r.이후_기사 += 1; if (뒤.length > 이후.length) r.전_기사 += 1; if (뒤.length) r.수정기사 += 1; r.최다 = Math.max(r.최다, 뒤.length); const k = 뒤.length >= 5 ? '5+' : 뒤.length; r.분포[k] = (r.분포[k] || 0) + 1;
  }
  console.log(m, JSON.stringify(r));
}
