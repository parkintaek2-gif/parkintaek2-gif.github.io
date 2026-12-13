// jb-naver-mapping-read.mjs — 네이버 미디어스튜디오(pub-iims) 이용신청 > 카테고리 코드 매핑 화면 글을 읽는다(읽기 전용, 누르는 것은 메뉴뿐).
// 내용은 다른 출처의 프레임에 있어, 프레임 나무에서 그 프레임을 찾아 격리된 실행 환경을 만들어 읽는다.
// usage: CDP_ROOT='http://[::1]:9222' node scripts/jb-naver-mapping-read.mjs [out.txt]
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const out = process.argv[2] || 'docs/자국/jb-naver-mapping-live.txt';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const press = (id) => '(() => { const a = document.querySelector("a[data-id=' + id + ']"); if (!a) return "없음 ' + id + '"; a.click(); return "눌렀다 ' + id + '"; })()';
const read = '(() => JSON.stringify({ u: location.origin + location.pathname, t: document.body.innerText.slice(0, 120000), btn: [...document.querySelectorAll("a, button")].map(a => (a.innerText || "").trim().slice(0, 20)).filter(Boolean).slice(0, 60), rows: [...document.querySelectorAll("table tr")].map(r => [...r.querySelectorAll("th, td")].map(d => (d.innerText || "").trim().replace(/\\s+/g, " ")).join("\\t")) }))()';
await 새탭에서('https://pub-iims.navercorp.com/view/svc/main?svcId=MIS&lz=ko_KR', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(5000);
  await 재기(c, press('MIS_000001'), 20000); await wait(3000);
  console.log(await 재기(c, press('MIS_000240'), 20000)); await wait(8000);
  const tree = await c.보내기('Page.getFrameTree', {}, 20000);
  const flat = []; const walk = (n) => { flat.push(n.frame); (n.childFrames || []).forEach(walk); }; walk(tree.frameTree);
  console.log('프레임: ' + flat.map((f) => (f.name || '-') + ' ' + f.url.split('?')[0]).join(' / '));
  const fr = flat.find((f) => f.name === 'svc-iframe') || flat.find((f) => f.parentId && /^https?:/.test(f.url) && !/cookie/i.test(f.name || ''));
  if (!fr) { console.log('프레임을 찾지 못함'); return; }
  const w = await c.보내기('Page.createIsolatedWorld', { frameId: fr.id, worldName: 'read' }, 20000);
  for (let i = 0; i < 8; i += 1) { const m = await c.보내기('Runtime.evaluate', { expression: '(() => { const b = [...document.querySelectorAll("a, button")].find(x => /^더보기/.test((x.innerText || "").trim())); if (!b) return "끝"; b.click(); return "더보기"; })()', contextId: w.executionContextId, returnByValue: true }, 20000); if (m.result.value === '끝') break; await wait(3000); }
  const r = await c.보내기('Runtime.evaluate', { expression: read, contextId: w.executionContextId, returnByValue: true }, 30000);
  const j = JSON.parse(r.result.value);
  fs.writeFileSync(out, j.u + '\n\n' + j.rows.join('\n') + '\n\n===== 본문 =====\n' + j.t, 'utf8');
  console.log(j.u + ' · 글 ' + j.t.length + '자 · 표 줄 ' + j.rows.length + ' · 버튼 ' + j.btn.join(','));
});
