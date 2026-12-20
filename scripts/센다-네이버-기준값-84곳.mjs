// 네이버 뉴스콘텐츠제휴사 84곳의 기자 1인당 월 기사 수 — 기사 합계 ÷ 기자 합계 (사장님 2026-11-25 판정)
// 사장님 2026-12-19 「종합지 전체, 지역지 전체 이런식으로 언론사 분류별로 모아서 정리해줘」「9월, 2월만 조사해」
// 사용: node scripts/센다-네이버-기준값-84곳.mjs <YYYYMM> [--json=파일] [--tsv=파일]
// 자료: C:/Users/User/naver-cp30/<YYYYMM>/ — site_(언론사 사이트 전체기사)가 있으면 그것을, 없으면 rows_(네이버 목록, 조각 포함)를 쓴다.
import fs from 'node:fs';
import { 가른다, 되찾는다, 낸다 } from './센다-네이버-기준값-묶음반영.mjs';
const 표 = {
  종합지: { chosun: '조선일보', joongang: '중앙일보', donga: '동아일보', hankookilbo: '한국일보', khan: '경향신문', hani: '한겨레', segye: '세계일보', kmib: '국민일보', munhwa: '문화일보', seoul: '서울신문' },
  '방송/통신사': { jtbc: 'JTBC', kbs: 'KBS', mbc: 'MBC', mbn: 'MBN', sbs: 'SBS', sbsbiz: 'SBS Biz', tvchosun: 'TV조선', ytn: 'YTN', news1: '뉴스1', newsis: '뉴시스', yna: '연합뉴스', yonhapnewstv: '연합뉴스TV', channela: '채널A', wowtv: '한국경제TV' },
  경제지: { mk: '매일경제', mt: '머니투데이', bizwatch: '비즈워치', sedaily: '서울경제', asiae: '아시아경제', edaily: '이데일리', chosunbiz: '조선비즈', joseilbo: '조세일보', fnnews: '파이낸셜뉴스', hankyung: '한국경제', heraldbiz: '헤럴드경제' },
  '인터넷/IT지': { nocut: '노컷뉴스', tf: '더팩트', dailian: '데일리안', ddaily: '디지털데일리', dt: '디지털타임스', mediatoday: '미디어오늘', bloter: '블로터', sidae: '시대신문', inews24: '아이뉴스24', ohmynews: '오마이뉴스', etnews: '전자신문', zdnet: '지디넷코리아', pressian: '프레시안' },
  매거진: { mkeconomy: '매경이코노미', hankyungbiz: '한경비즈니스', economist: '이코노미스트', sisajournal: '시사저널', sisain: '시사IN', weeklychosun: '주간조선', weeklydonga: '주간동아', weeklykh: '주간경향', shindonga: '신동아', joongangsunday: '중앙SUNDAY', h21: '한겨레21', thescoop: '더스쿠프', ladykh: '레이디경향', san: '월간산' },
  전문지: { koreaherald: '코리아헤럴드', koreajoongangdaily: '코리아중앙데일리', kormedi: '코메디닷컴', healthchosun: '헬스조선', nongmin: '농민신문', womennews: '여성신문', dongascience: '동아사이언스', journalist: '기자협회보', newstapa: '뉴스타파', ildaro: '일다' },
  지역지: { cjb: 'CJB청주방송', jibs: 'JIBS', ikbc: 'kbc광주방송', kado: '강원도민일보', kwnews: '강원일보', kyeonggi: '경기일보', kookje: '국제신문', dgmbc: '대구MBC', daejonilbo: '대전일보', imaeil: '매일신문', busan: '부산일보', jmbc: '전주MBC' },
};
const 자기 = { yna: '연합뉴스', newsis: '뉴시스', news1: '뉴스1', yonhapnewstv: '연합뉴스TV' };
const ym = process.argv[2]; const 방 = `C:/Users/User/naver-cp30/${ym}`; const 월 = new RegExp('^' + ym.slice(0, 4) + '-' + ym.slice(4));
const 파일들 = fs.readdirSync(방);
const 줄들 = [];
const 만 = (process.argv.find((x) => x.startsWith('--만=')) || '').slice(4).split(',').filter(Boolean);   /* 이 언론사들만 센다 */
for (const [갈래, 곳] of Object.entries(표)) for (const [k, 이름] of Object.entries(곳)) {
  if (만.length && !만.includes(k)) continue; const 일별 = {};
  const 사이트 = `site_${k}_${ym}.tsv`; const 쓴다 = 파일들.includes(사이트) ? [사이트] : 파일들.filter((f) => f.startsWith(`rows_${k}_${ym}`) && f.endsWith('.tsv'));
  let 목록 = null; try { 목록 = fs.readFileSync(`${방}/ids_${k}.txt`, 'utf8').split('\n').filter((x) => x.trim()).length; } catch {}
  const 수 = { 기자: 0, 외부: 0, 내부: 0, 통합: 0, 이름없음: 0, 통신: 0 }; const 사람 = new Set(); const 본 = new Set(); const 못 = new Set();
  for (const f of 쓴다) for (const l of fs.readFileSync(`${방}/${f}`, 'utf8').split('\n')) {
    if (!l.trim()) continue; const p = l.split('\t'); if (p.length < 3) continue;   /* 디스크가 찼을 때 잘린 줄 */
    if (p[1] === 'FAIL' || p[1] === '') { 못.add(p[0]); continue; }   /* 날짜가 빈 줄은 스포츠·연예 화면으로 넘어간 기사 — 보충 수집(.se.tsv)에서 채운다 */
    if (본.has(p[0])) continue; 본.add(p[0]);
    if (!월.test(p[1])) continue;
    let 이름들 = (p[3] || '').split(',').map((s) => s.trim()).filter(Boolean); if (!이름들.length) 이름들 = 되찾는다(p[5]);
    let 줄 = p[5] || '';
    if (k === 'koreaherald' && !이름들.length) { const m = 줄.match(/^([A-Z][a-z]+(?:[ -]+[A-Za-z-]+){1,2})\s+[\w.\-]+@heraldcorp\.com/); if (m && !/Korea Herald/.test(m[1])) 이름들 = [m[1].replace(/\s+/g, ' ')]; }
    if (/^BY (NEWS TEAM|[A-Z ]*DESK)|^Korea Herald\b/.test(줄) && !/OPINION/.test(줄)) 줄 = 이름;   /* 영문 매체의 팀 바이라인은 회사 이름 통합 바이라인으로 본다 */
    const g = 가른다({ 제목: p[2], 이름들, 바이라인: 줄, 섹션: p[6], 자기: 자기[k] || '' }); 수[g]++;
    if (g === '기자') for (const n of 이름들) 사람.add(n);
    if (g !== '통신') 일별[p[1].slice(0, 10)] = (일별[p[1].slice(0, 10)] || 0) + 1;
  }
  for (const i of 본) 못.delete(i);
  const 명 = 사람.size + (수.외부 ? 1 : 0) + (수.내부 ? 1 : 0) + (수.통합 ? 1 : 0) + (수.이름없음 ? 1 : 0); const 기사 = 수.기자 + 수.외부 + 수.내부 + 수.통합 + 수.이름없음;
  const 다됐나 = 쓴다.length > 0 && (쓴다[0].startsWith('site_') || (목록 !== null && 목록 > 0 && 본.size + 못.size >= 목록 * 0.995));
  줄들.push({ k, 이름, 갈래, 출처: 쓴다[0]?.startsWith('site_') ? '사이트' : '네이버', 목록, 받은것: 본.size, 못읽음: 못.size, 다됐나, 실명기자: 사람.size, ...수, 기사, 명, 일인당: 명 ? Math.round(기사 / 명 * 10) / 10 : null, 일별 });
}
const 머리 = ['분류', '언론사', '출처', '실명기자', '실명기자기사', '외부', '내부', '통합', '이름없음', '기사수', '기자수', '1인당', '통신제외', '못읽음', '목록', '받은것', '완료'];
const 글 = [머리.join('\t')];
for (const o of 줄들) 글.push([o.갈래, o.이름, o.출처, o.실명기자, o.기자, o.외부, o.내부, o.통합, o.이름없음, o.기사, o.명, o.일인당, o.통신, o.못읽음, o.목록 ?? '', o.받은것, o.다됐나 ? 'O' : 'X'].join('\t'));
console.log(글.join('\n'));
const 된 = 줄들.filter((o) => o.다됐나);
console.log('\n■ 분류별 (기사 합계 ÷ 기자 합계)');
const 분류별 = {};
for (const 갈래 of Object.keys(표)) { const x = 된.filter((o) => o.갈래 === 갈래); 분류별[갈래] = { 곳: x.length, 전체곳: Object.keys(표[갈래]).length, ...(낸다(x) || {}) }; console.log(갈래 + '\t' + JSON.stringify(분류별[갈래])); }
const 전체 = 낸다(된); const KBS뺀 = 낸다(된.filter((o) => o.k !== 'kbs'));
console.log(`\n■ ${ym} 전체 ${된.length}/${줄들.length}곳 ` + JSON.stringify(전체) + '\n■ KBS 제외 ' + JSON.stringify(KBS뺀));
console.log('⚠ 아직 안 끝난 곳: ' + (줄들.filter((o) => !o.다됐나).map((o) => `${o.이름}(${o.받은것}/${o.목록 ?? '?'})`).join(', ') || '없음'));
const j = process.argv.find((x) => x.startsWith('--json=')); if (j) fs.writeFileSync(j.slice(7), JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 월: ym, 줄들, 분류별, 전체, KBS뺀 }, null, 1));
const t = process.argv.find((x) => x.startsWith('--tsv=')); if (t) fs.writeFileSync(t.slice(6), '\uFEFF' + 글.join('\n'));
