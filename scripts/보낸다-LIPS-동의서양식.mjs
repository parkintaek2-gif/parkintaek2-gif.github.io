/**
 * 보낸다-LIPS-동의서양식.mjs — LIPS 개인정보 동의서 양식 3부를 사장님 네이버 주소로 보낸다.
 * 사장님 2026-12-08 「개인정보 동의서(대표자 서명) 양식 parkintaek@naver.com으로 보내」
 * send-mail 은 네이버 주소를 막는다(2026-10-16 지시). 이번은 사장님이 주소를 직접 정하셨으므로 발송 함수를 바로 부른다.
 *   node --env-file=.env scripts/보낸다-LIPS-동의서양식.mjs
 */
import fs from 'node:fs';
import { 메일보내기 } from '../src/lib/gmail-send.mjs';

const 곳 = 'C:/Users/User/OneDrive/Desktop/LIPS-20261208/';
const 운영사들 = ['케이드림파트너스', '세종창조경제혁신센터', '알파브라더스'];
const 첨부들 = 운영사들.map((u) => ({ 이름: '개인정보동의서-' + u + '.docx', 내용: fs.readFileSync(곳 + '개인정보동의서-' + u + '.docx') }));
const 제목 = 'LIPS 개인정보 동의서 양식 3부 (대표자 서명용)';
const 받는곳 = 'parkintaek@naver.com';
const r = await 메일보내기({ 받는곳, 제목, 글: fs.readFileSync(곳 + '메일-동의서양식.txt', 'utf8'), 첨부들, 보내는곳: 'admin@klifedesign.net', 이름: 'KLifeDesign', 대신할주소: 'admin@klifedesign.net' });
console.log(r.ok ? '✅ 보냈다 ' + r.id : '🔴 실패 ' + r.왜);
fs.appendFileSync('docs/보낸메일.tsv', [new Date().toLocaleString('sv-SE').slice(0, 16), 'admin@klifedesign.net', 받는곳, 제목, r.id || '실패'].join(String.fromCharCode(9)) + String.fromCharCode(10));
