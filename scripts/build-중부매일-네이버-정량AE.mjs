#!/usr/bin/env node
// build-중부매일-네이버-정량AE.mjs — 네이버 제휴 평가 규정 제8조 정량평가 A~E 집계 보고(워드).
// 사장님 2026-12-12 「A-E에 대해 네가 집계할 수 있는 항목을 집계해서 표로 만들어 이메일로 보고해」
// 사장님 2026-12-13 「1단계~마지막 단계까지 … 고점=만점에 맞춰 숫자로 점수를 표기해서 … <비고>란에 기입해줘」
// usage: node scripts/build-중부매일-네이버-정량AE.mjs <out.docx>   (먼저 중부매일-네이버-정량AE-집계.mjs 를 돌린다)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageOrientation } = require('docx');
const out = process.argv[2];
const J = JSON.parse(fs.readFileSync('docs/자국/중부매일-네이버-정량AE-집계.json', 'utf8'));
const FONT = '맑은 고딕'; const NAVY = '1D3A6B';
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 18, bold: o.bold, color: o.color });
const p = (text, o = {}) => new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { after: o.after ?? 120, before: o.before ?? 0 }, children: [t(text, o)] });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
/* 칸: 글 또는 { 글, 빨강, 노랑, 굵게 } */
const cell = (c, w, head) => {
  const o = typeof c === 'object' ? c : { 글: c };
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    shading: head ? { type: ShadingType.CLEAR, color: 'auto', fill: NAVY } : (o.노랑 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'FFF2CC' } : undefined),
    margins: { top: 40, bottom: 40, left: 80, right: 80 }, borders: { top: border, bottom: border, left: border, right: border },
    children: String(o.글).split('\n').map((line) => new Paragraph({ alignment: AlignmentType.CENTER, children: [t(line, { bold: head || o.굵게, color: head ? 'FFFFFF' : (o.빨강 ? 'C00000' : undefined), size: 17 })] })),
  });
};
const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((c, j) => cell(c, widths[j], i === 0)) })) });
const 수 = (n) => Number(n).toLocaleString('ko-KR');
const M = J.월들;
const 평 = (k) => (M.reduce((s, r) => s + r.자체비율[k], 0) / M.length).toFixed(1);
const 최저 = (k) => Math.min(...M.map((r) => r.자체비율[k])).toFixed(1);
const 기획합 = M.reduce((s, r) => s + r.기획, 0);
const 미달월 = M.filter((r) => r.일반 < 400);
const 남은 = M.filter((r) => r.보도높_지금 > 0).map((r) => r.월 + '월 ' + r.보도높_지금 + '건').join(', ');

const 요약 = table([1500, 2600, 3500, 1500, 5300], [
  ['항목 (배점)', '규정 기준', '집계 결과 (2026년 1~11월)', '예상 점수', '비고 (단계별 점수)'],
  [{ 글: 'A. 자체 생산 기사\n기본 비율\n(5점)', 굵게: true }, '지정된 3개 월 모두\n월별 자체 생산 기사 비율\n50% 초과',
    '11개 월 모두 50% 초과\n일반 기사만: 최저 ' + 최저('일반만_지금') + '%\n보도자료 포함: 최저 ' + 최저('포함_지금') + '%\n(다시 쓰기 전 최저 ' + 최저('포함_전') + '%)',
    { 글: '5점', 노랑: true, 굵게: true }, '1단계: 3개 월 모두 50% 초과 = 5점 (만점)\n2단계: 한 월이라도 50% 이하 = 0점'],
  [{ 글: 'B. 자체 생산 기사\n비율 초과\n(15점)', 굵게: true }, '3개 월 비율의 평균이\n55% 초과이고,\n일간지 가운데 순위 구간과\n비율 조건을 모두 충족',
    '11개 월 평균\n일반 기사만 ' + 평('일반만_지금') + '%\n보도자료 포함 ' + 평('포함_지금') + '%\n→ 비율 조건(90% 초과)은 충족\n일간지 가운데 순위는 집계 불가',
    { 글: '1~15점\n(순위에 따라 결정)', 굵게: true }, '1단계: 상위 5% 이하 + 90% 초과 = 15점 (만점)\n2단계: 상위 5~12% + 85% 초과 = 12점\n3단계: 상위 12~25% + 80% 초과 = 9점\n4단계: 상위 25~40% = 6점\n5단계: 상위 40~60% = 3점\n6단계: 상위 60% 초과 = 1점\n평균 55% 이하 = 0점'],
  [{ 글: 'C. 월 최소\n기사 생산량\n(5점)', 굵게: true }, '일간지·카테고리 5개 이상:\n월 400건 이상이고\n카테고리마다 5% 이상',
    { 글: '카테고리별 5%: 11개 월 모두 충족\n(최저 문화 6.0%, 스포츠 5.1%)\n월 400건: 일반 기사만 세면\n' + (미달월.length ? 미달월.map((r) => r.월 + '월 ' + r.일반 + '건').join(', ') + ' 미달' : '모두 충족') + '\n(보도자료 포함 시 최저 ' + 수(Math.min(...M.map((r) => r.일반 + r.보도자료))) + '건)', 빨강: 미달월.length > 0 },
    { 글: '5점\n' + (미달월.length ? '(5월이 지정되고 보도자료를\n빼고 세면 0점)' : ''), 굵게: true, 빨강: 미달월.length > 0 }, '1단계: 3개 월 모두 400건 이상 +\n카테고리마다 5% 이상 = 5점 (만점)\n2단계: 하나라도 미충족 = 0점'],
  [{ 글: 'D. 기획·심층·탐사보도\n기사 제출 건수\n(4점)', 굵게: true }, '일간지·카테고리 5개 이상:\n3개 월 합계 24건 이상이고\n카테고리마다 1건 이상',
    '기획·특집 섹션 기사\n11개 월 합계 ' + 기획합 + '건\n(월 ' + Math.min(...M.map((r) => r.기획)) + '~' + Math.max(...M.map((r) => r.기획)) + '건)\n카테고리별 건수는 집계 불가',
    { 글: '4점 또는 0점\n(선정 기사에 따라 결정)', 굵게: true }, '1단계: 24건 이상 +\n카테고리마다 1건 이상 = 4점 (만점)\n2단계: 하나라도 미충족 = 0점'],
  [{ 글: 'E. 기자 1인당\n기사 생산량의\n적정수준\n(8점)', 굵게: true }, '기자 1인당 월평균 건수가\n기존 제휴 언론사 평균의\n2배 이하.\n통합 바이라인은 감점',
    '일반 기사 기준 월 70건 초과\n기자: 0명 (최대 70건)\n기존 제휴 언론사 평균은 집계 불가\n통합 바이라인: 일반 기사 0건\n(보도자료 분류에 학생기자\n공동 성명 4건)',
    { 글: '8점\n(평균의 2배 이하일 때)', 노랑: true, 굵게: true }, '1단계: 평균의 2배 이하 = 8점 (만점)\n2단계: 2배 초과~2.5배 이하 = 8 − 1×N점\n3단계: 2.5배 초과~3배 이하 = 8 − 1.5×N점\n4단계: 3배 초과~3.5배 이하 = 8 − 2×N점\n5단계: 3.5배 초과~4배 이하 = 8 − 3×N점\n6단계: 4배 초과 = 8 − 4×N점\n통합 바이라인 1개 이상 = 4점\n(N = 기준을 넘은 기자 수, 최저 0점)'],
]);

const 월표 = table([900, 1300, 1300, 1700, 1700, 1500, 1500, 1200, 1200, 1100, 1000], [
  ['월', '일반 기사', '보도자료', '유사도 높은 기사\n(일반)', '유사도 높은 기사\n(보도자료)', '자체 비율\n(일반만)', '자체 비율\n(보도자료 포함)', '문화 %', '스포츠 %', '기획·특집', '통합\n바이라인'],
  ...M.map((r) => [r.월 + '월', { 글: 수(r.일반), 빨강: r.일반 < 400 }, 수(r.보도자료), r.일반높_전 + ' → ' + r.일반높_지금, { 글: r.보도높_전 + ' → ' + r.보도높_지금, 빨강: r.보도높_지금 > 0 }, r.자체비율.일반만_지금.toFixed(1) + '%', r.자체비율.포함_지금.toFixed(1) + '%', r.영역비.문화.toFixed(1), r.영역비.스포츠.toFixed(1), String(r.기획), String(r.공통바이라인)]),
  [{ 글: '합계·평균', 노랑: true, 굵게: true }, { 글: 수(M.reduce((s, r) => s + r.일반, 0)), 노랑: true }, { 글: 수(M.reduce((s, r) => s + r.보도자료, 0)), 노랑: true }, { 글: M.reduce((s, r) => s + r.일반높_전, 0) + ' → ' + M.reduce((s, r) => s + r.일반높_지금, 0), 노랑: true }, { 글: M.reduce((s, r) => s + r.보도높_전, 0) + ' → ' + M.reduce((s, r) => s + r.보도높_지금, 0), 노랑: true }, { 글: 평('일반만_지금') + '%', 노랑: true }, { 글: 평('포함_지금') + '%', 노랑: true }, { 글: '—', 노랑: true }, { 글: '—', 노랑: true }, { 글: String(기획합), 노랑: true }, { 글: String(M.reduce((s, r) => s + r.공통바이라인, 0)), 노랑: true }],
]);

const 기자표 = table([2600, 1800, 1800, 2200], [
  ['기자', '월 최대 건수', '월평균 건수', '70건 초과 월'],
  ...J.기자.slice(0, 10).map((x) => [x.기자, String(x.최대), x.평균.toFixed(1), String(x.초과월)]),
]);

const 한계 = table([3000, 11400], [
  ['구분', '내용'],
  ['유사도 측정 방식', '네이버의 문장 유사도 비교 기술은 공개되지 않아 자체 도구로 측정한 값임. 네이버 검색에서 찾은 앞선 기사와 문장 단위로 비교'],
  ['「유사도 높은 기사」 표기', '「처음 측정값 → 현재값」. 유사도 90% 이상 문장이 60% 이상인 기사 수. 현재값은 다시 써서 저장한 기사를 뺀 건수'],
  ['보도자료 남은 건', (남은 || '없음') + ' — 최근 측정에서 새로 확인된 건으로 다시 쓰기 진행 중'],
  ['집계 불가 항목', 'B의 일간지 순위, E의 기존 제휴 언론사 평균은 네이버만 아는 값. D의 카테고리별 건수는 제출 기사를 선정해야 확정'],
  ['월 기사 수 범위', '정치·경제·사회·문화·스포츠·충청 등 9개 섹션 기준. 인사·부고·칼럼·사설·운세는 제외. 승인 기사만 집계'],
  ['측정하지 못한 기사', '5건 (일반 2건, 보도자료 3건)'],
]);

const doc = new Document({
  sections: [{
    properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } },
    children: [
      p('네이버 제휴 평가 정량평가 A~E 집계', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 80 }),
      p('뉴스 제휴 심사 및 운영 평가 규정 제8조 기준 · 중부매일 2026년 1~11월 · ' + J.만든때.slice(0, 10) + ' 집계', { size: 18, align: AlignmentType.CENTER, after: 240 }),
      p('1. 항목별 집계와 단계별 점수', { size: 22, bold: true, color: NAVY }), 요약,
      p('2. 월별 집계', { size: 22, bold: true, color: NAVY, before: 300 }), 월표,
      p('3. 기자별 일반 기사 건수 (월 최대 건수 상위 10명)', { size: 22, bold: true, color: NAVY, before: 300 }), 기자표,
      p('4. 집계 기준과 한계', { size: 22, bold: true, color: NAVY, before: 300 }), 한계,
    ],
  }],
});
fs.writeFileSync(out, await Packer.toBuffer(doc)); console.log('만듦 ' + out);
