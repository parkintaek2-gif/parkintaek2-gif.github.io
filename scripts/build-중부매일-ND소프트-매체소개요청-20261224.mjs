#!/usr/bin/env node
// ND소프트 업무요청서(워드): 연혁 2025·2026년 추가, 조직도 교체, 고충처리인 표 오타. 「처리 희망」 문장은 넣지 않는다(사장님 2026-12-24).
//   node scripts/build-중부매일-ND소프트-매체소개요청-20261224.mjs <낼 파일>
//   node scripts/build-중부매일-ND소프트-매체소개요청-20261224.mjs --대조     오타의 「지금」 표기가 실제 페이지에 있는지 본다
import fs from 'node:fs'; import { createRequire } from 'node:module';
const 오타 = [
  ['안내문', '고충처리인제 운영합니다.', '고충처리인제를 운영합니다.'], ['안내문', '이 해당사자들의', '이해당사자들의'],
  ['24.02.07', '정형외과,내과의원', '정형외과·내과의원'], ['24.02.07', '기사와 광고의 혼돈우려', '기사와 광고의 혼동 우려'],
  ['24.02.14', '3월4일', '3월 4일'], ['24.03.25', '돌봄.교육은', '돌봄·교육은'], ['24.04.29', '6% P우세', '6%P 우세'],
  ['24.10.21', '증평아파트서', '증평 아파트서'], ['24.10.21', '포현, 장소 방법등을 제목과 기사에 노출됐다는', '표현, 장소, 방법 등을 제목과 기사에 노출했다는'],
  ['25.03.05', '충북지사.원건설', '충북지사·원건설'], ['25.03.05', '3월26일자', '3월 26일자'],
  ['25.03.25', '자녀2명과', '자녀 2명과'], ['25.03.25', "신청'제목의", "신청' 제목의"], ['25.03.25', '극단적선택', '극단적 선택'],
  ['25.05.27', '중.경상', '중·경상'], ['25.05.27', '범조동기', '범죄 동기'], ['25.05.27', '보도에 있엇', '보도에 있어'], ['25.05.27', '적시하는것은', '적시하는 것은'], ['25.05.27', '연관짖게', '연관 짓게'],
  ['25.07.22', '연쇄방화후', '연쇄방화 후'], ['25.07.22', "투신' 용어 순화", "'투신' 용어 순화"],
  ['25.07.23', '처남,연쇄 방화 후', '처남, 연쇄방화 후'], ['25.07.23', '투신 가시의 영상', '투신 기사의 영상'], ['25.07.23', '화사건 피해자의', '방화 사건 피해자의'],
  ['25.09.23', '언론중재위원회 충북중재', '언론중재위원회 충북중재부'], ['25.09.23', '소방서.닭장', '소방서·닭장'], ['25.09.23', '적반 하장', '적반하장'],
  ['25.09.25', '감리단자', '감리단장'], ['25.09.25', '치료중', '치료 중'],
  ['25.12.15', '작은제목', '작은 제목'], ['25.12.15', '장애아동학대', '장애아동 학대'],
  ['26.02.24', '노영민,신용한,국힘 김영환', '노영민·신용한·국힘 김영환'], ['26.02.24', '노영민, 신용한 국힘 김영환', '노영민·신용한·국힘 김영환'],
  ['26.03.24', '이장섭 전체. 민주당', '이장섭 전체·민주당'], ['26.03.24', '윤후보', '윤 후보'], ['26.03.24', '오인할 만한 제목 뽑았다는', '오인할 만한 제목을 뽑았다는'],
];
if (process.argv[2] === '--대조') {
  const h = (await (await fetch('https://www.jbnews.com/com/complaint-1.html')).text()).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
  const 없음 = 오타.filter((x) => !h.includes(x[1])); console.log('오타', 오타.length, '페이지에 없음', 없음); process.exit(0);
}
const D = createRequire(import.meta.url)('docx'); const 낼곳 = process.argv[2]; const F = '맑은 고딕';
const run = (t, o = {}) => new D.TextRun({ text: t, font: o.f || F, size: o.s || 20, bold: !!o.b, color: o.c });
const p = (t, o = {}) => new D.Paragraph({ pageBreakBefore: !!o.n, keepNext: !!(o.h || o.k), alignment: o.m ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h && !o.n ? 220 : 0, after: 80 }, children: [run(t, { s: o.s || (o.h ? 24 : 20), b: o.h || o.b, c: o.h ? '1F3864' : undefined })] });
const 칸 = (t, w, o = {}) => new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, shading: o.bg ? { type: D.ShadingType.CLEAR, fill: o.bg } : undefined, margins: { top: 45, bottom: 45, left: 90, right: 90 }, children: t.split('\n').map((x) => new D.Paragraph({ alignment: o.l ? undefined : D.AlignmentType.CENTER, children: [run(x.replace(/\t/g, '    '), { b: o.b, s: o.s || 18, f: o.f })] })) });
const 표 = (w, r) => new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: r.map((x, i) => new D.TableRow({ cantSplit: true, tableHeader: !i, children: x.map((t, j) => 칸(t, w[j], { bg: i ? undefined : 'D9E2F3', b: !i || !j })) })) });
const 상자 = (t) => new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: [9600], layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: [new D.TableRow({ cantSplit: true, children: [칸(t, 9600, { l: 1, s: 15, bg: 'F5F5F5', f: { ascii: 'Consolas', hAnsi: 'Consolas', eastAsia: F } })] })] });
const H = [
  ['2025', [['01.20', '창간 35주년 기념식'], ['06.16', '제36회 충북도지사기차지 시군대항 역전마라톤대회 개최'], ['07.11', '제13회 충북 초·중·고학생 NIE대회 시상식'], ['10.21', '제23회 충북치안대상 시상식'], ['11.07', "'2025 중부매일 가을음악회' 개최"], ['12.17', 'KT HCN 충북방송과 업무협약 체결']]],
  ['2026', [['01.20', '창간 36주년 기념식'], ['02.09', '지역신문발전기금 우선지원대상사 20년째 선정'], ['07.23', '창간 36주년·지령 1만호 기념행사 개최'], ['09.30', "'AI 추천기사 서비스' 도입"], ['10.21', '제24회 충북치안대상 시상식'], ['10.21', "'강의 노래' 출판기념회·우민인문사회연구소 발족식"], ['11.21', "'2026 중부매일 가을음악회' 개최"]]],
];
const d = fs.readFileSync(new URL('../docs/보고/com-4-org.png', import.meta.url));
const c = [
  p('매체소개·고충처리인 페이지 업무요청서', { m: 1, s: 32, b: 1 }), p('중부매일(jbnews.com) · 2026년 12월 24일', { m: 1, s: 18 }),
  p('1. 연혁에 2025년·2026년 추가', { h: 1 }), p('위치: https://www.jbnews.com/com/com-1.html 의 연혁 맨 끝, 2024년 바로 아래'), p('소개글은 고치지 않고 연혁만 추가합니다. 연도 표시와 서식은 2024년 묶음과 같게 합니다.'),
  표([1200, 1400, 7000], [['연도', '날짜', '내용'], ...H.flatMap(([y, r]) => r.map(([a, b]) => [y, a, b]))]), p(''),
  p('붙여 넣을 코드 (2024년 묶음을 복사해 연도와 목록만 바꿉니다)', { b: 1, k: 1 }),
  ...H.flatMap(([y, r]) => [p(y + '년', { b: 1, k: 1 }), 상자('<ul class="history-lists">\n' + r.map(([a, b]) => `\t<li><strong>${a}</strong>${b}</li>`).join('\n') + '\n</ul>'), p('')]),
  p('2. 조직도 교체', { h: 1, n: 1 }), p('위치: https://www.jbnews.com/com/com-5.html'), p('함께 보내는 그림 com-4-org.png 로 바꿉니다. 화면 너비는 지금과 같은 630px입니다.'),
  표([2400, 7200], [['구분', '내용'], ['추가', '편집국 바로 옆에 뉴미디어국, 그 아래에 디지털총괄부와 디지털기획부'], ['수정', '디지털미디어부 → 영상미디어부'], ['수정', '경영기획국 → 경영국']]), p('', { k: 1 }),
  상자('<img src="/com/image/com-4-org.png" width="630" alt="중부매일 조직도">'), p(''),
  new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.ImageRun({ type: 'png', data: d, transformation: { width: 504, height: 440 } })] }),
  p('3. 고충처리인 페이지 오타', { h: 1, n: 1 }), p('위치: https://www.jbnews.com/com/complaint-1.html'), p('앞서 요청한 「김경옥 → 김경욱」, 「22대 대선 → 22대 총선」은 이 표에서 뺐습니다.'),
  표([1500, 4050, 4050], [['줄(일시)', '지금', '바르게'], ...오타.map(([a, b, x]) => [a, b, b.replace(/ /g, '') === x.replace(/ /g, '') ? x + ' (띄어쓰기)' : x])]),
];
fs.writeFileSync(낼곳, await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1100, right: 1100 } } }, children: c }] }))); console.log('만들었다 오타', 오타.length);
