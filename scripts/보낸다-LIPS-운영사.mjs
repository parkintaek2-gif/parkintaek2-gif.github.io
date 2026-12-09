// LIPS 운영사 세 곳에 투자제안서를 보낸다. 사장님 2026-12-08 「admin 계정으로 운영사 세 곳에 메일 보내...숨은 참조에 네이버 주소 넣고」
// 사용: node scripts/보낸다-LIPS-운영사.mjs          미리보기
//       node scripts/보낸다-LIPS-운영사.mjs --보낸다  실제 발송
import fs from 'node:fs';
import { 편지만들기, 감싸기, 키읽기, 위임토큰받기 } from '../src/lib/gmail-send.mjs';

const 곳 = 'C:/Users/User/OneDrive/Desktop/LIPS-20261208/';
const 보내는곳 = 'admin@klifedesign.net';
const 숨은참조 = 'parkintaek@naver.com';
const 사업자등록증 = process.env.LIPS_BIZREG;
const 목록 = [
  { 운영사: '케이드림파트너스', 받는곳: 'kdream2060@gmail.com', 파일: '투자제안서-1-KLifeMap.docx', 서비스: 'KLifeMap(klifemap.ai)', 소개: '사주·성명학·궁합을 판정이 아니라 자기 이해를 돕는 자료로 제공하는 생활문화 콘텐츠 서비스이며, 한국어·영어·중국어·일본어로 운영하고 있습니다.' },
  { 운영사: '세종창조경제혁신센터', 받는곳: 'sjinvest@ccei.kr', 파일: '투자제안서-2-백년지도.docx', 서비스: '백년지도(100yearmap.com)', 소개: '학교·진학·전공·취업·연금 등 생애 결정에 필요한 공공 통계를 지역·학교별로 정리해 제공하는 생활정보 서비스입니다. 본점은 세종특별자치시에 있습니다.' },
  { 운영사: '알파브라더스', 받는곳: 'invest@alphabrothers.co.kr', 파일: '투자제안서-3-서울마켓츠.docx', 서비스: '서울마켓츠(seoulmarkets.com)', 소개: '한국 상장기업과 금융시장의 공개 자료를 영문으로 정리해 제공하는 온라인 정보 서비스입니다.' },
];
const 글짓기 = (a) => `${a.운영사} 투자 담당자님께,

안녕하십니까. 세종특별자치시에 있는 주식회사 케이라이프디자인 대표 김미희입니다.

2026년 립스(LIPS) 프로그램 공고를 보고, 당사가 운영하는 ${a.서비스}에 대한 투자제안서를 제출합니다.

${a.소개}

첨부
1. 투자제안서(서식 1 항목 순서로 작성)
2. 사업자등록증

개인정보 수집·이용·제공 동의서(서명본)와 법인등기부등본은 별도로 제출하겠습니다. 정해진 한글 양식이나 추가 자료가 필요하시면 알려 주시는 대로 보내 드리겠습니다.

검토해 주셔서 감사합니다.

주식회사 케이라이프디자인
대표 김미희
전화 010-2775-2426
메일 admin@klifedesign.net
`;

const 보낸다 = process.argv.includes('--보낸다');
if (!사업자등록증 || !fs.existsSync(사업자등록증)) { console.log('사업자등록증 파일이 없다'); process.exit(1); }
const 키 = 키읽기();
if (보낸다 && !키) { console.log('열쇠가 없다'); process.exit(1); }
const 토큰 = 보낸다 ? await 위임토큰받기(키, 보내는곳) : null;
for (const a of 목록) {
  const 제목 = `[립스 투자제안서] 주식회사 케이라이프디자인 - ${a.서비스}`;
  const 글 = 글짓기(a);
  const 첨부들 = [
    { 이름: a.파일, 내용: fs.readFileSync(곳 + a.파일) },
    { 이름: '사업자등록증-케이라이프디자인.pdf', 내용: fs.readFileSync(사업자등록증) },
  ];
  let 편지 = 편지만들기({ 받는곳: a.받는곳, 제목, 글, 첨부들, 보내는곳, 이름: 'KLifeDesign' });
  const 자리 = 편지.indexOf('\r\nSubject:');
  편지 = 편지.slice(0, 자리) + '\r\nBcc: ' + 숨은참조 + 편지.slice(자리);
  console.log('──', a.운영사, '|', 편지.split('\r\n').slice(0, 3).join(' | '), '| 첨부', 첨부들.map((x) => x.이름 + ' ' + Math.round(x.내용.length / 1024) + 'KB').join(', '));
  if (!보낸다) { console.log(글); continue; }
  const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST', headers: { Authorization: 'Bearer ' + 토큰, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw: 감싸기(편지) }),
  });
  const j = await r.json().catch(() => ({}));
  console.log(j.id ? '✅ 보냈다 ' + j.id : '🔴 실패 ' + JSON.stringify(j).slice(0, 200));
  fs.appendFileSync('docs/보낸메일.tsv', [new Date().toLocaleString('sv-SE').slice(0, 16), 보내는곳, a.받는곳, 제목, j.id || '실패'].join('\t') + '\n');
}
