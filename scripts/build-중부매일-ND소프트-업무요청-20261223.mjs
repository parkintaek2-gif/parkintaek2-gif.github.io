#!/usr/bin/env node
// ND소프트에 보낼 업무요청서(워드): 멈춘 지역 영역, 중부매일TV, 고충처리인 내역.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const D = createRequire(import.meta.url)('docx'); const F = '맑은 고딕';
const p = (t, o = {}) => new D.Paragraph({ keepNext: !!o.h, alignment: o.c ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h ? 220 : 0, after: o.h ? 90 : 60 }, children: [new D.TextRun({ text: t, font: F, size: o.s || (o.h ? 24 : 20), bold: !!(o.h || o.굵), color: o.h || o.색 ? '1F3A68' : undefined })] });
const tb = (폭, 줄) => new D.Table({ width: { size: 폭.reduce((a, b) => a + b), type: D.WidthType.DXA }, columnWidths: 폭, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: 줄.map((r, i) => new D.TableRow({ tableHeader: !i, cantSplit: true, children: r.map((t, j) => new D.TableCell({ width: { size: 폭[j], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 70, bottom: 70, left: 90, right: 90 }, shading: i ? undefined : { fill: '1F3A68', type: D.ShadingType.CLEAR, color: 'auto' }, children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ text: t, font: F, size: 18, bold: !i, color: i ? undefined : 'FFFFFF' })] })] })) })) });
const 줄 = fs.readFileSync('docs/보고/중부매일-고충처리인-추가내역-20261223.txt', 'utf8').split('</tr>').filter((x) => x.includes('<td>')).map((x) => [...x.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((m) => m[1]));
if (줄.length !== 4) throw new Error('고충처리인 줄 수 ' + 줄.length);
const c = [
  p('홈페이지 수정 업무요청서', { c: 1, s: 32, 굵: 1, 색: 1 }), p('중부매일(jbnews.com) · 2026년 12월 23일', { c: 1, s: 18 }),
  p('1. 첫 화면 지역 영역이 11월 26일 기사에 멈춰 있음', { h: 1 }),
  p('증상: 11월 27일 섹션 개편 뒤 아래 네 영역에 새 기사가 나오지 않습니다.'),
  p('원인: 자동 노출 상자가 삭제된 옛 섹션에 연결되어 있습니다. 「MORE」 링크도 옛 섹션 주소입니다.'),
  p('요청: 상자의 노출 섹션과 「MORE」 링크를 아래 새 섹션으로 바꿔 주십시오.'),
  tb([2700, 1100, 2300, 3500], [['영역(PC 메인)', '상자 번호', '현재 연결(삭제됨)', '변경할 섹션'], ['지역 주요뉴스', '73', 'S1N28', '충청 S1N32'], ['지역소식 · 대전·충남', '86', 'S2N179', '충남 S2N206 (영역 이름도 「충남」)'], ['지역소식 · 세종', '87', 'S2N178', '대전·세종 S2N205 (영역 이름도 「대전·세종」)'], ['지역소식 · 충북', '88', 'S2N177', '충북 S2N204']]),
  p('모바일 메인에도 옛 섹션 주소가 3곳 남아 있습니다. 같은 기준으로 함께 바꿔 주십시오.', {}),
  p('2. 첫 화면 「중부매일TV」 영역이 비어 있음', { h: 1 }),
  p('증상: PC 메인의 상자 143번에 제목만 나오고 기사가 나오지 않습니다.'),
  p('확인한 내용: 중부매일TV 섹션(S1N27)의 최신 기사 3건을 노출하는 설정인데, 5월 25~28일 기사 3건이 저장된 채 바뀌지 않습니다. 정상 작동하는 스포츠·인터뷰 상자는 기사 유형 값이 「A」이고, 이 상자는 「N」입니다.'),
  p('요청: 최신 기사 3건이 자동으로 갱신되도록 복구하고, 원인을 알려 주십시오.'),
  p('3. 고충처리인 내역 4건 추가', { h: 1 }),
  p('위치: https://www.jbnews.com/com/complaint-1.html 의 「고충처리인 내역」 표'),
  p('요청: 26.02.24 줄은 기존 26.02.24 두 줄 아래에, 나머지 세 줄은 마지막 줄(26.03.24) 아래에 넣어 주십시오. 내용은 아래 표와 같습니다.'),
  tb([1000, 1500, 3100, 4100], [['일시', '독자명', '내용', '처리내용'], ...줄.map((r) => r.map((x) => x.replace('html?idxno', 'html ?idxno').replace('html ?', 'html\u200B?')))]),
  p('4. 완료 확인', { h: 1 }),
  p('· 지역 네 영역에 당일 기사가 나오고 「MORE」를 누르면 새 섹션 목록이 열리는지'),
  p('· 중부매일TV 영역에 최신 기사 3건이 나오는지'),
  p('· PC와 모바일에서 모두 같은지'),
  p('처리 희망: 네이버 제휴 심사 접수 전. 심사가 끝날 때까지 정상 노출이 필요하므로 가능한 한 빨리 처리해 주십시오.'),
];
fs.writeFileSync(process.argv[2], await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1100, right: 1100 } } }, children: c }] })));
