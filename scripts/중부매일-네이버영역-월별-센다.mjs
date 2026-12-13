// 중부매일-네이버영역-월별-센다.mjs — 받아 둔 섹션별 기사 목록으로 네이버 5개 영역(정치·경제·사회·문화·스포츠) 월별 건수와 비율을 낸다.
// 사장님 2026-12-08. 대응은 docs/보고/중부매일-네이버-카테고리매핑-삭제와유지-20261206.xlsx 그대로다(충청 → 사회).
//  ㄱ 대표 분류 기준: 기사마다 목록에 찍힌 대표 분류 이름으로 한 번만 센다(대표가 보도자료면 5개 영역 밖).
//  ㄴ 중복 정리 뒤: 여러 분류에 걸린 기사 가운데 스포츠·문화가 있으면 스포츠·문화로만 센다(사장님 「중복 분류된 기사는 스포츠나 문화만 남겨」).
//  ㄷ 이잎새 기자 재분류 파일(437건, 아직 CMS 미적용)을 ㄴ에 더하고 뺀다.
// 쓰는 법: node scripts/중부매일-네이버영역-월별-센다.mjs [연도=2026] [끝월=11]
import fs from 'node:fs';

const 연 = process.argv[2] || '2026';
const 끝월 = Number(process.argv[3] || 11);
const 방 = 'docs/자국/중부매일-섹션별-기사목록-' + 연 + '/';
const 섹션들 = ['S1N1', 'S1N2', 'S1N3', 'S1N4', 'S1N10', 'S1N32', 'S1N9', 'S1N27', 'S1N29'];
const 영역 = ['정치', '경제', '사회', '문화', '스포츠'];
export const 묶음 = (s) => {
  const t = String(s).split('·').join('').split(' ').join('');
  if (/보도자료/.test(t)) return '보도자료';
  if (/고건축/.test(t)) return '문화';
  if (/행정자치|지방의회|선거|정치일반|국회정당|대통령실|지선/.test(t)) return '정치';
  if (/일반산업|생활경제|금융증권|건설부동산|기업벤처/.test(t)) return '경제';
  if (/여행레저|맛멋|일반문화|학술문화재|공연전시|문학출판|종교|영화|언론/.test(t)) return '문화';
  if (/스포츠/.test(t)) return '스포츠';
  if (/인사|결혼|알림|부고|사설|칼럼|운세/.test(t)) return '밖';
  /* 2026-12-10 · 매핑 엑셀(삭제하지 않은 것)에 없는 분류 — 5개 영역 합에서 뺀다(사회로 세지 않는다) */
  /* 2026-12-13 네이버 화면 확인: 독자권익위원회(S2N198)는 생활/문화로 대응돼 있다 */
  if (/독자권익위원회/.test(t)) return '문화';
  if (/포토뉴스|건강의료/.test(t)) return '밖';
  return '사회'; /* 사회 2차, 충청(충북·대전세종·충남), 기획·특집, 포토, 중부매일TV */
};

const 대상 = JSON.parse(fs.readFileSync('docs/자국/중부매일-분류변경-대상-20261204.json', 'utf8')).filter((x) => x.기자 === '이잎새');
const 줄들 = []; const 스문중복 = []; const 낯선 = {};
for (let m = 1; m <= 끝월; m += 1) {
  const mm = String(m).padStart(2, '0');
  const 기사 = new Map();
  for (const 섹 of 섹션들) {
    const f = 방 + 섹 + '-' + mm + '.json';
    if (!fs.existsSync(f)) { console.log('🔴 없음 ' + f); continue; }
    for (const [번호, 이름, 기자] of JSON.parse(fs.readFileSync(f, 'utf8')).것) {
      const g = 기사.get(번호) || { 이름, 기자, 든곳: new Set() };
      g.든곳.add(섹); 기사.set(번호, g);
    }
  }
  const ㄱ = Object.fromEntries(영역.map((k) => [k, 0])); const ㄴ = { ...ㄱ }; let 대표보도 = 0;
  for (const [번호, g] of 기사) {
    const 대표 = 묶음(g.이름);
    if (!g.이름) 낯선['(빈 이름)'] = (낯선['(빈 이름)'] || 0) + 1;
    if (대표 in ㄱ) ㄱ[대표] += 1; else if (대표 === '보도자료') 대표보도 += 1;
    let 뒤 = 대표;
    if (g.든곳.size > 1 || 대표 === '보도자료') { if (g.든곳.has('S1N10')) 뒤 = '스포츠'; else if (g.든곳.has('S1N4')) 뒤 = '문화'; }
    if (뒤 in ㄴ) ㄴ[뒤] += 1;
    if (뒤 !== 대표) 스문중복.push({ 월: mm, 번호, 대표분류: g.이름, 기자: g.기자, 든곳: [...g.든곳].join(','), 남길것: 뒤 });
  }
  const ㄷ = { ...ㄴ };
  for (const x of 대상.filter((x) => x.월 === 연 + '-' + mm)) { const 앞 = 묶음(x.지금섹션); const 뒤 = 묶음(x.분류); if (앞 in ㄷ) ㄷ[앞] -= 1; if (뒤 in ㄷ) ㄷ[뒤] += 1; }
  줄들.push({ 월: m, ㄱ, ㄴ, ㄷ, 겹친기사: [...기사.values()].filter((g) => g.든곳.size > 1).length, 대표보도, 기사수: 기사.size });
}
const 표 = (키, 이름) => {
  console.log('\n■ ' + 이름 + '\n월\t정치\t경제\t사회\t문화\t스포츠\t5개영역 합\t정치%\t경제%\t사회%\t문화%\t스포츠%\t5% 미만\t스포츠 부족\t문화 부족');
  for (const r of 줄들) {
    const v = r[키]; const 합 = 영역.reduce((s, k) => s + v[k], 0); const p = 영역.map((k) => v[k] / 합 * 100);
    const 부족 = (k) => Math.max(0, Math.ceil((0.05 * 합 - v[k]) / 0.95));
    console.log([r.월 + '월', ...영역.map((k) => v[k]), 합, ...p.map((x) => x.toFixed(1)), 영역.filter((k, i) => p[i] < 5).join('·') || '없음', 부족('스포츠'), 부족('문화')].join('\t'));
  }
};
표('ㄱ', 'ㄱ 대표 분류 기준(지금 CMS)'); 표('ㄴ', 'ㄴ 중복 정리 뒤(스포츠·문화만 남김)'); 표('ㄷ', 'ㄷ ㄴ + 이잎새 기자 파일 반영');
console.log('\n월\t5개 섹션에 든 기사(중복 제거)\t여러 섹션에 걸린 기사\t대표가 보도자료인 기사');
for (const r of 줄들) console.log([r.월 + '월', r.기사수, r.겹친기사, r.대표보도].join('\t'));
console.log('\n스포츠·문화로 정리할 중복 기사 ' + 스문중복.length + '건');
fs.writeFileSync('docs/자국/중부매일-네이버영역-월별-' + 연 + '.json', JSON.stringify({ 줄들, 스문중복 }, null, 1));
