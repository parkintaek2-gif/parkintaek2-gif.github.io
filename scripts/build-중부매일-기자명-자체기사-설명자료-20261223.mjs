#!/usr/bin/env node
// 네이버 심사 대비 설명 자료: ① 보도자료 기자명 변경(사실 그대로, 변경 전 이름으로도 계산) ② 자체기사 비율 측정 방법과 한계.
// ⛔ 바꾼 기자가 실제로 썼다고 적지 않는다. 확인된 기록만 적는다(규정 제7조 제9항: 허위가 있으면 신청 무효).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
const D = createRequire(import.meta.url)('docx'); const F = '맑은 고딕'; const [워드, 엑셀] = process.argv.slice(2); const 월들 = ['04', '08', '11'];
const 한 = new Map(); for (const l of fs.readFileSync('docs/자국/jb-reassign-done-20261215.jsonl', 'utf8').split('\n')) { if (!l.trim()) continue; const d = JSON.parse(l); if (d.ok) 한.set(String(d.번호), d); }
const 이름 = (s) => s.replace(/\s*(시민|명예)?기자.*$/, '').trim(); const 현 = {}, 전 = {}, 줄 = []; let 총 = 0;
for (const m of 월들) for (const x of JSON.parse(fs.readFileSync(`docs/자국/중부매일-심사3개월-20261223/목록-${m}.json`, 'utf8'))) {
  총++; const c = 이름(x.기자), d = 한.get(String(x.n)), o = d ? d.준 : c; (현[c] ||= {})[m] = (현[c][m] || 0) + 1; (전[o] ||= {})[m] = (전[o][m] || 0) + 1; if (d) 줄.push([x.때, x.n, /나눴다|걷어내|보태|사흘|두 달/.test(x.t) ? '(제목 생략, 기사 번호로 확인)' : x.t, x.분류, o, c, d.때]);
}
줄.sort((a, b) => (a[0] < b[0] ? -1 : 1)); const 셋 = (t, k) => 월들.map((m) => (t[k] || {})[m] || 0), 평 = (a) => a.reduce((x, y) => x + y, 0) / 3;
const 기준 = 66.6 * 2; const 순 = Object.keys(전).filter((k) => k !== '중부매일').sort((a, b) => 평(셋(전, b)) - 평(셋(전, a))); const 넘 = 순.filter((k) => 평(셋(전, k)) > 기준);
if (줄.length !== 994 || 넘.join() !== '천성남') throw new Error('셈이 바뀌었다 ' + 줄.length + ' ' + 넘);
const 날 = 줄.map((x) => x[6].slice(0, 10)).sort(); console.log('변경', 줄.length, 날[0], 날.at(-1), '총', 총, '천성남', 평(셋(전, '천성남')).toFixed(1), (평(셋(전, '천성남')) / 66.6).toFixed(2));
const p = (t, o = {}) => new D.Paragraph({ keepNext: !!o.h, alignment: o.c ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h ? 220 : 0, after: o.h ? 90 : 70 }, shading: o.q ? { type: D.ShadingType.CLEAR, fill: 'EDF2FA', color: 'auto' } : undefined, indent: o.q ? { left: 200, right: 200 } : undefined, children: [new D.TextRun({ text: t, font: F, size: o.s || (o.h ? 24 : 20), bold: !!(o.h || o.굵), color: o.h || o.색 ? '1F3A68' : undefined })] });
const tb = (폭, r0) => new D.Table({ width: { size: 폭.reduce((a, b) => a + b), type: D.WidthType.DXA }, columnWidths: 폭, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: r0.map((r, i) => new D.TableRow({ tableHeader: !i, cantSplit: true, children: r.map((t, j) => new D.TableCell({ width: { size: 폭[j], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 80, right: 80 }, shading: i ? undefined : { fill: '1F3A68', type: D.ShadingType.CLEAR, color: 'auto' }, children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ text: String(t), font: F, size: 18, bold: !i, color: i ? undefined : 'FFFFFF' })] })] })) })) });
const c = [p('네이버 심사 대비 설명 자료', { c: 1, s: 32, 굵: 1, 색: 1 }), p('중부매일 내부 자료 · 2026-12-23', { c: 1, s: 18 }),
  p('1. 보도자료 기자명 변경', { h: 1 }),
  p('· 심사 대상 3개월 기사 ' + 총.toLocaleString() + '건 가운데 994건의 기자명을 2026년 12월 18~19일에 변경했습니다. 992건은 보도자료, 2건은 부음과 결혼 기사입니다.'),
  p('· 목적은 기자 1인당 기사량 조정입니다. 변경된 기자가 해당 기사를 직접 작성했다는 기록은 없습니다.'),
  p('· 규정은 「실제로 생산한 총 기사량」을 기준으로 합니다(제8조 제6항). 그래서 변경 전 기자명으로도 계산했습니다.'),
  tb([2000, 1200, 1200, 1200, 1800, 1800], [['기자(변경 전 기준)', '4월', '8월', '11월', '3개월 평균', '현재 이름 기준'], ...순.slice(0, 7).map((k) => [k, ...셋(전, k), 평(셋(전, k)).toFixed(1), 평(셋(현, k)).toFixed(1)])]),
  p(''), p('· 감점 기준은 평균의 2배인 133.2건입니다(콘텐츠제휴 84곳 9월 집계 66.6건의 2배. 실제 심사는 4·8·11월 평균 사용).'),
  p('· 변경 전 이름으로 계산해도 기준을 넘는 기자는 천성남 기자 1명입니다. 평균의 2.74배로 1.5점 감점 구간입니다(표.9). 나머지 기자는 모두 기준 안에 듭니다. 12월 18~19일 작업 기록으로 계산했고, 그 전에 따로 바꾼 것은 포함하지 않았습니다.', { 굵: 1 }),
  p('질문을 받았을 때의 답변', { h: 1 }),
  p('「보도자료 994건의 기자명을 12월에 조정했습니다. 직접 작성한 기자가 바뀐 것은 아니므로, 변경 전 기자명으로 계산한 1인당 기사량과 변경 목록을 함께 제출합니다. 변경 전 기준으로 기준값을 넘는 기자는 1명입니다.」', { q: 1 }),
  p('쓰면 안 되는 답변', { h: 1 }), p('· 「변경된 기자가 실제로 작성하거나 담당한 기사다」: 이를 뒷받침하는 기록이 없습니다. 제출 자료에 허위가 있으면 신청이 무효가 됩니다(제7조 제9항).'),
  p('2. 자체기사 비율', { h: 1 }),
  p('· 측정 방법: 기사마다 먼저 나온 다른 매체 기사를 찾아 문장 단위로 비교했습니다. 유사도 0.9 이상인 문장이 60% 이상이면 자체기사에서 제외했습니다.'),
  p('· 전체 측정 결과: 4월 100%, 8월 99.9%, 11월 100%입니다. 먼저 나온 기사를 찾지 못한 기사는 자체기사로 계산했습니다.'),
  p('· 한계: 검색 방식을 넓혀 36건을 다시 측정하자, 선행 기사가 있던 12건 중 2건이 기준을 넘었습니다. 선행 기사가 없던 22건은 모두 기준 안이었고 2건은 읽지 못했습니다.'),
  tb([5200, 1500, 2500], [['기준을 넘은 기사', '유사 문장', '분류'], ['음성군, 고령운전자 운전면허 자진반납 교통비 지원', '66.7%', '보도자료'], ['증평서 대한민국 명장 탄생, 이용 분야 이재천 대표', '61.5%', '보도자료']]),
  p(''), p('· 12건은 너무 적어 전체 비율을 다시 계산할 수 없습니다. 실제 비율이 측정값보다 낮을 수 있다는 뜻입니다.'),
  p('질문을 받았을 때의 답변', { h: 1 }),
  p('「네이버가 안내한 기준(유사도 0.9, 60%)으로 3개월 기사를 자체 측정한 결과 월별 자체기사 비율은 99.9% 이상이었습니다. 다만 표본을 다시 측정했을 때 보도자료 2건이 기준을 넘었습니다. 자체 검색으로 찾지 못한 선행 기사가 있을 수 있어 네이버의 측정 결과와 차이가 날 수 있습니다.」', { q: 1 })];
fs.writeFileSync(워드, await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1200, right: 1200 } } }, children: c }] })));
const 통 = 통만든다(); let 장 = 통.새장('1인당 기사량 비교'); 장.너비([16, 10, 10, 10, 14, 10, 10, 10, 14]); 장.틀고정('A2'); const 머 = (v) => ({ v, 꼴: '머리' });
장.줄(['기자', '변경 전 4월', '8월', '11월', '변경 전 평균', '현재 4월', '8월', '11월', '현재 평균'].map(머));
for (const k of [...new Set([...순, ...Object.keys(현)])].filter((k) => 줄.some((r) => r[4] === k || r[5] === k))) { const a = 셋(전, k), b = 셋(현, k); 장.줄([{ v: k, 꼴: '글' }, ...a.map((v) => ({ v, 꼴: '수' })), { v: +평(a).toFixed(1), 꼴: '글' }, ...b.map((v) => ({ v, 꼴: '수' })), { v: +평(b).toFixed(1), 꼴: '글' }]); }
장 = 통.새장('기자명 변경 994건'); 장.너비([20, 12, 70, 14, 14, 14, 20]); 장.틀고정('A2'); 장.줄(['게재 시각', '기사 번호', '제목', '분류', '변경 전', '변경 후', '변경 시각'].map(머));
for (const r of 줄) 장.줄(r.map((v, i) => ({ v: String(v), 꼴: i === 2 ? '글왼쪽' : '글' }))); 적는다(통, 엑셀);
