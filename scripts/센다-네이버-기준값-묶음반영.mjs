// 기자 1인당 월평균 기사 생산량 — 언론사마다 「외부 필진 1명 + 내부 필진 1명」을 더해 센다.
// 사장님 2026-12-16 「외부 필진: 1명 + 내부 필진 1명(사설 / 사람들(인사, 부고, 동정, 알림, 결혼, 오신 손님)) 반영하도록」
// 네이버 2026-12-16 답변: 인사·부음 등을 회사 이름으로 내면 사설과 함께 집계된다.
// 사용: node scripts/센다-네이버-기준값-묶음반영.mjs <자료폴더> [--json=파일] [--표본] | --자가시험
import fs from 'node:fs';
import path from 'node:path';

const 언론사 = {
  chosun: ['조선일보', '종합'], joongang: ['중앙일보', '종합'], donga: ['동아일보', '종합'], hankookilbo: ['한국일보', '종합'], khan: ['경향신문', '종합'],
  hani: ['한겨레', '종합'], segye: ['세계일보', '종합'], kmib: ['국민일보', '종합'], mk: ['매일경제', '경제'], hankyung: ['한국경제', '경제'],
  sedaily: ['서울경제', '경제'], heraldbiz: ['헤럴드경제', '경제'], asiae: ['아시아경제', '경제'], mt: ['머니투데이', '경제'], edaily: ['이데일리', '경제'],
  bizwatch: ['비즈워치', '경제'], mbc: ['MBC', '방송'], sbs: ['SBS', '방송'], dgmbc: ['대구MBC', '방송'], jmbc: ['전주MBC', '방송'],
  cjb: ['CJB청주방송', '방송'], jibs: ['JIBS', '방송'], ikbc: ['kbc광주방송', '방송'], kado: ['강원도민일보', '지방'], kwnews: ['강원일보', '지방'],
  kyeonggi: ['경기일보', '지방'], kookje: ['국제신문', '지방'], daejonilbo: ['대전일보', '지방'], imaeil: ['매일신문', '지방'], busan: ['부산일보', '지방'],
};
const 머리표들 = (t) => [...String(t ?? '').matchAll(/[[<〈【]([^\]>〉】]{1,20})[\]>〉】]/g)].map((m) => m[1].replace(/\s+/g, ''));
const 사설인가 = (t) => 머리표들(t).some((h) => /^사설/.test(h)) || /^사설\s*[:|]/.test(String(t ?? ''));
const 사람들인가 = (t) => 머리표들(t).some((h) => /^(오늘의)?(인사|부고|부음|동정|알림|공지|결혼|화촉|정정|정정보도|반론|반론보도|정정및반론|사람들|오신손님|사고|바로잡습니다|알립니다|궂긴소식)(종합|소식)?$/.test(h)) || /^(인사|부고|부음|동정|알림|결혼)\s*[:|]/.test(String(t ?? '')) || /^\d{1,2}월\s*\d{1,2}일\s*(궂긴\s*소식|알림|인사|동정)$/.test(String(t ?? '').trim()) || /^(오늘의\s*)?(인사|부고|부음|동정|알림|궂긴\s*소식)(\s*[-–].*)?$/.test(String(t ?? '').trim());
const 자동인가 = (t) => 머리표들(t).some((h) => /날씨|마감시세|^환율$|주식시세|부동산시세|오늘의운세|띠별운세/.test(h));
const 통신인가 = (b) => /연합뉴스|뉴시스|뉴스1|AP\s?=|로이터/.test(String(b ?? ''));

/** 수집 때 이름을 못 뗀 바이라인에서 소속 기자·논설위원 이름을 되찾는다. 부서 이름은 사람이 아니다 */
export function 되찾는다(b) {
  const 글 = String(b ?? '').replace(/&#x3D;/g, '=');
  const 것 = new Set();
  if (/(webmaster|opinion\d*|editorial)@/i.test(글)) return [];   /* 공용 메일은 소속 기자의 표시가 아니다 */
  for (const m of 글.matchAll(/(?:^|[\s=|·,(])([가-힣]{2,4})\s*(?:[가-힣A-Za-z]{1,8}\s*)?(?:특파원|논설위원|논설실장|논설주간|주필|편집위원|기자|PD|앵커)/g)) 것.add(m[1]);
  for (const m of 글.matchAll(/(?:^|[|,]\s*)([가-힣]{2,4})\s*\(?[\w.\-]+@/g)) 것.add(m[1]);
  return [...것].filter((n) => !/(부|팀|실|국|뉴스|일보|신문|본부|닷컴|센터)$/.test(n) && !/^(객원|인턴|온라인|디지털|논설|선임|전문|명예|통신)$/.test(n));
}
const 사람이름있나 = (b, 이름) => { const s = String(b ?? '').trim(); return !!s && s !== 이름 && !/(팀|부|뉴스룸|센터|편집국)(\(|\s|$)/.test(s) && /[가-힣]{2,4}\s*(?=\S)/.test(s) && /(교수|원장|평론가|작가|대표|변호사|소장|연구원|연구위원|시인|칼럼니스트|의원|이사장|회장|감독|박사|전문의|화백|관장|위원장|센터장)/.test(s); };

export function 가른다({ 제목, 이름들 = [], 바이라인 = '', 섹션 = '' }) {
  if (통신인가(바이라인)) return '통신';
  if (자동인가(제목)) return '자동생성';
  if (사설인가(제목)) return '내부';
  if (이름들.length) return '기자';
  if (사람들인가(제목)) return '내부';
  if (섹션 === '오피니언' || 사람이름있나(바이라인) || /webmaster@/i.test(바이라인)) return '외부';
  return '무기명';
}
export function 낸다(목록) {
  const 기사 = 목록.reduce((s, o) => s + o.기사, 0); const 명 = 목록.reduce((s, o) => s + o.명, 0);
  if (!명) return null;
  return { 기사, 명, 평균: Math.round(기사 / 명 * 10) / 10, 상한: Math.round(기사 / 명 * 20) / 10 };
}
if (process.argv.includes('--자가시험')) {
  const 것 = [
    ['사설은 내부', 가른다({ 제목: '[사설] 무엇', 섹션: '오피니언' }) === '내부'],
    ['회사 이름 인사는 내부', 가른다({ 제목: '[인사] 충북도', 섹션: '사회' }) === '내부'],
    ['오신 손님은 내부', 가른다({ 제목: '[오신 손님] 청주기상지청' }) === '내부'],
    ['인사청문회는 내부가 아니다', 가른다({ 제목: '[인사청문회] 공방' }) === '무기명'],
    ['기자가 쓴 동정은 기자', 가른다({ 제목: '[동정] 무엇', 이름들: ['홍길동'] }) === '기자'],
    ['기고는 외부', 가른다({ 제목: '[기고] 무엇', 바이라인: '홍길동 교수', 섹션: '오피니언' }) === '외부'],
    ['기자 칼럼은 기자', 가른다({ 제목: '[기자수첩] 무엇', 이름들: ['홍길동'], 섹션: '오피니언' }) === '기자'],
    ['논설위원 이름을 되찾는다', 되찾는다('정우상 논설위원 imagine@chosun.com')[0] === '정우상'],
    ['특파원 이름을 되찾는다', 되찾는다('워싱턴&#x3D;김은중 특파원')[0] === '김은중'],
    ['이름과 메일만 있어도 되찾는다', 되찾는다('양정원 7toy7@heraldcorp.com')[0] === '양정원'],
    ['부서는 사람이 아니다', 되찾는다('여론독자부(opinion2@sedaily.com)').length === 0],
    ['교수 이름이 붙은 경제면 글은 외부', 가른다({ 제목: '집값', 바이라인: '정준호 강원대 부동산학과 교수', 섹션: '경제' }) === '외부'],
    ['날짜만 붙은 궂긴 소식은 내부', 가른다({ 제목: '9월2일 궂긴 소식' }) === '내부'],
    ['공용 메일로 온 글은 외부', 가른다({ 제목: '강원의 길', 이름들: 되찾는다('허병관 webmaster@kado.net'), 바이라인: '허병관 webmaster@kado.net', 섹션: '사회' }) === '외부'],
    ['오늘의 부고는 내부', 가른다({ 제목: '오늘의 부고-이형희 SK㈜ 부회장 장모상 외' }) === '내부'],
    ['통신은 뺀다', 가른다({ 제목: '무엇', 이름들: ['홍길동'], 바이라인: '홍길동 연합뉴스 기자' }) === '통신'],
    ['상한은 원값의 두 배', 낸다([{ 기사: 151460, 명: 3877 }]).상한 === 78.1],
    ['사람이 없으면 null', 낸다([]) === null],
  ];
  for (const [n, ok] of 것) console.log((ok ? '✅ ' : '🔴 ') + n);
  process.exit(것.every((x) => x[1]) ? 0 : 1);
}
if (process.argv.includes('--되찾은이름')) { for (const k of ['kado', 'joongang', 'donga', 'mbc', 'sbs', 'heraldbiz', 'chosun']) { const c = {}; for (const l of fs.readFileSync(path.join(process.argv[2], `rows_${k}_202609.tsv`), 'utf8').split('\n')) { const p = l.split('\t'); if (p[1] && p[1] !== 'FAIL' && !(p[3] || '').trim() && !통신인가(p[5])) for (const n of 되찾는다(p[5])) c[n] = (c[n] || 0) + 1; } console.log(k, Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map((x) => x.join(' ')).join(', ')); } process.exit(0); }
const 방 = process.argv[2];
const 끝난곳 = new Set(fs.readFileSync(path.join(방, 'run.log'), 'utf8').split('\n').filter((l) => l.startsWith('끝')).map((l) => l.trim().split(/\s+/)[1]));
const 줄들 = []; const 표본 = {};
for (const [k, [이름, 갈래]] of Object.entries(언론사)) {
  const f = path.join(방, `rows_${k}_202609.tsv`); if (!끝난곳.has(k) || !fs.existsSync(f)) { console.log('⚠ 아직 안 끝남 — ' + 이름); continue; }
  const 수 = { 기자: 0, 외부: 0, 내부: 0, 통신: 0, 자동생성: 0, 무기명: 0, 못읽음: 0 }; const 사람 = new Set(); const 본 = new Set();
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim()) continue; const p = l.split('\t'); if (본.has(p[0])) continue;
    if (p[1] === 'FAIL') { 수.못읽음++; continue; } 본.add(p[0]);
    if (!/^2026-09/.test(p[1])) continue;
    let 이름들 = (p[3] || '').split(',').map((s) => s.trim()).filter(Boolean); if (!이름들.length) 이름들 = 되찾는다(p[5]);
    const g = 가른다({ 제목: p[2], 이름들, 바이라인: p[5], 섹션: p[6] }); 수[g]++;
    if (g === '기자') for (const n of 이름들) 사람.add(n);
    const s = (표본[g] ||= []); if (수[g] <= 2) s.push(이름 + ' | ' + p[2].slice(0, 45) + ' | ' + (p[5] || '').slice(0, 50) + ' | ' + p[6]);
  }
  const 명 = 사람.size + (수.외부 ? 1 : 0) + (수.내부 ? 1 : 0); const 기사 = 수.기자 + 수.외부 + 수.내부;
  줄들.push({ 이름, 갈래, 실명기자: 사람.size, ...수, 기사, 명, 일인당: 명 ? Math.round(기사 / 명 * 10) / 10 : null });
}
console.log(['언론사', '실명기자', '실명기자기사', '외부', '내부', '기사수', '기자수(외부·내부 포함)', '1인당', '통신제외', '무기명제외', '자동제외', '못읽음'].join('\t'));
for (const o of 줄들.sort((a, b) => b.일인당 - a.일인당)) console.log([o.이름, o.실명기자, o.기자, o.외부, o.내부, o.기사, o.명, o.일인당, o.통신, o.무기명, o.자동생성, o.못읽음].join('\t'));
/* 사장님 2026-12-16 「각 1명 씩 기자 2명으로 간주했고」 — 외부 1명·내부 1명은 기자 수에 포함한다. 기준값은 하나만 낸다 */
const 새 = 낸다(줄들);
console.log(줄들.length + '곳 | 기준값(외부 1명·내부 1명을 기자 수에 포함) ' + JSON.stringify(새));
if (process.argv.includes('--표본')) for (const [g, s] of Object.entries(표본)) console.log('■ ' + g + '\n  ' + s.slice(0, 24).join('\n  '));
const j = process.argv.find((x) => x.startsWith('--json=')); if (j) fs.writeFileSync(j.slice(7), JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 줄들, 기준값: 새 }, null, 1));
