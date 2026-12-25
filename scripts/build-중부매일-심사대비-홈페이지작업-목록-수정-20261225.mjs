#!/usr/bin/env node
// List of website work done for the Naver review, with the reason and the review item for each. node <this> <out.docx>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageOrientation } = D;
const F = '맑은 고딕', NAVY = '1D3A6B';
const t = (s, o = {}) => new TextRun({ text: s, font: F, size: o.size || 19, bold: o.bold, color: o.color });
const p = (s, o = {}) => new Paragraph({ alignment: o.align, keepNext: o.keepNext, spacing: { after: o.after ?? 90, before: o.before ?? 0, line: 300 }, children: [t(s, o)] });
const h = (s) => p(s, { size: 23, bold: true, color: NAVY, before: 260, after: 110, keepNext: true });
const bd = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cell = (g, w, hd, left) => new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 50, bottom: 50, left: 90, right: 90 }, borders: { top: bd, bottom: bd, left: bd, right: bd }, shading: hd ? { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' } : undefined, children: String(g).split('\n').map((l) => new Paragraph({ alignment: left && !hd ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { line: 270 }, children: [t(l, { size: 17, bold: hd, color: hd ? 'FFFFFF' : undefined })] })) });
const W = [500, 3500, 4300, 2900, 2700];
const tb = (rows) => new Table({ width: { size: W.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: W, rows: [['번호', '작업', '작업한 이유', '심사 항목', '상태'], ...rows].map((r, i) => { if (r.length !== 5) throw new Error('칸 수 ' + r[1]); return new TableRow({ tableHeader: i === 0, cantSplit: true, children: r.map((c, j) => cell(c, W[j], i === 0, j === 1 || j === 2)) }); }) });
const ND = 'ND소프트 설치 대기', ND2 = 'ND소프트 적용 대기';
const S = [
  ['1. 새로 만든 페이지', [
    ['충청 변화지도\n(첫 화면·모바일·충청 분야의 지도와 하위 8개 페이지)', '충청 32개 시·군·구의 인구, 예산, 교육, 돌봄, 생활 지표를 지도와 표로 정리해 지역 밀착 보도를 한 화면에서 보여 주기 위해서입니다.', 'E 지역성 (4점)\nI 이용자 편의성 (인포그래픽)', '제작 완료\n' + ND],
    ['충청 쟁점 페이지', '의견이 나뉘는 현안의 찬성, 반대, 조건부 의견을 나란히 정리해 한쪽 주장만 싣지 않는다는 점을 보여 주기 위해서입니다.', 'C-1 보도의 균형 (2점)\nD-2 의제와 시각 다양성 (2점)', '제작 완료\n' + ND],
    ['반론·후속보도 모음\n(답변과 반박 12건, 보도 뒤에 달라진 일 5건, 바로잡은 기록 5건)', '비판받은 당사자의 답변을 실은 기사와, 보도 뒤 조치가 나온 사례를 모아 보여 주기 위해서입니다. 12건 중 6건은 제출한 심층보도입니다.', 'C-2 반론 기회 부여 (2점)\nF-3 후속 조치 (1점)\nG-5 공익적 성과 (2점)', '제작 완료\n' + ND],
    ['반론이나 정정을 요청하는 방법 안내\n(반론·후속보도 모음 맨 위)', '윤리강령 제6조와 고충처리인, 불편신고로 연결해 독자가 반론을 신청하는 방법을 바로 찾게 하기 위해서입니다.', 'C-2 반론 기회 부여 (2점)\nI 이용자 편의성', '제작 완료\n' + ND],
    ['변화지도의 자료 갱신일, 출처, 기준 연도, 갱신 기록 표시', '지표마다 출처와 기준 시점을 밝혀 자료의 신뢰도를 높이기 위해서입니다.', 'A-2 출처의 투명성 (2점)\nI 이용자 편의성 (인포그래픽)', '제작 완료\n' + ND],
    ['함께 사는 충청 페이지\n(노동자 15건, 노인 6건, 장애인 6건, 아동·청소년 6건, 이주민 3건)', '사회적 약자의 처지에서 쓴 보도 36건을 대상별로 모았습니다. 16건에는 기사에 실린 당사자 발언을 그대로 옮겼고, 6건에는 기사에 적힌 이후 경과를 표시했습니다.', 'D-1 약자·소수자 입장 배려 (2점)\nF-3 후속 조치 (1점)', '제작 완료\n' + ND],
    ['기획·연재 페이지\n(연재 9묶음 32건)', '3개월 동안 이어서 보도한 연재를 묶음별로 모아 한 주제를 계속 취재한 사실을 보여 주기 위해서입니다.', 'B-1 사회적 의제·여론 형성 (2점)\nD-2 의제와 시각 다양성 (2점)', '제작 완료\n' + ND],
    ['변화지도 지역 페이지 32곳에 해설 문장과 그래프 추가\n(해설 3문장, 주민등록 인구 추이, 32곳 중앙값 비교)', '수치만 나열하지 않고 5년 변화와 순위, 다른 지역과의 차이를 문장과 그래프로 설명하기 위해서입니다. 기사 수치와 기준이 다른 청주와 천안에는 차이의 이유와 해당 기사 링크를 넣었습니다.', 'E 지역성 (4점)\nI 이용자 편의성 (인포그래픽)', '제작 완료\n' + ND],
    ['쟁점 페이지와 반론·후속보도 모음 상단에 요약표 추가', '쟁점별 찬성, 반대, 다른 의견과 문제 제기에 답변한 기관을 표 하나로 먼저 보여 주기 위해서입니다.', 'C-1 보도의 균형 (2점)\nC-2 반론 기회 부여 (2점)', '제작 완료\n' + ND],
    ['변화지도의 시·군·구마다 관련 기사 연결', '지도에서 그 지역을 다룬 중부매일 기사로 바로 이동하게 하기 위해서입니다.', 'E 지역성 (4점)', '제작 완료\n' + ND],
  ]],
  ['2. 메뉴와 안내', [
    ['PC 하단 메뉴에 「정정·반론보도」 추가', '정정과 반론 보도 목록을 모든 화면에서 한 번에 찾게 하기 위해서입니다.', 'F-3 후속 조치 (1점)\nI 이용자 편의성', '요청 완료\n' + ND2],
    ['모바일 하단에 메뉴 9개와 발행 정보 추가\n(윤리강령, 고충처리인, 정정·반론보도, 독자권익위원회, 약관과 정책 5개)', '모바일에서는 「매체소개」를 누른 다음 화면에서만 고충처리인이 보였습니다. 모든 화면에서 보이게 하기 위해서입니다.', 'I 이용자 편의성 (이용자 보호)', '요청 완료\n' + ND2],
    ['모바일 전체메뉴와 「매체소개」 화면 메뉴에 「정정·반론보도」 추가', '위와 같습니다.', 'F-3 후속 조치 (1점)\nI 이용자 편의성', '요청 완료\n' + ND2],
    ['PC 첫 화면에 「기획·탐사」 목록 신설\n(12월 자체 취재 기사 4건, 연재 제외)', '감시와 검증 기사가 첫 화면에서 바로 보이게 하기 위해서입니다. 새 기사가 나오면 5번이 교체합니다.', 'B-1 사회적 의제·여론 형성 (2점)', '적용 완료\n(CMS 편집에서 직접 추가)'],
    ['PC 첫 화면 「지역소식」 영역을 위쪽으로 이동', '지역 기사가 첫 화면에서 더 일찍 보이게 하기 위해서입니다.', 'E 지역성 (4점)', '적용 완료\n(CMS 편집에서 직접 변경)'],
  ]],
  ['3. 광고', [
    ['광고 배너 영역에 「광고」 표시\n(PC 상단, PC 첫 화면 롤링 배너, 모바일 첫 화면. 자사 안내 배너는 제외)', '기사와 광고를 구분하고, 광고를 기사나 안내로 오인하지 않게 하기 위해서입니다.', 'H 광고윤리 (10점)\n기사와 광고 영역 구분, 오인 광고', '요청 완료\n' + ND2],
    ['배너 이미지 대체 문구(alt)에 배너 이름 입력', '지금은 모두 비어 있어, 화면을 읽어 주는 프로그램이 배너 내용을 알 수 없습니다.', 'H 광고윤리 (10점)\nI 이용자 편의성', '요청 완료\n' + ND2],
    ['광고와 가독성 실측\n(PC·모바일 10개 화면)', '본문을 가리는 광고, 팝업, 고정 광고, 외부 광고 코드가 있는지 확인하기 위해서입니다. 모두 0건이었습니다.', 'H 광고윤리 (10점)\n광고 가독성, 기사 가독성', '측정 완료'],
  ]],
  ['4. 로딩 속도', [
    ['모바일 로딩 속도 측정\n(첫 화면, 기사, 목록 3종, 변화지도)', '규정 제11조의 「약 6초」 기준을 넘는 화면이 있는지 확인하기 위해서입니다. 첫 화면만 크게 넘었습니다.', 'I 이용자 편의성 (5점)\n제11조 ⑧ 로딩 속도', '측정 완료'],
    ['모바일 첫 화면 현대백화점 배너 용량 축소\n(9.2MB에서 1.7MB로, 두 차례)', '첫 화면 전송량의 3분의 2를 차지해 로딩을 늦추는 원인이었습니다. 교체 뒤 14.8초가 8.3초로 줄었습니다.', 'I 이용자 편의성 (5점)\n제11조 ⑧ 로딩 속도', '적용 완료\n(CMS 배너관리에서 직접 교체)'],
    ['화면 아래쪽 이미지를 나중에 받게 하는 설정, 방문자 분석 스크립트 중복 제거, 연재 영역 사진 축소', '첫 화면이 8.3초, 기사가 7.5초로 아직 6초를 넘습니다. 남은 원인은 사진을 처음부터 모두 받는 구조, 두 번씩 들어간 분석 스크립트(1.6MB), 연재 영역의 원본 사진입니다.', 'I 이용자 편의성 (5점)\n제11조 ⑧ 로딩 속도', '12월 28일 설치 점검 뒤 ND소프트에 요청 예정'],
  ]],
  ['5. 심층보도 제출 목록', [
    ['심층보도 24편 가운데 4편 교체\n(정치 4, 경제 1, 사회 9, 생활/문화 3, 스포츠 7)', '반대쪽 입장이 없던 4편(이장님 下, 세종시교육청 예산 부족, 지방우대지수 下, 은퇴 없는 시대 下)을 빼고 당사자 해명과 관리 기관 답변이 실린 4편(충북청주FC 유소년팀 2편, 법주사 특별감사, 오창 지식산업센터 건립 논란 上)을 넣었습니다. 반대쪽 입장이 없는 기사가 7편에서 3편으로 줄었습니다. 분야마다 1편 이상인 기준은 충족합니다.', 'G-4 입체적 취재·균형성 (2점)', '목록 작성 완료\n(12월 28일 제출용 엑셀에 반영)'],
  ]],
  ['6. 윤리강령과 제작 정보 표기', [
    ['윤리강령 제10항 신설\n(AI 활용과 사진 출처 표기)', '제작 정보 표기 원칙을 규정으로 두기 위해서입니다.', 'A-3 제작 정보 표기 (1점)', '게재 완료'],
    ['제10항 적용 시점 문구 정정\n(윤리강령, 고충처리인 안내, 활동상황 3곳)', '「11월 14일 이후 기사부터 적용(12월 게재)」으로 고쳐, 제출 자료가 사실과 다르게 읽히지 않게 하기 위해서입니다.', 'A-3 제작 정보 표기 (1점)\n제7조 ⑨ 허위 자료 방지', '요청 완료\n' + ND2],
  ]],
];
let n = 0; const doc = [p('중부매일 네이버 심사 대비 홈페이지 작업 목록', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 160 })];
for (const [ti, rows] of S) { doc.push(h(ti)); doc.push(tb(rows.map((r) => [String(++n), ...r]))); }
doc.push(h('상태별 건수')); const cnt = {}; for (const [, rows] of S) for (const r of rows) { const k = r[3].split('\n').pop().replace(/\(.*\)/, '').trim() || r[3]; const key = /설치 대기/.test(r[3]) ? 'ND소프트 설치 대기' : /적용 대기/.test(r[3]) ? 'ND소프트 적용 대기' : /요청 예정/.test(r[3]) ? '12월 28일 뒤 요청 예정' : '완료 (적용, 게재, 측정, 목록 작성)'; cnt[key] = (cnt[key] || 0) + 1; }
for (const [k, v] of Object.entries(cnt)) doc.push(p('· ' + k + ': ' + v + '건', { after: 40 }));
fs.writeFileSync(process.argv[2], await Packer.toBuffer(new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1000, right: 1000 } } }, children: doc }] }))); console.log(n, JSON.stringify(cnt));
