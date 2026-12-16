// 언론사별 기사수·기자수 표를 메일로 보낸다.
// 사장님 2026-12-16 「열 항목: 언론사 기사수 기자수 / 행 맨 마지막 두 번째: 합, 기사수, 기자수 / 행 마지막에: 1인당 기사수 글자 크게해서 표로 만들어서 이메일로 보내」
// 사용: node --env-file=.env scripts/보낸다-네이버-기준값-표.mjs <결과.json> <만들 폴더> [--보낸다]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { 감싸기, 키읽기, 위임토큰받기, 제목인코딩, 첨부이름인코딩 } from '../src/lib/gmail-send.mjs';
import { 사장님메일 } from './lib/boss-mail.mjs';

const [파일, 방] = process.argv.slice(2); const 보낸다 = process.argv.includes('--보낸다');
const j = JSON.parse(fs.readFileSync(파일, 'utf8')); const 줄 = [...j.줄들].sort((a, b) => b.기사 - a.기사);
const 기사 = 줄.reduce((s, o) => s + o.기사, 0); const 명 = 줄.reduce((s, o) => s + o.명, 0); const 값 = (기사 / 명).toFixed(1);
if (보낸다 && 줄.length !== 30) { console.log('🔴 30곳이 아니다(' + 줄.length + ') — 보내지 않는다'); process.exit(1); }
if (Number(값) !== j.기준값.평균) { console.log('🔴 1인당 값이 결과 파일과 다르다'); process.exit(1); }
const 수 = (n) => n.toLocaleString('en-US');
const 칸 = 'border:1px solid #999;padding:3px 14px;text-align:center;';
const 표 = `<table style="border-collapse:collapse;width:460px;font-size:14px;">
<tr style="background:#1f3864;color:#fff;font-weight:bold;"><td style="${칸}">언론사</td><td style="${칸}">기사수</td><td style="${칸}">기자수</td></tr>
${줄.map((o) => `<tr><td style="${칸}">${o.이름}</td><td style="${칸}">${수(o.기사)}</td><td style="${칸}">${수(o.명)}</td></tr>`).join('\n')}
<tr style="background:#e7ecf5;font-weight:bold;"><td style="${칸}">합</td><td style="${칸}">${수(기사)}</td><td style="${칸}">${수(명)}</td></tr>
<tr style="background:#fff2a8;font-weight:bold;"><td style="${칸}font-size:22px;">1인당 기사수</td><td colspan="2" style="${칸}font-size:34px;">${값}건</td></tr>
</table>`;
const 몸 = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:9mm}</style></head><body style="font-family:'맑은 고딕','Malgun Gothic',sans-serif;color:#111;font-size:14px;">
<p style="font-size:17px;font-weight:bold;margin:0 0 8px;">언론사 ${줄.length}곳 기사수와 기자수 (2026년 9월)</p>
${표}
<p style="font-size:12px;color:#333;line-height:1.6;margin:10px 0 0;">기자수에는 언론사마다 외부 필자 1명, 내부 필진 1명(사설·인사·부고·동정·알림·결혼), 회사·부서 이름 통합 바이라인 1명, 이름 없음 1명을 포함했습니다. 해당 기사가 없는 곳은 넣지 않았습니다.<br>날씨·운세 등 자동생성 기사를 포함했습니다. 뉴스1·뉴시스·AP 등 통신사 이름이 붙은 기사 61건은 뺐습니다.</p>
</body></html>`;
const 바탕 = `${방}/naver-table`; fs.writeFileSync(바탕 + '.html', 몸);
const 크롬 = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
execFileSync(크롬, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${방}/chrome-pdf`, `--print-to-pdf=${바탕}.pdf`, 'file:///' + 바탕 + '.html'], { stdio: 'ignore', timeout: 90000 });
console.log(`${줄.length}곳 | 합 ${수(기사)} / ${수(명)} | 1인당 ${값} | PDF ${Math.round(fs.statSync(바탕 + '.pdf').size / 1024)}KB`);
if (!보낸다) process.exit(0);
const 보내는곳 = 'admin@klifedesign.net'; const 제목 = `[네이버 기준값] 언론사 30곳 기사수·기자수 — 1인당 ${값}건`;
const b64 = (b) => Buffer.from(b).toString('base64').replace(/(.{76})/g, '$1\r\n'); const 경계 = '----kld-' + Date.now().toString(36); const 이름 = 첨부이름인코딩 ? '언론사30곳-기사수-기자수-202609.pdf' : '';
const 이름64 = '=?UTF-8?B?' + Buffer.from(이름).toString('base64') + '?=';
const 편지 = [`From: KLifeDesign <${보내는곳}>`, `To: ${사장님메일}`, `Subject: ${제목인코딩(제목)}`, 'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${경계}"`, '',
  `--${경계}`, 'Content-Type: text/html; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', b64(몸),
  `--${경계}`, `Content-Type: application/pdf; name="${이름64}"`, `Content-Disposition: attachment; filename="${이름64}"`, 'Content-Transfer-Encoding: base64', '', b64(fs.readFileSync(바탕 + '.pdf')), `--${경계}--`].join('\r\n');
const 토큰 = await 위임토큰받기(키읽기(), 보내는곳);
const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', { method: 'POST', headers: { Authorization: 'Bearer ' + 토큰, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw: 감싸기(편지) }) });
const 답 = await r.json().catch(() => ({}));
console.log(답.id ? '✅ 보냈다 ' + 답.id : '🔴 실패 ' + JSON.stringify(답).slice(0, 200));
fs.appendFileSync('docs/보낸메일.tsv', [new Date().toLocaleString('sv-SE').slice(0, 16), 보내는곳, 사장님메일, 제목, 답.id || '실패'].join('\t') + '\n');
