// 중부매일 네이버 제휴 심사 대비 작업 마무리 보고를 워드 표로 만든다. 사용: node scripts/build-jb-naver-final-docx.mjs <out.docx>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, PageOrientation, VerticalAlign, BorderStyle } = createRequire(import.meta.url)('docx');
const 글꼴 = '맑은 고딕';
const 글 = (t, o = {}) => new Paragraph({ alignment: o.가운데 ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: t, font: 글꼴, size: o.크기 || 18, bold: !!o.굵게, color: o.색 || '111111' })] });
const 테 = { style: BorderStyle.SINGLE, size: 4, color: '999999' };
const 칸 = (t, 폭, o = {}) => new TableCell({ width: { size: 폭, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: o.바탕 ? { type: ShadingType.CLEAR, color: 'auto', fill: o.바탕 } : undefined, borders: { top: 테, bottom: 테, left: 테, right: 테 }, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: [글(t, o)] });
const 표 = (폭들, 머리, 줄들, 머리색) => new Table({ width: { size: 폭들.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: 폭들, rows: [
  new TableRow({ tableHeader: true, children: 머리.map((t, i) => 칸(t, 폭들[i], { 바탕: 머리색, 굵게: true, 가운데: true, 색: 머리색 === '1F3864' ? 'FFFFFF' : '111111' })) }),
  ...줄들.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => { const 노랑 = typeof c === 'object'; return 칸(노랑 ? c.t : c, 폭들[i], { 바탕: 노랑 ? 'FFF2A8' : undefined, 가운데: i === 0 && 폭들[0] < 900 }); }) })) ] });
const 일 = [
  ['1', '보도자료 기자명 변경', '기자 1인당 월 기사량이 기준을 넘으면 감점되므로 한 기자에게 몰린 보도자료를 나눔', '2~11월 보도자료 2,967건의 기자명과 본문 첫머리 표기를 변경', '2,935건 변경 완료. 32건은 공개되지 않은 기사라 대상에서 제외. 실패 없음'],
  ['2', '12월 천성남 기자 기사량 조정', '12월 기사가 100건으로 88건 기준을 넘음', '12월 13~14일 대전 지역 보도자료 12건을 이지효 기자로 변경', { t: '천성남 기자 88건, 이지효 기자 12건. 1~11월은 88건을 넘는 기자가 없음(최대 83건)' }],
  ['3', '유사도 측정', '다른 언론사보다 늦게 나간 비슷한 기사는 자체기사로 인정받지 못함', '2~11월 보도자료 10,619건과 자체기사 7,081건을 프로젝트 지침 기준(85% 이상 겹치는 문장이 55% 이상)으로 측정', '기준을 넘은 보도자료 53건, 자체기사 1건'],
  ['4', '유사도 높은 기사 고쳐 쓰기', '기준을 넘은 기사를 자체기사로 만들기 위함', '보도자료 53건을 지침대로 다시 써서 저장. 제목은 그대로, 사실·숫자·인용은 원문대로', { t: '저장 뒤 공개된 본문으로 다시 측정해 53건 모두 기준 안(가장 높은 기사 15%)' }],
  ['5', '인사 명단 기사 분류 변경', '「충북교육청, 교육공무원 509명 인사」는 명단 75줄 때문에 고쳐 써도 유사도가 내려가지 않음', '사회 > 교육에서 사람들 > 인사로 이동. 본문과 기자명은 그대로', '이동 완료'],
  ['6', '결혼·부음·인사 기사 분류 변경', '네 줄 미만의 짧은 기사는 자체기사로 인정받지 못하므로 사람들 섹션에 두어야 함', '다른 섹션에 있던 결혼 4건, 부음 1건, 인사 1건을 사람들 섹션으로 이동', '6건 이동 완료'],
  ['7', '같은 날 사람들 기사 묶기', '같은 날 같은 종류 기사가 여러 건이면 짧은 기사 건수만 늘어남', '올해 사람들 섹션 135건을 조사해 같은 날 같은 종류(결혼·부음·인사·오신 손님)를 1건으로 합침. 합쳐진 기사는 삭제하지 않고 공개에서만 내림', '19개 날짜에서 47건을 19건으로 묶음. 28건 공개 내림. 원문 내용은 빠짐없이 합친 기사에 들어 있음'],
  ['8', '「중부매일」 바이라인 산정 규칙', '네이버 규정은 외부 필진을 1명으로 합산함', '외부칼럼은 외부 필진 1명, 사설·사람들은 내부 필진 1명으로 산정. 기사량 집계 도구 13개가 시작할 때 이 규칙을 먼저 확인하도록 장치를 넣음', '올해 외부 필진 최대 72건(6월), 내부 필진 최대 87건(1월)'],
  ['9', '기준값 산정', '1인당 기사량이 기준값의 2배를 넘으면 감점', '제휴 언론사 30곳의 2026년 9월 기사를 기사 합계 ÷ 기자 합계로 계산. 2월·5월·11월을 추가로 수집하는 중', '9월 기준값 44.0건, 2배 88건(30곳 표본 추정치). 중부매일은 88건으로 관리. 4개월 합산값은 수집이 끝나면 보고'],
];
const 정정 = [
  ['고칠 기사 167건', '처음 47건, 빠졌던 126건 추가 측정 뒤 최종 보도자료 53건', '12월 11~13일에 이미 고쳐 쓴 120건을 옛 측정값으로 다시 셌음'],
  ['기자명 변경 실패 32건', '실패 0건', '32건은 공개되지 않은 기사라 일부러 제외한 것'],
  ['자체기사 2건 초과', '1건', '아산시 무역수지 기사는 12월 12일에 이미 고쳐 써서 0%였음'],
  ['기준값 49.1건 · 2배 98.3건', '44.0건 · 2배 88건', '49.1건은 언론사별 1인당 값을 다시 평균한 값(평균의 평균)이라 11월 25일 사장님 판정과 어긋남'],
];
const doc = new Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 850, bottom: 850, left: 850, right: 850 } } }, children: [
  글('중부매일 네이버 제휴 심사 대비 작업 마무리 보고 (2026년 12월 19일)', { 크기: 30, 굵게: true, 색: '1F3864' }),
  글('지시하신 네이버 관련 작업을 모두 마쳤습니다. 왜 했는지와 무엇을 했는지를 표로 정리했습니다.', { 크기: 20 }),
  글(''),
  표([700, 2300, 3600, 4400, 4100], ['번호', '작업', '왜 했나', '무엇을 했나', '결과'], 일, '1F3864'),
  글(''),
  글('앞서 보고한 수치 가운데 바로잡은 것', { 크기: 24, 굵게: true, 색: '1F3864' }),
  표([3600, 5200, 6300], ['앞선 보고', '바른 내용', '이유'], 정정, 'E7ECF5'),
  글(''),
  글('이후 일정', { 크기: 24, 굵게: true, 색: '1F3864' }),
  글('12월 23일 심사 대상 기간이 발표되면 그 기간에 맞춰 제출 목록을 만듭니다.', { 크기: 20 }),
  글('12월 기사량은 매일 01시 구글 시트 갱신 때 88건 기준으로 확인합니다.', { 크기: 20 }),
] }] });
fs.writeFileSync(process.argv[2], await Packer.toBuffer(doc)); console.log('wrote', process.argv[2]);
