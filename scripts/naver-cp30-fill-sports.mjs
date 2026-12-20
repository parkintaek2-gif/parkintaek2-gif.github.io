// 네이버가 스포츠·연예 화면으로 보내는 기사는 일반 기사 화면 형식이 달라 날짜·기자명이 비어 수집됐다(2026-12-20 발견, 9월 39,369건).
// 날짜가 빈 행을 다시 받아 rows_<tag>_<ym>.se.tsv 에 적는다. 사용: node scripts/naver-cp30-fill-sports.mjs <YYYYMM> [동시줄=10]
import fs from 'node:fs';
const ym = process.argv[2]; const 줄수 = Number(process.argv[3] || 10); const dir = `C:/Users/User/naver-cp30/${ym}`;
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const oid = { yna: '001', newsis: '003', news1: '421', fnnews: '014', chosunbiz: '366', ytn: '052', munhwa: '021', seoul: '081', nocut: '079', dailian: '119', inews24: '031', dt: '029', etnews: '030', kbs: '056', mbn: '057', jtbc: '437', yonhapnewstv: '422', channela: '449', wowtv: '215', sbsbiz: '374', tvchosun: '448', tf: '629', zdnet: '092', ddaily: '138', ohmynews: '047', pressian: '002', joseilbo: '123', mediatoday: '006', sidae: '417', bloter: '293', koreaherald: '044', koreajoongangdaily: '640', kormedi: '296', healthchosun: '346', nongmin: '662', womennews: '310', dongascience: '584', mkeconomy: '024', hankyungbiz: '050', economist: '243', sisajournal: '586', sisain: '308', weeklychosun: '053', weeklydonga: '037', weeklykh: '033', shindonga: '262', joongangsunday: '353', h21: '036', thescoop: '665', ladykh: '145', san: '094', journalist: '127', newstapa: '607', ildaro: '007',
  chosun: '023', joongang: '025', donga: '020', hankookilbo: '469', khan: '032', hani: '028', segye: '022', kmib: '005', mk: '009', hankyung: '015', sedaily: '011', heraldbiz: '016', asiae: '277', mt: '008', edaily: '018', bizwatch: '648', mbc: '214', sbs: '055', dgmbc: '657', jmbc: '659', cjb: '655', jibs: '661', ikbc: '660', kado: '654', kwnews: '087', kyeonggi: '666', kookje: '658', daejonilbo: '656', imaeil: '088', busan: '082' };
const 만 = (process.argv[4] || '').split(',').filter(Boolean);   /* 넷째 인자: 이 언론사들만 */
const 할일 = [];
for (const f of fs.readdirSync(dir)) {
  const m = f.match(new RegExp(`^rows_(.+?)_${ym}(\\.s\\d+)?\\.tsv$`)); if (!m) continue; const tag = m[1]; if (만.length && !만.includes(tag)) continue;
  for (const l of fs.readFileSync(`${dir}/${f}`, 'utf8').split('\n')) { const p = l.split('\t'); if (p.length >= 3 && p[0] && p[1] === '') 할일.push([tag, p[0]]); }
}
const 받은 = new Set(); for (const f of fs.readdirSync(dir)) if (f.endsWith('.se.tsv')) for (const l of fs.readFileSync(`${dir}/${f}`, 'utf8').split('\n')) { const p = l.split('\t'); if (p[1]) 받은.add(f.split('_')[1] + ':' + p[0]); }
const 본 = new Set(); const 줄 = 할일.filter(([t, i]) => { const k = t + ':' + i; if (본.has(k) || 받은.has(k)) return false; 본.add(k); return true; });
const 모르는 = [...new Set(줄.map((x) => x[0]))].filter((t) => !oid[t] || /x$/.test(oid[t])); if (모르는.length) console.log('⚠ 언론사 번호를 모르는 곳: ' + 모르는.join(','));
console.log(`할 일 ${줄.length}건 · 동시 ${줄수}줄`);
const 푼다 = (s) => { try { return JSON.parse('"' + s + '"'); } catch { return s; } };
let n = 0, 실패 = 0;
async function 하나() {
  for (;;) {
    const x = 줄.shift(); if (!x) return; const [tag, id] = x; if (!oid[tag] || /x$/.test(oid[tag])) continue;
    let h = null, 끝주소 = '';
    for (let i = 0; i < 6 && !h; i++) { try { const r = await fetch(`https://n.news.naver.com/mnews/article/${oid[tag]}/${id}`, { headers: UA, signal: AbortSignal.timeout(15000) }); if (r.ok) { h = await r.text(); 끝주소 = r.url; } else if (r.status === 404 || r.status === 410) break; } catch {} if (!h) await sleep(i < 2 ? 3000 : 120000); }
    const dt = h && (h.match(/serviceDatetime\\?":\\?"([^"\\]+)/) || [])[1];
    if (!dt) { 실패++; fs.appendFileSync(`${dir}/rows_${tag}_${ym}.se.tsv`, `${id}\tFAIL\n`); await sleep(500); continue; }
    const 기자 = 푼다(((h.match(/\\?"reporter\\?":\\?"((?:[^"\\]|\\\\u[0-9a-f]{4}|\\\\.)*)/) || [])[1] || '').replace(/\\\\/g, '\\'));
    const 제목 = 푼다(((h.match(/\\?"title\\?":\\?"((?:[^"\\]|\\\\u[0-9a-f]{4}|\\\\.)*)/) || [])[1] || '').replace(/\\\\/g, '\\'));
    const 이름 = new Set(); for (const m of 기자.matchAll(/([가-힣]{2,4})\s*(?:수습|인턴|선임|전문)?\s*기자/g)) 이름.add(m[1]);
    const 갈래 = /entertain/.test(끝주소) ? '연예' : /sports/.test(끝주소) ? '스포츠' : '';
    fs.appendFileSync(`${dir}/rows_${tag}_${ym}.se.tsv`, [id, dt, 제목.replace(/\s+/g, ' '), [...이름].join(','), '', 기자.replace(/\s+/g, ' '), 갈래, 0, '', ''].join('\t') + '\n');
    if (++n % 500 === 0) console.log(new Date().toLocaleTimeString('sv-SE'), '받음', n, '실패', 실패, '남음', 줄.length);
    await sleep(500);
  }
}
await Promise.all(Array.from({ length: 줄수 }, 하나));
console.log(`끝 ${ym} 받음 ${n} 실패 ${실패}`);
