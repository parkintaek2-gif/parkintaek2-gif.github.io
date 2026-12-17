// 12-16 「점수 재산정」(88.8점)을 12-15 「정성평가 재추정」 워드 양식으로 옮긴다. 점수·단계·가정은 12-16 판 그대로이고, 그 뒤 끝난 일만 새로 적는다.
// 사장님 2026-12-17 「이 파일이 보기가 좋다. <점수-재산정-20261216>를 12월15일 작성한 양식에 맞춰 수정해」
// node scripts/build-중부매일-네이버-점수-재산정-20261217.mjs <out.docx>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageOrientation } = createRequire(import.meta.url)('docx');
const out = process.argv[2];
const 읽 = (f) => fs.readFileSync(f, 'utf8');
const 뽑 = (글, 이름, 끝) => new Function('return ' + 글.match(new RegExp('const ' + 이름 + ' = (\\' + (끝 === ']' ? '[' : '{') + '[\\s\\S]*?\\n\\' + 끝 + ');'))[1])();
const 항목13 = 뽑(읽('scripts/build-중부매일-네이버-점수-전후.mjs'), '정성항목', ']');
const 근거들 = new Map(뽑(읽('scripts/build-중부매일-네이버-정성-재평가-20261215.mjs'), '항목', ']').map((x) => [x[1], x[6]]));
const 비고 = 뽑(읽('scripts/build-중부매일-네이버-점수-재산정-20261216.mjs'), '비고', '}');
const FONT = '맑은 고딕'; const NAVY = '1D3A6B';
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 18, bold: o.bold, color: o.color });
const p = (text, o = {}) => new Paragraph({ alignment: o.align || AlignmentType.LEFT, keepNext: o.keepNext, pageBreakBefore: o.새쪽, spacing: { after: o.after ?? 120, before: o.before ?? 0 }, children: [t(text, o)] });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cell = (c, w, head) => { const o = typeof c === 'object' && c !== null ? c : { 글: c };
  return new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    shading: head ? { type: ShadingType.CLEAR, color: 'auto', fill: NAVY } : (o.노랑 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'FFF2CC' } : undefined),
    margins: { top: 40, bottom: 40, left: 70, right: 70 }, borders: { top: border, bottom: border, left: border, right: border },
    children: String(o.글).split('\n').map((line) => new Paragraph({ alignment: AlignmentType.CENTER, children: [t(line, { bold: head || o.굵게, color: head ? 'FFFFFF' : (o.빨강 ? 'C00000' : undefined), size: 16 })] })) }); };
const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, cantSplit: true, children: r.map((c, j) => cell(c, widths[j], i === 0)) })) });
const 제목 = (글, 새쪽) => p(글, { size: 22, bold: true, color: NAVY, before: 300, keepNext: true, 새쪽 });
const 노 = (글, 굵게) => ({ 글, 노랑: true, 굵게 }); const 빨 = (글, 굵게) => ({ 글, 빨강: true, 굵게 });
const r1 = (x) => Math.round(x * 10) / 10; const f1 = (x) => r1(x).toFixed(1); const 폭 = (척) => (척 === 5 ? [1, 0.8, 0.6, 0.4, 0.2] : [1, 2 / 3, 1 / 3]); const 점 = (만, 단, 척) => r1(만 * 폭(척)[단 - 1]);
const 외관 = (k) => /^[HI]\./.test(k); const 합 = (a) => r1(a.reduce((s, x) => s + x, 0));
const L = 항목13.map(([k, 세, 만, 전, 후, 척]) => ({ k: k.replace(/ \(.*/, ''), 세, 만, 척, 전단: 전, 후단: 후, 전: 점(만, 전, 척), 후: 점(만, 후, 척), 이단: 외관(k) ? 1 : 후, 이: 외관(k) ? 만 : 점(만, 후, 척), 외: 외관(k) }));
const 전합 = 합(L.map((x) => x.전)), 후합 = 합(L.map((x) => x.후)), 이합 = 합(L.map((x) => x.이)); const 정량 = 50; const 총 = r1(정량 + 이합);
if (전합 !== 28.7 || 후합 !== 36.8 || 총 !== 88.8) throw new Error('12-16 판과 합이 다르다 ' + [전합, 후합, 총]);
비고['인포그래픽·AI 활용'] = '도표·그림이 있는 기사를 제출 목록 앞에 배치';
const 광고근거 = '만점 가정. 구글·데이블·모비온 광고 코드가 없는 것을 12월 16일에 확인';
const 정성행 = [['항목', '세부 항목', '배점', '개선 전', '개선 후', '재산정', '점수', '근거', '개선할 점']];
for (const x of L) { const 근 = x.k.startsWith('H.') ? 광고근거 : 근거들.get(x.세); if (근 === undefined || !비고[x.세]) throw new Error('근거나 개선할 점이 없다 ' + x.세);
  const 근2 = 근 === '—' ? '제출 목록 확정 전' : 근.replace('(12-15)', '(12월 15일)').replace('12-14 시행', '12월 14일 시행');
  const 바 = x.이 > x.후; const 글 = x.외 ? (x.k.startsWith('H.') ? 근 : '만점 가정. ' + 근2.replace(/ \(광고가 남으면 3단계\)/, '')) : 근2;
  정성행.push([x.k, x.세, x.만 + '점', x.전단 + '단계 ' + f1(x.전) + '점', x.후단 + '단계 ' + f1(x.후) + '점', 바 ? 노(x.이단 + '단계', true) : x.이단 + '단계', 바 ? 노(f1(x.이) + '점', true) : f1(x.이) + '점', 글, 비고[x.세].replace(/^만점 가정\. /, '')]); }
정성행.push([노('정성평가 합계', true), 노(''), 노('50점', true), 노(f1(전합) + '점', true), 노(f1(후합) + '점', true), 노(''), 노(f1(이합) + '점', true), 노('1단계 = 만점, 한 단계마다 같은 폭 감소로 가정'), 노('')]);
const 정량표 = [
  ['A. 자체 생산 기사 기본 비율', 5, '유사도 기준을 넘은 기사 없음 (12월은 매일 점검)', '12월 27일까지 매일 점검'],
  ['B. 자체 생산 기사 비율 초과', 15, '기준을 넘은 12월 15일 기사 1건을 12월 17일에 수정(64% → 0%)', '12월 27일까지 매일 점검'],
  ['C. 월 최소 기사 생산량', 5, '1~11월 모두 400건 이상, 카테고리마다 5% 이상. 스포츠는 3월 5.52%, 6월 5.58%, 7월 5.43%로 여유 확보', '2월 스포츠 5.4%가 가장 낮음. 스포츠 기사를 다른 섹션으로 옮기지 않음'],
  ['D. 기획·심층·탐사보도 제출 건수', 4, '가장 적은 4·5·6월도 28건으로 기준 24건 충족(4월 8, 5월 5, 6월 15). 다만 14건은 인터뷰·인물 기사라 심층보도로 인정되지 않을 수 있음', '1~11월 후보표를 만들어 보충'],
  ['E. 기자 1인당 기사 생산량', 8, '보도자료도 1인당 기사 수에 포함(네이버 답변). 기자명 변경을 마친 것으로 계산', '2,967건 기자명 변경을 12월 18일 06시에 시작. 마치지 않으면 0점이 될 수 있음'],
  ['F. 허위사실로 인한 법원의 판결', 5, '판결 0건', '유지'],
  ['G. 언론윤리강령 제정 및 준수', 2, '윤리강령 게시, 제10항 12월 14일 시행', '심의 활동 2년치 증빙 준비'],
  ['H. 기본적 운영 요건 준수', 2, '만점으로 계산. 증빙 서류는 확인 전', '필수 게재사항 화면 사진과 주소 준비'],
  ['I. 이용자위원회 운영, 불만 처리', 2, '8·10월 회의 기사가 「문화 > 언론」에 있음', '「독자권익위원회」 분류로 이동, 회의록 준비'],
  ['J. 정정·반론보도 영역 구성', 2, '2024년 반론보도 2건이 모음에 나오지 않음', '「정정 및 반론 보도」 분류로 이동'],
];
if (정량표.reduce((n, x) => n + x[1], 0) !== 50) throw new Error('정량 배점 합');
const 정량행 = [['항목', '배점', '점수', '근거', '개선할 점'], ...정량표.map(([이, 배, 근, 개]) => { const 주 = 이.startsWith('E.') || 이.startsWith('D.'); return [주 ? 노(이, true) : 이, 배 + '점', 배 + '점', 근, 주 ? 노(개) : 개]; }), [노('정량평가 합계', true), 노('50점', true), 노('50점', true), 노('K. 품질 부정 평가는 감점 0으로 계산'), 노('')]];
const G차 = r1(합(L.filter((x) => x.k.startsWith('G.')).map((x) => x.후)) - 합(L.filter((x) => x.k.startsWith('G.')).map((x) => x.전))); const 인포차 = r1(2 - 점(2, 2, 3));
const 경우 = [['① 재산정 결과', 0, 0], ['② 심층보도 제출 목록을 보강하지 못할 때', 0, G차], ['③ 인포그래픽·AI 활용이 2단계(1.3점)일 때', 0, 인포차], ['④ 자체 생산 기사 비율(정량 B)이 12점일 때', 3, 0], ['⑤ ②·③·④가 모두 겹칠 때', 3, r1(G차 + 인포차)]];
const 합행 = [['경우', '정량', '정성', '합계', '85점 대비']];
for (const [n, q, s] of 경우) { const a = 정량 - q, b = r1(이합 - s), v = r1(a + b); 합행.push([n, f1(a) + '점', f1(b) + '점', v >= 85 ? { 글: f1(v) + '점', 굵게: true } : 빨(f1(v) + '점', true), v >= 85 ? '통과 (여유 ' + f1(v - 85) + '점)' : 빨(f1(85 - v) + '점 부족')]); }
합행.push([빨('⑥ 기자명 변경을 마치지 못해 정량 E가 0점일 때', true), 빨('—'), 빨('평가 안 함'), 빨('탈락', true), 빨('정성평가를 하지 않음')]);
const 할일 = [['순서', '할 일', '효과', '상태', '기한'],
  [노('1', true), 노('보도자료 등 2,967건 기자명 변경', true), 노('정량 E 8점 유지 (0점이면 탈락)'), 노('12월 18일 06시 시작'), 노('12월 22일')],
  ['2', '심층보도 제출 목록 보강 (4~6월 우선)', '정량 D 4점, 정성 G +' + f1(G차) + '점', '후보표 작성 예정', '12월 22일'],
  ['3', '반론보도 2건, 독자권익위원회 회의 기사 분류 이동', '정량 I·J 4점, 정성 C·F', '이동 전', '12월 18일'],
  ['4', 'AI로 쓴 스포츠·날씨 기사에 AI 활용 표기', '정성 A 제작 정보 표기 0.8점 유지', '12월 14일 이후 기사 표기 전', '12월 18일'],
  ['5', '고충처리인 활동상황 2022년 1건·2023년 3건 등록, 오탈자 수정', '정성 F 후속 조치 0.8점 유지', '문안 정리 완료', '12월 27일'],
  ['6', '윤리강령 심의 활동, 회의록, 상시 고용 기자 명단 준비', '정량 E·G·H·I 14점의 증빙', '준비 여부 확인 전', '12월 27일'],
  ['7', '12월 기사 유사도 매일 점검, 광고 중단 유지', '정량 A·B 20점, 정성 H 10점 유지', '매일 03시 10분 점검 중', '심사 종료까지']];
const 본문 = [
  p('네이버 제휴 심사 — 점수 재산정', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 80 }),
  p('중부매일 · 규정 제8조·제9조 · 2026-12-17 작성 · 12월 13일 채점 방식 유지, 외관 항목(H·I) 만점 가정', { size: 17, align: AlignmentType.CENTER, after: 240 }),
  제목('1. 요약'),
  table([4300, 2300, 2300, 2300, 3600], [['구분', '개선 전\n(12월 13일)', '개선 후\n(12월 13일)', '재산정', '이유'],
    ['정성평가 (50점)', f1(전합) + '점', f1(후합) + '점', 노(f1(이합) + '점', true), '외관 항목(광고윤리·이용자 편의성)을 만점으로 가정'],
    ['정량평가 (50점)', '50.0점', '50.0점', '50.0점', '기자명 변경 2,967건을 마친 것으로 계산'],
    [노('총점 (100점)', true), 노(f1(정량 + 전합) + '점', true), 노(f1(정량 + 후합) + '점', true), 노(f1(총) + '점', true), 노('콘텐츠제휴 통과 85점보다 ' + f1(총 - 85) + '점 높음')]]),
  제목('2. 정성평가 항목별 추정'),
  p('단계별 점수는 공개되지 않아 「1단계 = 만점, 한 단계마다 같은 폭 감소」로 가정했습니다. A~G는 100·80·60·40·20%, H·I는 100·67·33%입니다. 노란 칸은 12월 13일 개선 후보다 오른 항목입니다.', { size: 17 }),
  table([1600, 2000, 600, 1150, 1150, 850, 850, 3500, 3300], 정성행),
  제목('3. 정량평가 항목별 추정', true), table([3300, 800, 800, 5100, 5000], 정량행),
  제목('4. 정량 + 정성 합계 (콘텐츠제휴 통과 85점)'), table([5600, 1500, 1500, 1500, 4900], 합행),
  제목('5. 할 일 (효과 큰 순)', true), table([700, 5200, 4200, 3100, 1800], 할일),
  제목('6. 추정 기준과 한계'),
  table([3000, 12000], [['구분', '내용'],
    ['추정 단계', '심사위원 평가가 아닌 5번의 추정입니다. 단계는 12월 13일 파일의 「개선 후」를 그대로 썼습니다.'],
    ['외관 만점 가정', '광고윤리 10점과 이용자 편의성 5점은 개선을 마친 것으로 보고 만점으로 두었습니다. 인포그래픽·AI 활용은 현재 2단계(1.3점)로 보는 항목이라 4번 표 ③에 따로 계산했습니다.'],
    ['평가 대상', '정성평가는 제출 기사·심사 자료와 심사 시점의 웹페이지로 합니다(제9조 ②). 광고 중단과 고충처리인 화면은 접수 뒤에도 유지되어야 합니다.'],
    ['1인당 기사 수', '네이버 답변에 따라 보도자료를 포함합니다. 외부 필진은 1명, 회사 바이라인은 사설과 함께 1명으로 셉니다.'],
    ['기사 삭제', '네이버 답변: 다량 삭제는 위원회에 보고될 수 있습니다. 삭제하지 않고 분류와 기자명을 바꿉니다.'],
    ['선정 특례', '2027~2029년은 85점에 못 미쳐도 총점 순으로 콘텐츠제휴 2개사까지 선정합니다(부칙).']]),
];
const doc = new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 900, right: 900 } } }, children: 본문 }] });
fs.writeFileSync(out, await Packer.toBuffer(doc)); console.log('✅', 전합, 후합, 이합, 총, JSON.stringify(합행.slice(1).map((r) => [r[1], r[2], r[3]].map((x) => x.글 || x))));
