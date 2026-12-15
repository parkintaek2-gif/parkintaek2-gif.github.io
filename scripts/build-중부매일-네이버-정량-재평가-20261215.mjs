#!/usr/bin/env node
// build-중부매일-네이버-정량-재평가-20261215.mjs — 네이버 답변 반영 정량평가 재집계를 워드 파일로 만든다.
// 사장님 2026-12-15 「이 기준에 따라 정량평가를 다시 해봐. 특히, 1인당 적정 기사량/월(외부필진 전체를 1명으로 해 집계함), 자체기사 비율을 유의해서 봐....메일로 보고해」
// 자료: docs/자국/중부매일-네이버-정량-재평가-20261215.json (scripts/중부매일-네이버-정량-재평가-20261215.mjs 가 만든다)
//   node scripts/build-중부매일-네이버-정량-재평가-20261215.mjs docs/보고/중부매일-네이버-정량평가-재집계-20261215.docx
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageOrientation } = require('docx');
const out = process.argv[2];
const J = JSON.parse(fs.readFileSync('docs/자국/중부매일-네이버-정량-재평가-20261215.json', 'utf8'));
const R = J.결과.filter((r) => r.월 <= 11);   /* 12월은 15일까지라 표에서 뺀다 */
const FONT = '맑은 고딕'; const NAVY = '1D3A6B';
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 18, bold: o.bold, color: o.color });
const p = (text, o = {}) => new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { after: o.after ?? 120, before: o.before ?? 0 }, children: [t(text, o)] });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cell = (c, w, head) => {
  const o = typeof c === 'object' && c !== null ? c : { 글: c };
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    shading: head ? { type: ShadingType.CLEAR, color: 'auto', fill: NAVY } : (o.노랑 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'FFF2CC' } : undefined),
    margins: { top: 40, bottom: 40, left: 70, right: 70 }, borders: { top: border, bottom: border, left: border, right: border },
    children: String(o.글).split('\n').map((line) => new Paragraph({ alignment: AlignmentType.CENTER, children: [t(line, { bold: head || o.굵게, color: head ? 'FFFFFF' : (o.빨강 ? 'C00000' : undefined), size: 16 })] })),
  });
};
const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((c, j) => cell(c, widths[j], i === 0)) })) });
const 제목 = (글) => p(글, { size: 22, bold: true, color: NAVY, before: 300 });
const 빨 = (글) => ({ 글, 빨강: true });
const 노 = (글, 굵게) => ({ 글, 노랑: true, 굵게 });
const 콤 = (n) => Number(n).toLocaleString('ko-KR');

/* 1. 바뀐 전제 */
const 전제 = [
  ['항목', '12월 13일 보고의 전제', '네이버 답변', '이번 재집계'],
  ['보도자료', '평가 대상 아님', '「뉴스 분류 보도자료도 전체 기사로 제출」— 네 맞습니다', 노('전체 기사·1인당 기사량·카테고리 5% 분모에 모두 넣음', true)],
  ['인사·부고·동정·속보', '측정 범위에서 뺌', '3개월 전체 기사가 자체기사 평가 대상\n(제8조 제2항 나호·제3항 나호)', '전체 기사에 넣음\n(인사·부음 섹션 포함)'],
  ['외부 필진', '—', '회사 바이라인으로 써도 되나 통합 바이라인 체크는 하지 않음.\n제8조 제6항 가호 (ㄹ)목에 따라 감점 가능', '외부칼럼·사설·시민기자·인사·부음·결혼 기사(회사 바이라인)을\n«1명»으로 합산'],
  ['심층보도', '3개 월 합계 24건', '3개월 합쳐 24건, 연재는 기사마다 각각', '변동 없음'],
];

/* 2. 점수 요약 */
const E79 = R.map((r) => r.기준79.점수); const E70 = R.map((r) => r.기준70.점수);
const C미달월 = R.filter((r) => r.카테고리 && r.카테고리.전체기준_5미만.length).length;
const 최저자체 = Math.min(...R.map((r) => r.자체.비율_못잰건높음으로));
const 요약 = [
  ['항목', '배점', '12월 13일 보고', '이번 재집계', '근거'],
  ['A. 자체 생산 기사 기본 비율', '5', '5', '5', `모든 월 50% 초과\n(측정하지 못한 기사를 모두 유사도 높음으로 쳐도 최저 ${최저자체}%)`],
  ['B. 자체 생산 기사 비율 초과', '15', '15', '15\n(최악 12)', '측정한 기사 중 유사도 높음 0건(다시 쓴 기사 1,094건 반영).\n측정하지 못한 기사(오피니언·인사·부음·결혼 기사 등)가 모두 높으면\n1·2월은 90% 아래 → 12점'],
  [노('C. 월 최소 기사 생산량', true), 노('5'), 노('5'), 빨(`0 (과락)\n11개 월 중 ${C미달월}개 월 미달`), 노('보도자료를 분모에 넣으면 문화·스포츠가\n전체 기사의 5%에 못 미침 (표 5)')],
  ['D. 기획·심층·탐사보도', '4', '4', '4', '3개월 합계 24건 기준 그대로. 지정 월 공지(23일) 뒤 다시 확인'],
  ['E. 기자 1인당 기사 생산량', '8', '8', `${Math.min(...E79)}~${Math.max(...E79)}`, '보도자료를 넣으면 기준값의 2배(158건)를 넘는 기자가\n나오는 월이 있음 (표 3). 과락은 아님'],
];

/* 3. E 월별 */
const E표 = [['월', '전체 기사', '상시 기자', '최다 기자(건)', '외부 필진 묶음', '158건 초과\n(감점)', 'E 점수\n(기준 79건)', 'E 점수\n(기준 70건)']];
for (const r of R) {
  const 넘 = r.기준79.넘은기자.map((x) => `${x[0]} ${x[1]}건(-${x[2]})`).join('\n');
  E표.push([r.월 + '월', 콤(r.전체), r.기자수 + '명', `${r.기자줄[0][0]} ${r.기자줄[0][1]}`, r.외부묶음.건 > 158 ? 빨(r.외부묶음.건 + '건(-1)') : r.외부묶음.건 + '건', 넘 ? 빨(넘) : '없음', r.기준79.점수 < 8 ? 빨(String(r.기준79.점수)) : '8', r.기준70.점수 < 8 ? 빨(String(r.기준70.점수)) : '8']);
}
/* 4. 외부 필진 묶음 내역 */
const 갈래들 = ['외부칼럼', '사설', '인사·부음·결혼(회사 바이라인)', '시민·학생기자', '보도자료(회사 바이라인)', '전문기자(고용 형태 확인 필요)', '직함 없는 이름(확인 필요)', '그 밖의 회사 바이라인·외부'];
const 외표 = [['월', '외부칼럼', '사설', '인사·부음·결혼\n(회사 바이라인)', '시민·학생\n기자', '보도자료\n(회사 바이라인)', '전문기자\n(확인 필요)', '그 밖', '합계']];
for (const r of R) {
  const m = Object.fromEntries(r.외부묶음.내역);
  외표.push([r.월 + '월', ...갈래들.slice(0, 6).map((k) => m[k] || 0), (m[갈래들[6]] || 0) + (m[갈래들[7]] || 0), r.외부묶음.건]);
}
/* 5. 자체기사 */
const 자표 = [['월', '전체 기사', '유사도 측정 기사', '유사도 높음\n(90%·60%)', '측정 못 한 기사', '측정 못 한 기사 내역', '자체 비율\n(미측정분 자체 간주)', '자체 비율\n(미측정분 높음 간주)']];
for (const r of R) {
  const 내 = Object.entries(r.자체.못잰_섹).map(([k, v]) => (k === '?S1N30' ? '인사·부음·결혼' : k) + ' ' + v).join(', ');
  자표.push([r.월 + '월', 콤(r.전체), 콤(r.자체.잰), r.자체.높, r.자체.못잰, 내, r.자체.비율_못잰건자체로 + '%', r.자체.비율_못잰건높음으로 < 90 ? 빨(r.자체.비율_못잰건높음으로 + '%') : r.자체.비율_못잰건높음으로 + '%']);
}
/* 6. 카테고리 5% */
const C표 = [['월', '정치', '경제', '사회', '문화', '스포츠', '5개 영역 합\n(일반 기사)', '전체 기사\n(보도자료 포함)', '문화 %\n(전체 기준)', '스포츠 %\n(전체 기준)', '5% 부족분\n문화 / 스포츠']];
for (const r of R) {
  const c = r.카테고리; if (!c) continue;
  const 필요 = Math.ceil(r.전체 * 0.05);
  const 부족 = (k) => Math.max(0, 필요 - c.영[k]);
  const 정치빨 = c.전체기준.정치 < 5;
  C표.push([r.월 + '월', 정치빨 ? 빨(c.영.정치 + '\n(' + c.전체기준.정치 + '%)') : c.영.정치, c.영.경제, c.영.사회, c.영.문화, c.영.스포츠, c.일반합, 콤(r.전체),
    c.전체기준.문화 < 5 ? 빨(c.전체기준.문화 + '%') : c.전체기준.문화 + '%', c.전체기준.스포츠 < 5 ? 빨(c.전체기준.스포츠 + '%') : c.전체기준.스포츠 + '%', `${부족('문화')} / ${부족('스포츠')}건`]);
}

const 본문 = [
  p('네이버 답변 반영 — 정량평가 재집계', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 80 }),
  p('중부매일 · 2026년 1~11월 · 2026-12-15 작성 · 규정: 네이버 뉴스 제휴 심사 및 운영 평가 규정(2026. 11. 27 개정) 제8조', { size: 17, align: AlignmentType.CENTER, after: 240 }),
  제목('1. 네이버 답변으로 바뀐 전제'),
  table([1700, 2200, 3600, 3300], 전제),
  제목('2. 점수 요약 (정량 50점 중 A~E 37점)'),
  table([2400, 700, 1300, 1500, 4900], 요약),
  p('규정 제7조 ⑥ 다호: A·C·D·E 가운데 하나라도 0점이면 정성평가를 진행하지 않는다(과락).', { size: 17, bold: true, color: 'C00000', before: 120 }),
  제목('3. E. 기자 1인당 기사 생산량 — 보도자료 포함, 외부 필진은 1명으로 합산'),
  p('표.9(규정 18쪽): 기준값의 2배 이하 8점 · 2~2.5배 -1 · 2.5~3배 -1.5 · 3~3.5배 -2 · 3.5~4배 -3 · 4배 초과 -4 (기자마다), 통합 바이라인 1건 이상 -4.', { size: 17 }),
  p('기준값 79건은 9월 기존 제휴 언론사 전수조사로 측정한 값(네이버 공개값 아님)이고, 70건은 사내 안전 기준입니다. 공동 바이라인은 기자마다 1건씩 셌습니다.', { size: 17 }),
  table([700, 1100, 1000, 1500, 1300, 2400, 1100, 1100], E표),
  제목('4. 외부 필진 묶음(1명으로 합산) 내역'),
  table([700, 1100, 900, 1500, 1100, 1500, 1300, 900, 900], 외표),
  p('인사·부음·결혼 기사는 회사 바이라인 「중부매일」로 나가 외부 묶음에 넣었습니다. 전문기자(김성식 환경생태전문기자)는 상시 고용인지 확인하지 못해 묶음에 넣었습니다.', { size: 17, before: 80 }),
  제목('5. 자체 생산 기사 비율 — 인사·부고·동정·속보와 보도자료 포함'),
  table([700, 1100, 1200, 1100, 900, 3100, 1300, 1300], 자표),
  p('유사도 높음 = 앞선 기사와 90% 이상 같은 문장이 60% 이상(규정 기준). 전면 데스킹으로 다시 쓴 1,094건은 높음에서 뺐습니다. 다시 쓰기 전에는 532건이었습니다.', { size: 17, before: 80 }),
  p('오피니언(월 100~130건)과 인사·부음·결혼 기사는 유사도를 아직 측정하지 못했습니다. 지정 3개월이 23일 공지되면 그 월만 측정하겠습니다.', { size: 17 }),
  제목('6. C. 카테고리 5% — 분모를 전체 기사로 하면'),
  p('규정 제8조 제4항 다호 (ㄱ): 「선택한 카테고리마다 전체 기사 수의 최소 5% 이상」. 보도자료 섹션은 네이버 「보도자료」 카테고리로 가서 5개 영역에 들지 않지만, 네이버 답변대로 전체 기사에 들어가면 분모가 됩니다.', { size: 17 }),
  table([600, 800, 800, 800, 800, 800, 1200, 1300, 1000, 1000, 1500], C표),
  p('5개 영역 수는 12월 13일 집계(대표 분류)입니다. 「5% 부족분」은 전체 기사 수를 그대로 둔 채 그 영역 기사가 몇 건 더 있어야 5%가 되는지입니다.', { size: 17, before: 80 }),
  제목('7. 정하실 것'),
  table([600, 10200], [
    ['번호', '내용'],
    [노('1', true), 노('C 과락 여부가 「5% 분모에 보도자료·오피니언·인사/부고가 들어가는가」 한 가지에 달려 있습니다. 네이버에 이 한 가지를 추가로 물어 확인하시기를 권합니다.', true)],
    ['2', '분모에 들어간다면, 이미 나간 기사로 맞출 방법은 (가) 보도자료 가운데 문화·스포츠 내용을 문화·스포츠로 재분류, (나) 보도자료 일부 삭제입니다. (나)는 네이버 답변(기사 삭제)상 대량 삭제가 위원회에 보고될 수 있습니다. 지정 3개월 공지(23일) 뒤 그 월의 부족분만 계산해 다시 보고드리겠습니다.'],
    ['3', 'E 항목은 과락이 아닙니다. 다만 천성남 기자의 월 기사(보도자료 포함)가 5·8·9·10·11월에 158건을 넘습니다(최다 11월 229건). 보도자료 바이라인을 나눌지 정해 주십시오.'],
    ['4', '외부 필진 묶음은 1월(160건)만 기준값의 2배를 넘습니다. 1월 인사·부음·결혼 기사 66건이 회사 바이라인입니다.'],
  ]),
];
const doc = new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 16838, height: 11906 }, margin: { top: 900, bottom: 900, left: 900, right: 900 } } }, children: 본문 }] });
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log('✅ ' + out + ' ' + fs.statSync(out).size + 'B');
