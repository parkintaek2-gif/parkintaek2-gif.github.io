// 찾는다-사장님-지시.mjs — 「그런 지시 기록이 없다」고 말하기 전에 반드시 돌린다.
// 모든 세션(u1~u6)의 대화 기록(jsonl)을 줄마다 풀어 «사장님이 직접 쓴 메시지»만 꺼내 낱말을 찾는다.
// 2026-12-09 사고: 12-07 에 받은 「우리 사이트들 PQC로 전환해」를 단순 grep 으로 찾다가 암호 문자열에 묻혀 못 찾고
//   사장님께 「지시받은 기록이 없다」고 허위로 보고했다. 사장님 「받은 지시가 없다고 허위 보고 하나? 다신 실수 재발하지마」
//   node scripts/찾는다-사장님-지시.mjs PQC
//   node scripts/찾는다-사장님-지시.mjs "양자|PQC" --세션 u5
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const 인자 = process.argv.slice(2);
const 말 = 인자.find((x) => !x.startsWith('--'));
if (!말) { console.log('찾을 낱말을 적어 주십시오'); process.exit(1); }
const i = 인자.indexOf('--세션'); const 세션만 = i >= 0 ? 인자[i + 1] : null;
const re = new RegExp(말, 'i');
const 집 = 'C:/Users/USER';
const 세션들 = fs.readdirSync(집).filter((d) => /^\.claude-u\d$/.test(d) && (!세션만 || d.endsWith(세션만)));
let 찾은 = 0;
for (const 세션 of 세션들) {
  const 뿌리 = path.join(집, 세션, 'projects');
  if (!fs.existsSync(뿌리)) continue;
  for (const 방 of fs.readdirSync(뿌리)) {
    const 곳 = path.join(뿌리, 방);
    if (!fs.statSync(곳).isDirectory()) continue;
    for (const f of fs.readdirSync(곳).filter((x) => x.endsWith('.jsonl'))) {
      const rl = readline.createInterface({ input: fs.createReadStream(path.join(곳, f)), crlfDelay: Infinity });
      for await (const l of rl) {
        if (!l.includes('"kind":"human"')) continue;
        let j; try { j = JSON.parse(l); } catch { continue; }
        const c = j.message && j.message.content;
        const t = typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x.text || (typeof x.content === 'string' ? x.content : '')).join(' ') : '';
        const k = t.search(re);
        if (k < 0) continue;
        찾은 += 1;
        const 때 = j.timestamp ? new Date(j.timestamp).toLocaleString('ko-KR') : '';
        console.log(세션.replace('.claude-', '') + ' · ' + 때 + ' | ' + t.slice(Math.max(0, k - 120), k + 240).replace(/\s+/g, ' '));
      }
    }
  }
}
console.log('끝 · 사장님 메시지에서 찾은 것 ' + 찾은 + '건 (낱말 ' + 말 + ')');
if (!찾은) console.log('⚠ 0건이어도 «지시가 없다»고 단정하지 않는다. 다른 낱말(한글·영문·줄임말)로 한 번 더 찾는다.');
