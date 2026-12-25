#!/usr/bin/env node
// Trial score for the Naver review with the website work reflected, item by item. node <this> <out.docx>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageOrientation } = D;
const F = '맑은 고딕', NAVY = '1D3A6B';
const t = (s, o = {}) => new TextRun({ text: s, font: F, size: o.size || 19, bold: o.bold, color: o.color });
const p = (s, o = {}) => new Paragraph({ alignment: o.align, keepNext: o.keepNext, spacing: { after: o.after ?? 90, before: o.before ?? 0, line: 300 }, children: [t(s, o)] });
const h = (s) => p(s, { size: 23, bold: true, color: NAVY, before: 260, after: 110, keepNext: true });
const bd = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cell = (c, w, hd, left) => { const o = typeof c === 'object' ? c : { g: c }; return new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 30, bottom: 30, left: 90, right: 90 }, borders: { top: bd, bottom: bd, left: bd, right: bd }, shading: hd ? { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' } : o.y ? { type: ShadingType.CLEAR, fill: 'FFF2CC', color: 'auto' } : undefined, children: String(o.g).split('\n').map((l) => new Paragraph({ alignment: left && !hd ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { line: 270 }, children: [t(l, { size: 17, bold: hd || o.b, color: hd ? 'FFFFFF' : undefined })] })) }); };
const tb = (W, rows, leftCols = []) => new Table({ width: { size: W.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: W, rows: rows.map((r, i) => { if (r.length !== W.length) throw new Error('칸 수 ' + JSON.stringify(r)); return new TableRow({ tableHeader: i === 0, cantSplit: true, children: r.map((c, j) => cell(c, W[j], i === 0, leftCols.includes(j))) }); }) });
const y = (g) => ({ g, y: true, b: true });
const N = ['A-1 사실 검증, 사실·의견 분리', 'A-2 출처·취재원의 투명성', 'A-3 제작 정보 표기', 'B-1 사회적 의제·여론 형성', 'B-2 선정적·자극적 보도 제한', 'B-3 피해자 보호', 'C-1 보도의 균형', 'C-2 반론 기회 부여', 'D-1 약자·소수자 입장 배려', 'D-2 의제와 시각 다양성', 'E 지역성', 'F-1 제목·본문 일치, 교열', 'F-2 전재·번역의 투명성', 'F-3 후속 조치', 'G-1 새로운 사실 발굴', 'G-2 완성도 높은 구성', 'G-3 깊이 있는 맥락', 'G-4 입체적 취재·균형성', 'G-5 공익적 성과', 'H 광고윤리', 'I 이용자 편의성'];
const 배 = [2, 2, 1, 2, 2, 1, 2, 2, 2, 2, 4, 1, 1, 1, 2, 2, 2, 2, 2, 10, 5];
const 나 = [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 1.0, 1.2, 1.2, 1.2, 2.8, 0.4, 0.6, 0.8, 1.2, 1.2, 1.2, 1.2, 1.2, 10, 4.01];
const 중전 = [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 1.0, 1.2, 1.2, 1.2, 2.8, 0.4, 0.6, 0.8, 1.2, 1.2, 1.2, 1.2, 1.2, 9.51, 3.68];
const 중 = [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 1.0, 1.4, 1.2, 1.2, 2.8, 0.4, 0.6, 0.8, 1.2, 1.2, 1.2, 1.2, 1.2, 9.67, 4.01];
const 근 = { 6: '쟁점 요약표. 전문가 입장은 없음', 7: '답변 사례 12건과 답변 보도일 공개', 8: '당사자 발언 16건. 기존 기사를 모은 것이어서 단계는 유지', 10: '32곳 해설 문장과 그래프. 앞선 채점과 같은 값', 13: '정정·반론 메뉴, 이후 경과 표시', 17: '반대쪽 입장이 없는 기사 7편에서 3편으로 감소. 단계는 유지', 19: '「광고」 표시. 판매 정보 점검 자료는 아직 없음', 20: '그래프 64개 반영. 로딩은 첫 화면 8.3초, 기사 7.5초' };
const r2 = (x) => Math.round(x * 100) / 100, S = (a) => r2(a.reduce((x, v) => x + v, 0)), f2 = (x) => x.toFixed(2);
if (배.reduce((a, b) => a + b, 0) !== 50 || S(나) !== 35.21 || S(중전) !== 34.39 || S(중) !== 35.08) throw new Error('합계 ' + S(나) + ' ' + S(중전) + ' ' + S(중));
const doc = [p('중부매일 네이버 심사 가채점 (홈페이지 작업 반영, 수정본)', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 160 }),
  p('12월 25일 밤까지 끝낸 작업을 반영했습니다. 작업 번호는 함께 보낸 「홈페이지 작업 목록 수정본」의 번호입니다. ND소프트 설치 대기 항목은 설치됐다고 전제했습니다.'),
  h('1. 결론'),
  tb([3000, 1500, 1700, 1700, 6000], [['채점한 곳', '정량', '추가 작업 전', '추가 작업 뒤', '설명'],
    [y('중부계정'), y('50.0'), y('84.39'), y(f2(50 + S(중))), y('추가 작업 목록을 주고 직접 다시 채점받은 값. 범위 80.5~87.7점')],
    [y('5번'), y('50.0'), y('84.55'), y(f2(50 + S(나))), y('모바일 로딩이 6초 이하로 줄면 85.87점')],
    ['제미나이', '50.0', '85.60', '다시 채점하지 않음', '21시 50분 지시문(작업 11가지)으로 채점한 값. 그 뒤 추가한 작업은 반영되지 않음'],
    [y('ChatGPT'), y('50.0'), y('81.85'), y('82.25'), y('추가 작업을 모두 주고 다시 채점받은 값. 항목 A~G는 22.2점으로 네 곳 중 가장 높음. 광고윤리와 이용자 편의성을 2단계로 둠. 광고윤리가 1단계면 85.55점, 둘 다 1단계면 87.20점')]], [4]),
  p('', { after: 40 }),
  p('· 다시 채점한 세 곳 가운데 중부계정과 5번은 85점을 넘었지만 여유가 0.1~0.2점이고, ChatGPT는 82.25점으로 2.75점 모자랍니다. 차이는 광고윤리(10점)와 이용자 편의성(5점)을 2단계로 본 데서 나옵니다. 2점 항목 하나가 한 단계 내려가면 0.4점이 빠집니다.'),
  p('· 제미나이의 값에는 그 뒤 추가한 작업(변화지도 해설과 그래프, 당사자 발언, 요약표, 배너 1.7MB, 심층보도 4번째 교체)이 반영되지 않았습니다. 다시 채점받을 지시문은 저장소의 「프롬프트-재가채점2-20261225.txt」입니다.'),
  p('· 정량 50점은 자체기사 비율 15점, 심층보도 24편 인정이 전제입니다.'),
  h('2. 추가 작업이 점수에 준 영향 (중부계정 판단)'),
  tb([4200, 1500, 8200], [['작업', '점수 변화', '이유'],
    ['충청 변화지도에 해설 문장과 그래프 추가 (목록 8번)', '+0.33', '인포그래픽 판단이 2단계에서 1단계와 2단계 사이로 상승. 지역성 +0.40은 앞선 채점에 이미 반영'],
    ['반론·후속보도 모음 요약표와 답변 보도일 (목록 9번)', '+0.20', '반론 기회 부여를 2단계와 3단계 사이로 판단'],
    ['「광고」 표시의 세부 기준 재판정', '+0.16', '오인 광고와 영역 구분을 1단계로 판단. 판매 정보는 점검 자료가 없어 중간값'],
    ['쟁점 요약표 (목록 9번)', '0', '긍정적이나 이해당사자가 아닌 전문가 입장이 없어 단계 유지'],
    ['함께 사는 충청의 당사자 발언 16건 (목록 6번)', '0', '3단계를 유지하는 근거. 기존 기사를 모은 것이어서 단계는 그대로'],
    ['심층보도 교체 (목록 22번)', '0', '3편 교체 기준으로 채점. 4단계로 내려갈 위험은 줄었으나 반대쪽 입장이 없는 기사가 남음. 채점 뒤 1편을 더 교체해 지금은 3편 남음'],
    ['기획·연재 페이지, 첫 화면 기획·탐사 목록 (목록 7번, 14번)', '0', '심층보도 항목은 제출한 24편만 평가(규정 제9조 제3항)'],
    ['모바일 배너 축소 (목록 20번)', '0', '10.6초에서 8.3초로 줄었으나 약 6초 기준을 아직 넘음'],
    [y('합계'), y('+0.69'), y('84.39점에서 85.08점')]], [0, 2]),
  h('3. 정성평가 세부 항목별 점수 (50점)'),
  tb([3600, 900, 1300, 1700, 1700, 5200], [['항목', '배점', '5번', '중부계정 (전)', '중부계정 (뒤)', '추가 작업 뒤 판단 근거'], ...N.map((n, i) => [n, String(배[i]), String(나[i]), String(중전[i]), 중[i] !== 중전[i] ? y(String(중[i])) : String(중[i]), 근[i] || '변동 없음']), [y('합계'), y('50'), y(f2(S(나))), y(f2(S(중전))), y(f2(S(중))), y('')]], [0, 5]),
  h('4. 남은 일과 올릴 수 있는 점수 (중부계정 제안)'),
  tb([5200, 1500, 7200], [['할 일', '최대 효과', '진행'],
    ['모바일 로딩을 6초 아래로 단축', '+0.66', '사진 지연 로딩, 분석 스크립트 중복 제거, 연재 영역 사진 축소를 12월 28일 ND소프트 요청에 포함'],
    ['기사 화면에서 충청 변화지도로 연결', '+0.73', '기사 화면 틀에 해당 시·군·구 링크를 붙이는 방식. ND소프트 요청에 포함'],
    ['반대쪽 입장이 없는 심층보도 3편 추가 교체', '+0.40', '1편은 교체 완료(오창 지식산업센터 건립 논란 上). 남은 3편은 3개월 기사에서 후보를 더 찾음'],
    ['기사 내 판매 정보 점검 자료 작성', '+0.33', '3개월 6,023건 제목 조사 완료(판매 성격 79건, 그중 보도자료 51건). 본문 확인과 정리 진행'],
    ['충청 쟁점에 전문가 의견 추가', '+0.20', '근거 기사 58건에서 이해당사자가 아닌 전문가 발언을 찾지 못함. 새 취재 기사가 있어야 가능']], [0, 2]),
  h('5. 계산 기준'),
  p('· 단계별 점수는 5단계 항목에서 한 단계마다 배점의 20%씩 차이가 난다고 가정했습니다. 규정에는 단계별 점수가 적혀 있지 않습니다.'),
  p('· 단계는 다른 신청사와 비교하는 상대평가여서(규정 제7조 제7항) 모든 값은 추정입니다.'),
  p('· 부칙 특례에 따라 2027~2029년에는 85점 이상이 2개사 미만이면 과락이 아닌 곳 가운데 총점이 높은 2개사를 선정합니다.')];
fs.writeFileSync(process.argv[2], await Packer.toBuffer(new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1000, right: 1000 } } }, children: doc }] }))); console.log(50 + S(나), 50 + S(중));
