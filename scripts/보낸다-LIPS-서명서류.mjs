// LIPS 운영사 세 곳에 서명한 개인정보 동의서와 법인등기부등본을 보낸다.
// 2026-12-08 투자제안서 메일에 「서명본과 등기부등본은 별도로 제출하겠습니다」라고 적은 것의 후속이다.
// 사용: node scripts/보낸다-LIPS-서명서류.mjs          미리보기
//       node scripts/보낸다-LIPS-서명서류.mjs --보낸다  실제 발송
import fs from 'node:fs';
import { 편지만들기, 감싸기, 키읽기, 위임토큰받기 } from '../src/lib/gmail-send.mjs';

const 곳 = 'C:/Users/User/OneDrive/Desktop/LIPS-20261208/';
const 보내는곳 = 'admin@klifedesign.net';
const 숨은참조 = 'parkintaek@naver.com';
const 목록 = [
  { 운영사: '케이드림파트너스', 받는곳: 'kdream2060@gmail.com', 서비스: 'KLifeMap(klifemap.ai)' },
  { 운영사: '세종창조경제혁신센터', 받는곳: 'sjinvest@ccei.kr', 서비스: '백년지도(100yearmap.com)' },
  { 운영사: '알파브라더스', 받는곳: 'invest@alphabrothers.co.kr', 서비스: '서울마켓츠(seoulmarkets.com)' },
];
const 글짓기 = (a) => `${a.운영사} 투자 담당자님께,

안녕하십니까. 주식회사 케이라이프디자인 대표 김미희입니다.

지난 12월 8일에 ${a.서비스} 투자제안서를 보내 드리면서 별도로 제출하겠다고 말씀드린 서류를 보내 드립니다.

첨부
1. 개인정보 수집·이용 및 제공 동의서(서명본)
2. 법인등기부등본(2026년 8월 7일 발급)

등기부등본은 임원의 주민등록번호 뒷자리를 가린 사본입니다. 최근 발급분이나 원본이 필요하시면 알려 주시는 대로 보내 드리겠습니다.

검토해 주셔서 감사합니다.

주식회사 케이라이프디자인
대표 김미희
전화 010-2775-2426
메일 admin@klifedesign.net
`;

const 보낸다 = process.argv.includes('--보낸다');
const 키 = 키읽기();
if (보낸다 && !키) { console.log('열쇠가 없다'); process.exit(1); }
const 기록 = 'docs/보낸메일.tsv';
const 토큰 = 보낸다 ? await 위임토큰받기(키, 보내는곳) : null;
for (const a of 목록) {
  const 제목 = `[립스 투자제안서 추가 서류] 주식회사 케이라이프디자인 - ${a.서비스}`;
  if (fs.readFileSync(기록, 'utf8').split('\n').some((l) => l.includes(a.받는곳) && l.includes(제목) && !l.endsWith('실패'))) { console.log('이미 보냈다 —', a.운영사); continue; }
  const 글 = 글짓기(a);
  const 첨부들 = [
    { 이름: `개인정보동의서-서명본-${a.운영사}.pdf`, 내용: fs.readFileSync(`${곳}제출-개인정보동의서-서명본-${a.운영사}.pdf`) },
    { 이름: '법인등기부등본-케이라이프디자인.pdf', 내용: fs.readFileSync(곳 + '제출-법인등기부등본-주민번호가림.pdf') },
  ];
  let 편지 = 편지만들기({ 받는곳: a.받는곳, 제목, 글, 첨부들, 보내는곳, 이름: 'KLifeDesign' });
  const 자리 = 편지.indexOf('\r\nSubject:');
  편지 = 편지.slice(0, 자리) + '\r\nBcc: ' + 숨은참조 + 편지.slice(자리);
  console.log('──', a.운영사, '|', 편지.split('\r\n').slice(0, 3).join(' | '), '| 첨부', 첨부들.map((x) => x.이름 + ' ' + Math.round(x.내용.length / 1024) + 'KB').join(', '));
  if (!보낸다) { console.log(글); continue; }
  const r = await fetch('https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send?uploadType=media', {
    method: 'POST', headers: { Authorization: 'Bearer ' + 토큰, 'Content-Type': 'message/rfc822' }, body: 편지,
  });
  const j = await r.json().catch(() => ({}));
  console.log(j.id ? '✅ 보냈다 ' + j.id : '🔴 실패 ' + JSON.stringify(j).slice(0, 200));
  fs.appendFileSync(기록, [new Date().toLocaleString('sv-SE').slice(0, 16), 보내는곳, a.받는곳, 제목, j.id || '실패'].join('\t') + '\n');
}
