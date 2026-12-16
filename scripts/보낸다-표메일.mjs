// HTML 본문에 표를 넣고 파일을 붙여 사장님께 보낸다.
// 사용: node --env-file=.env scripts/보낸다-표메일.mjs <본문.html> <제목파일> <첨부1,첨부2> [--보낸다]
import fs from 'node:fs';
import path from 'node:path';
import { 감싸기, 키읽기, 위임토큰받기, 제목인코딩 } from '../src/lib/gmail-send.mjs';
import { 사장님메일 } from './lib/boss-mail.mjs';
const [본문, 제목파일, 첨부줄] = process.argv.slice(2); const 제목 = fs.readFileSync(제목파일, 'utf8').trim(); const 첨부 = 첨부줄.split(',').filter(Boolean);
const 종류 = { '.pdf': 'application/pdf', '.html': 'text/html; charset=utf-8', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
console.log('받는곳 ' + 사장님메일 + ' | ' + 제목 + ' | ' + 첨부.map((f) => path.basename(f) + ' ' + Math.round(fs.statSync(f).size / 1024) + 'KB').join(', '));
if (!process.argv.includes('--보낸다')) process.exit(0);
const b64 = (b) => Buffer.from(b).toString('base64').replace(/(.{76})/g, '$1\r\n'); const 경계 = '----kld-' + Date.now().toString(36); const 보내는곳 = 'admin@klifedesign.net';
const 편지 = [`From: KLifeDesign <${보내는곳}>`, `To: ${사장님메일}`, `Subject: ${제목인코딩(제목)}`, 'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${경계}"`, '', `--${경계}`, 'Content-Type: text/html; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', b64(fs.readFileSync(본문)),
  ...첨부.flatMap((f) => { const n = encodeURIComponent(path.basename(f)); return [`--${경계}`, `Content-Type: ${종류[path.extname(f)]}`, `Content-Disposition: attachment; filename*=UTF-8''${n}`, 'Content-Transfer-Encoding: base64', '', b64(fs.readFileSync(f))]; }), `--${경계}--`].join('\r\n');
const 토큰 = await 위임토큰받기(키읽기(), 보내는곳);
const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', { method: 'POST', headers: { Authorization: 'Bearer ' + 토큰, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw: 감싸기(편지) }) });
const 답 = await r.json().catch(() => ({})); console.log(답.id ? '✅ 보냈다 ' + 답.id : '🔴 실패 ' + JSON.stringify(답).slice(0, 200));
fs.appendFileSync('docs/보낸메일.tsv', [new Date().toLocaleString('sv-SE').slice(0, 16), 보내는곳, 사장님메일, 제목, 답.id || '실패'].join('\t') + '\n');
