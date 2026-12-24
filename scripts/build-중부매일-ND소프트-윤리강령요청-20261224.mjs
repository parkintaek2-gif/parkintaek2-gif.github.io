#!/usr/bin/env node
// ND소프트 업무요청서(워드): 윤리강령 페이지에 신문윤리위 서약 문구·강령·심의 결과 링크 추가. 화면 예시는 내 탭의 화면에만 코드를 넣어 찍는다.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const pp = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const [, , 낼곳, T] = process.argv; const F = '맑은 고딕'; const W = (ms) => new Promise((r) => setTimeout(r, ms));
const 원문 = 'https://www.ikpec.or.kr/m2/sub1_1.asp', 링크 = [['신문윤리실천요강', 'https://www.ikpec.or.kr/m2/sub1_2.asp'], ['신문광고윤리강령', 'https://www.ikpec.or.kr/m2/sub1_3.asp'], ['신문광고윤리실천요강', 'https://www.ikpec.or.kr/m2/sub1_4.asp']];
const 코드1 = '<div class="combox">\n\t<h4 class="comtitle">본지는 한국신문윤리위원회의 서약사로서 신문윤리강령을 준수합니다.</h4>\n</div>';
const 코드2 = '<div class="combox">\n\t<h4 class="comtitle">한국신문윤리위원회 신문윤리강령</h4>\n\t<p class="commcontent">(여기에 신문윤리강령 전문을 넣습니다)</p>\n</div>';
const 코드3 = '<div class="combox">\n\t<h4 class="comtitle">신문윤리위원회 실천요강과 광고윤리강령</h4>\n\t<p class="commcontent">\n' + 링크.map(([a, u]) => `\t<a href="${u}" target="_blank" rel="noopener">${a}</a>`).join('<br>\n') + '\n\t</p>\n</div>';
const 코드4 = '<div class="combox">\n\t<h4 class="comtitle">심의 결과와 조치사항</h4>\n\t<p class="commcontent">\n\t한국신문윤리위원회의 심의 결과와 중부매일의 조치사항을 공개합니다.<br>\n\t<a href="/com/complaint-1.html">고충처리인 내역</a><br>\n\t<a href="/com/complaint-2.html">활동상황</a>\n\t</p>\n</div>';
const b = await pp.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 60000 }); const cx = await b.createBrowserContext();
try {
  const g = await cx.newPage(); await g.setViewport({ width: 1280, height: 900 }); await g.goto('https://www.jbnews.com/com/com-7.html', { waitUntil: 'domcontentloaded', timeout: 40000 }); await W(1800);
  const y = await g.evaluate((a, z) => { const m = (h, n) => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; e.style.outline = '3px solid #e00'; e.style.outlineOffset = '4px'; e.style.position = 'relative'; e.style.marginBottom = '26px'; e.insertAdjacentHTML('beforeend', `<b style="position:absolute;left:-52px;top:4px;background:#e00;color:#fff;border-radius:50%;width:34px;height:34px;line-height:34px;text-align:center;font-size:18px">${n}</b>`); return e; }; document.querySelector('.com7headbox').before(m(a, 1)); let L = [...document.querySelectorAll('.combox')].at(-1); z.forEach((h, i) => { const e = m(h, i + 2); L.after(e); L = e; }); const t = (e) => Math.round(e.getBoundingClientRect().top + scrollY); const c = [...document.querySelectorAll('.combox')]; return [t(document.querySelector('.com-titles')) - 20, t(document.querySelector('.com7headbox')) + 190, t(c.at(-4)) - 15, Math.round(L.getBoundingClientRect().bottom + scrollY) + 25]; }, 코드1, [코드2, 코드3, 코드4]);
  await W(500); await g.screenshot({ path: T + '/e1.png', captureBeyondViewport: true, clip: { x: 180, y: y[0], width: 900, height: y[1] - y[0] } }); await g.screenshot({ path: T + '/e2.png', captureBeyondViewport: true, clip: { x: 180, y: y[2], width: 900, height: y[3] - y[2] } }); fs.writeFileSync(T + '/e.json', JSON.stringify([y[1] - y[0], y[3] - y[2]]));
  await g.goto('https://www.ikpec.or.kr/m2/sub5_5.asp', { waitUntil: 'networkidle2', timeout: 40000 }); await W(1200);
  const k = await g.evaluate(() => { const e = document.querySelector('a[title="중부매일"]'); e.style.outline = '3px solid red'; const r = e.getBoundingClientRect(); return r.top + scrollY; }); await g.screenshot({ path: T + '/서약사명단-중부매일-20261224.png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1265, height: Math.round(k) + 260 } });
} finally { await cx.close(); b.disconnect(); }
const [h1, h2] = JSON.parse(fs.readFileSync(T + '/e.json', 'utf8'));
const run = (t, o = {}) => new D.TextRun({ text: t, font: o.f || F, size: o.s || 20, bold: !!o.b, color: o.c });
const p = (t, o = {}) => new D.Paragraph({ keepNext: !!(o.h || o.k), alignment: o.m ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h ? 240 : 0, after: o.h ? 90 : 70 }, children: [run(t, { s: o.s || (o.h ? 25 : 20), b: o.h || o.b, c: o.h ? '1F3864' : o.c })] });
const 칸 = (t, w, o = {}) => new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, shading: o.bg ? { type: D.ShadingType.CLEAR, fill: o.bg } : undefined, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 70, bottom: 70, left: 110, right: 110 }, children: String(t).split('\n').map((x) => new D.Paragraph({ alignment: o.l ? undefined : D.AlignmentType.CENTER, children: [run(x.replace(/\t/g, '    '), { b: o.b, s: o.s || 19, f: o.f })] })) });
const 표 = (w, r) => new D.Table({ width: { size: w.reduce((a, c) => a + c), type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: r.map((x, i) => new D.TableRow({ cantSplit: true, tableHeader: !i, children: x.map((t, j) => 칸(t, w[j], { bg: i ? undefined : 'D9E2F3', b: !i || !j })) })) });
const 상자 = (t) => new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: [9600], layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: [new D.TableRow({ cantSplit: true, children: [칸(t, 9600, { l: 1, s: 16, bg: 'F5F5F5', f: { ascii: 'Consolas', hAnsi: 'Consolas', eastAsia: F } })] })] });
const 그림 = (f, h) => new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 100 }, children: [new D.ImageRun({ type: 'png', data: fs.readFileSync(T + f), transformation: { width: 560, height: Math.round(h * 560 / 900) } })] });
const c = [
  p('윤리강령 페이지 추가 업무요청서', { m: 1, s: 32, b: 1 }), p('중부매일(jbnews.com) · 2026년 12월 24일', { m: 1, s: 18 }),
  p('요청 내용', { h: 1 }),
  p('윤리강령 페이지에 한국신문윤리위원회 관련 내용 네 가지를 추가합니다. 대상은 https://www.jbnews.com/com/com-7.html 입니다.'),
  p('지금 있는 중부매일 윤리강령(1~11항)은 고치거나 옮기지 않습니다.', { b: 1 }),
  표([700, 3900, 5000], [['번호', '넣을 위치', '넣을 내용'], ['1', '제목 「윤리강령」 바로 아래,\n회색 테두리 상자 위', '신문윤리위원회 서약 문구 한 줄'], ['2', '「11.시행」 항목 바로 아래', '신문윤리강령 전문(머리글, 제1조~제7조)'], ['3', '2번 바로 아래', '실천요강과 광고윤리강령 링크 3개'], ['4', '3번 바로 아래, 하단영역 위', '심의 결과와 조치사항 링크 2개']]),
  p('1. 서약 문구', { h: 1 }), p('신문 판권란에 싣는 문장과 똑같이 넣습니다.', { k: 1 }), 상자(코드1),
  p('2. 신문윤리강령 전문', { h: 1 }),
  p('전문은 신문윤리위원회 원문 페이지에서 그대로 복사해 넣습니다. 글자를 고치거나 줄이지 않습니다.'), p('원문: ' + 원문),
  표([1600, 8000], [['구분', '들어갈 항목(빠진 조항이 없는지 대조용)'], ['머리글', '강령을 제정한 취지'], ['조항', '제1조 언론의 자유 · 제2조 언론의 책임 · 제3조 언론의 독립\n제4조 보도와 평론 · 제5조 명예존중과 사생활 보호\n제6조 반론권과 독자의 권리 존중 · 제7조 언론인의 품위']]),
  p('', { k: 1 }), 상자(코드2),
  p('3. 실천요강과 광고윤리강령 링크', { h: 1 }), p('분량이 많아 전문 대신 원문 페이지로 연결합니다. 누르면 새 창으로 열립니다.', { k: 1 }), 상자(코드3),
  p('4. 심의 결과와 조치사항', { h: 1 }), p('고충처리인 페이지에 이미 공개한 내역으로 연결합니다.', { k: 1 }), 상자(코드4),
  p('5. 고충처리인 페이지 오기 수정', { h: 1 }),
  표([4400, 2600, 2600], [['위치', '지금', '바르게'], ['고충처리인 안내 표 24.04.29 줄\n활동상황 2024년 4월 29일 항목', '김경옥', '김경욱'], ['고충처리인 안내 표 24.04.08 줄', '22대 대선', '22대 총선']]),
  p('완성 예시', { h: 1 }), p('빨간 테두리와 번호는 위치 표시이며 실제 페이지에는 넣지 않습니다.', { k: 1 }), p('위쪽: 1번', { b: 1, k: 1 }), 그림('/e1.png', h1), p('아래쪽: 2·3·4번', { b: 1, k: 1 }), 그림('/e2.png', h2),
  p('완료 확인', { h: 1 }), ...['1~4번이 정한 위치에 나오는지', '신문윤리강령 제1조~제7조가 원문과 같은지', '링크 5개가 모두 열리는지', 'PC와 모바일에서 모두 보이는지', '기존 중부매일 윤리강령 1~11항이 그대로인지', '5번의 오기 세 곳이 고쳐졌는지'].map((x) => p('· ' + x)),
  p('처리 희망: 네이버 제휴 심사 접수 전까지 반영이 필요하므로 가능한 한 빨리 처리해 주십시오.', { b: 1 }),
];
fs.writeFileSync(낼곳, await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1100, right: 1100 } } }, children: c }] })));
console.log('만들었다', h1, h2); process.exit(0);
