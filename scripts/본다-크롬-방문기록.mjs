// 사장님 기본 크롬 프로필(「내 Chrome」, parkintaek2)의 방문 기록에서 특정 낱말이 든 주소를 찾아 날짜순으로 보여 준다. 읽기만 한다.
// 사장님 2026-12-08 「parkintaek2 프로필의 크롬으로 작업한 히스토리를 찾아서 알아서 해」
//   node scripts/본다-크롬-방문기록.mjs spaceship daum 2026-11-25
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const 낱말 = process.argv.slice(2).filter((x) => !/^\d{4}-\d{2}-\d{2}$/.test(x));
const 부터 = process.argv.slice(2).find((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)) || '2026-11-25';
const 프로필 = process.env.CHROME_PROFILE || 'Default';
const src = path.join(os.homedir(), 'AppData', 'Local', 'Google', 'Chrome', 'User Data', 프로필, 'History');
const dst = path.join(os.tmpdir(), 'chrome-history-copy-' + Date.now());
fs.copyFileSync(src, dst);
const db = new DatabaseSync(dst, { readOnly: true });
const 크롬시각 = (d) => (new Date(d + 'T00:00:00+09:00').getTime() + 11644473600000) * 1000;
const 조건 = 낱말.map(() => 'u.url LIKE ?').join(' OR ');
const 줄 = db.prepare('SELECT CAST(v.visit_time AS TEXT) AS t, u.url AS url, u.title AS title FROM visits v JOIN urls u ON u.id = v.url WHERE v.visit_time >= ? AND (' + 조건 + ') ORDER BY v.visit_time').all(크롬시각(부터), ...낱말.map((w) => '%' + w + '%'));
let 앞 = '';
for (const r of 줄) {
  const 때 = new Date(Number(r.t) / 1000 - 11644473600000).toLocaleString('sv-SE').slice(0, 16);
  const 주소 = String(r.url).replace(/[?#].*$/, '').slice(0, 110);
  const 열쇠 = 때.slice(0, 15) + 주소;
  if (열쇠 === 앞) continue; 앞 = 열쇠;
  console.log(때 + ' | ' + 주소 + ' | ' + String(r.title || '').slice(0, 50));
}
console.log('프로필 ' + 프로필 + ' · ' + 부터 + ' 이후 · ' + 줄.length + '건');
db.close(); fs.rmSync(dst, { force: true });
