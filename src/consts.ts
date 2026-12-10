/**
 * 사이트 전역 설정. 도메인·법인정보를 바꿀 때 이 파일만 고치면 된다.
 */

// 도메인 확정 시 여기만 교체. (2026-07-31 기준 등록 가능 확인)
export const SITE_URL = 'https://seoulmarkets.com';

export const SITE = {
  // 한 단어로 붙여 쓰고 각 낱말의 첫 글자를 대문자로. (KLifeMap 과 같은 표기 방식)
  /** 🔴 [2026-09-15 20:2x · 사장님 지시] **「SMarket 으로 변경해」**
   *
   * 아이폰 「홈 화면에 추가」 화면을 찍어 보내 주셨다 — 거기 이름이 아직
   * 「SeoulMarkets」로 떠 있었다(스크린샷 2026-09-15 20.23.33).
   *
   * ⚠ 여기에 원래 「사이트 «이름»(법인·메타데이터용)은 SeoulMarkets 그대로다 —
   *   로고 표기만 줄인다」라고 적혀 있었다. **그 한 줄은 사장님 지시가 아니라
   *   우리가 붙인 풀이였다.** 09-14 지시는 「로고 표기를 줄인다」까지였다.
   *   이제 사장님이 이름 자체를 정하셨으므로 그 풀이를 걷어낸다.
   *
   * ⇒ 손님 눈에 닿는 이름을 하나로 만든다 — 로고 · 홈 화면 · og:site_name · 고지.
   * ⛔ 안 바뀌는 것 둘 — 도메인(seoulmarkets.com)과 «발행 주체»(범진아카데미).
   *   그 둘은 브랜드가 아니라 주소와 법인이다. YMYL 고지가 그것으로 선다. */
  name: 'SMarkets',
  /** 🔴 [2026-09-14 · 사장님 지시] 로고 표기를 「SeoulMarkets」→「SMarkets」로 줄인다.
      첫 글자(S)에 강조색을 준다 — Masthead.astro 가 nameParts[0] 을 강조 span 으로 감싼다. */
  nameParts: ['S', 'Markets'],
  /** 🔴 [2026-09-15 · 사장님 지시] 「s를 약어로 쓰는 좋은 단어 후보군도 만들라고 했는데」
      「s위에 그 단어를 smarkets랑 길이가 같게」
      ⇒ S 가 무엇의 약어인지를 로고 «위»에 얹고, 너비를 SMarkets 에 맞춘다.
      후보군과 고른 까닭은 docs/브랜드-S-후보군.md 에 있다.
      ⭐ 바꿀 때는 «이 한 줄만» 고치면 된다 — 지면·CSS 를 안 건드린다.
      ⛔ Signals·Speculation 은 안 된다. 투자자문 아님 고지가 거짓이 된다. */
  logoOverline: 'Sources & Markets',
  /* 🔴 [2026-09-14] 「코리아」에서 「아시아·걸프」 우산으로 넓혔다 — 사장님 지시.
     ⚠ 사이트 «이름»은 SeoulMarkets 그대로다. 이름이 아니라 «파는 범위»가 넓어진 것이다. */
  tagline: 'Asian and Gulf markets, explained with data.',
  description:
    'Filings data from Asia and the Gulf, in English under one schema — Korea (KRX / DART), Japan (EDINET), Taiwan (TWSE) and the United Arab Emirates (ADX and DFM) live, with China, Hong Kong, India and Saudi Arabia in build. Equities, currencies, bonds, commodities and macroeconomics, every figure carrying its source and timestamp.',
  locale: 'en-US',
  lang: 'en',
} as const;

/**
 * 발행 주체 정보. 구글은 금융 콘텐츠를 YMYL로 심사하므로
 * 법인명·주소·연락처가 비어 있으면 검색 노출이 사실상 막힌다.
 * 출처: 사업자등록증(법인사업자), 세종세무서장 발급 2025-07-17.
 *
 * ✅✅ **2026-08-06 — 상호 변경등기 교합 완료. 새 이름으로 바꿨다.**
 *
 * ```
 * 옛 이름   주식회사 옆커폰세종 · Yeopkeopon Sejong Co., Ltd.
 * 새 이름   주식회사 케이라이프디자인            ← 지금 이것이 법적으로 맞다
 * 사업자등록번호  456-87-03384 — 법인이 같아 **바뀌지 않는다**
 * ```
 *
 * 사장님이 2026-08-05 에 접수하셨고 **8/6 에 교합(校合)이 끝났다.**
 * 교합은 등기관이 기입 내용을 신청서와 대조·날인하는 마지막 절차라, 여기까지 오면 처리가 끝난 것이다.
 * (8/8~8/12 로 잡았던 것이 이틀 앞당겨졌다)
 *
 * 🔴 **「케이라이프디자인」이다. 「K라이프디자인」이 아니다.**
 *   문서 곳곳에 영문 K 로 적혀 있었고 나도 그렇게 배포할 뻔했다.
 *   사장님께 등기부 상호를 여쭤 **한글 「케이」**임을 확인하고 잡았다.
 *   금융·교육은 YMYL 이라 발행 주체 표기가 **등기부와 한 자라도 다르면 그게 더 나쁘다.**
 *   앞으로도 상호는 **사람이 부르는 말이 아니라 등기부 글자**로 적는다.
 *
 * ⬜ 영문 상호는 **등기부에 없다.** 국내 법인 등기는 한글 상호만 올린다.
 *   ⚠ 2026-08-07 정정 — **영문 상호가 등기부에 있다**(KLifeDesign InC.). 우리가 정할 것이 아니었다.
 *   해외 송금·계약서도 이 표기로 맞춘다.
 *
 * ⚠ **전화번호는 네 사이트 공통 070 하나로 통일한다**(사장님 지시 2026-08-05).
 *   개인 휴대폰을 지면에 올리지 않는다 — 한 번 공개하면 되돌릴 수 없다.
 *   이 번호는 claw-ops 월 구독이다. 끊기면 번호가 반납되고 등록증의 번호가 죽는다.
 *   ⛔ **아직 어느 지면에도 쓰지 않는다.** 지금 걸면 klifemap 전용 ARS 만 나온다.
 *      1번이 매체별 분기를 넣은 뒤에 화면에 올린다.
 */
/* 🔴 2026-12-10 사장님 — 바이라인(모든 콘텐트, 이미 나간 것 포함)
   · 서울마켓츠: 「치프애널리스트 박인택(→ 박범진으로 수정), 애널리스트 박주미를 기자 바이라인처럼 다 넣어」
   · 백년지도: 「김미희 대표기자, 박주하 기자 바이라인을 모든 콘텐트에 넣어」
   로마자는 저장소에 이미 쓰던 표기(Park In-taek · Kim Mi-hee)를 따른다.
   🔴 사장님 2026-12-10 「실명은 대표이사만」「나머지는 필명이야」 — 김미희 대표만 실명, 나머지는 모두 필명이다.
      ⛔ 필명에 경력·약력·사진을 지어 붙이지 않는다. 바이라인 표기로만 쓴다. */
/* 🔴 2026-12-10 사장님 「알아서 해」(구글 디스커버 — 글쓴이를 밝히는 게 유리한가) ⇒
   바이라인 이름 → 소개 지면(#slug)으로 잇고, 구조화 데이터 author.url 도 그 자리로.
   소개(beat)는 «무엇을 다루는가» 한 줄뿐이다. 경력·자격·사진은 쓰지 않는다(필명). */
export const BYLINE = [
  { name: 'Park Beom-jin', title: 'Chief Analyst', slug: 'park-beom-jin',   /* 2026-12-10 사장님 「박인택 > 박범진으로 수정」 */
    beat: 'Korean equities and market structure — oversees every market report.' },
  { name: 'Lee Ju-mi', title: 'Analyst', slug: 'lee-ju-mi',   /* 2026-12-10 사장님 「박주미는 이주미로 수정」 */
    beat: 'Company filings, ownership disclosures and financial statements.' },
  { name: 'Kim Seong-ju', title: 'Analyst', slug: 'kim-seong-ju',   /* 2026-12-10 사장님 「애널리스트 박주성 추가해」→「박주성은 김성주로 수정」 */
    beat: 'Macroeconomic data, the won and commodities.' },
];
export const BYLINE_100Y = [
  { name: '김미희', title: '대표기자', slug: 'kim-mi-hee', beat: '발행인. 백년지도의 모든 지면을 총괄합니다.' },
  { name: '박주하', title: '기자', slug: 'park-ju-ha', beat: '학교·입시·교육 통계를 다룹니다.' },
  { name: '박경주', title: '기자', slug: 'park-gyeong-ju', beat: '일자리·소득·직업 통계를 다룹니다.' },   /* 2026-12-10 사장님 「백년지도에는 박경주 기자, 이주신 기자 추가해」 */
  { name: '이주신', title: '기자', slug: 'lee-ju-sin', beat: '인구·건강·노후·생활 통계를 다룹니다.' },
];

export const PUBLISHER = {
  /* 🔴 2026-08-07 — 등기사항전부증명서를 실제로 받아 대조했다. **등기부에 영문 상호가 있다.**
     「KLifeDesign InC.」 — 우리가 정해 쓰던 「K Life Design Co., Ltd.」는 등기부에 없는 표기였다.
     ⚠ 등기부 표기를 그대로 쓴다. 대문자·띄어쓰기까지 등기부 글자다(InC. 도 그대로다). */
  legalName: 'KLifeDesign InC.',
  legalNameKo: '주식회사 케이라이프디자인',      /* 🔴 등기부 글자 그대로. 「K라이프디자인」 아니다 */
  /* 🔴 2026-12-10 사장님 「세 사이트 모두에 상호: 주식회사 케이라이프디자인에 https://www.klifedesign.net 링크 입력해」 */
  homepage: 'https://www.klifedesign.net',
  /* 법인등록번호는 공개 정보다(등기부 첫 줄). 사업자등록번호와 다른 번호다 */
  corpRegNo: '164711-0015700',
  representative: 'Kim Mi-hee',
  representativeKo: '김미희',
  bizRegNo: '456-87-03384',
  /**
   * 통신판매업 신고번호.
   *
   * 🔴 2026-08-28 — 사장님이 신고를 마치시고 신고증을 주셨다(정부24 문서출력 PDF).
   *   **PDF 에 적힌 글자 그대로** 옮겼다 — 「제 2026-세종-0591 호」.
   *   전자상거래법 제12조제1항에 따른 신고이고, 신고기관은 **세종특별자치시장**이다.
   *
   * ⚠ 사장님 말씀 — 「그냥 신고한 거지, **반드시 있어야 하는 건 아니거든**」.
   *   그러니 이 줄이 없다고 지면이 잘못된 것은 아니었다. 다만 있으면 적는다.
   * ⛔ 신고증에 같이 적힌 **대표자 생년월일은 지면에 안 넣는다** — 개인정보다.
   *   상호·소재지·대표자 이름은 이미 위에 있고 등기부와 대조된 값이다.
   */
  mailOrderNo: '2026-세종-0591',
  mailOrderAuthority: '세종특별자치시',
  /**
   * 🔴 [2026-08-28] 영문 지면용 기관 이름.
   *   신고번호를 영문 사이트 꼬리말에 넣었더니 `build-kcw-birthday-pages` 의 자가시험
   *   「⛔ 화면에 우리말이 없다」가 **바로 걸렸다.** 그 검사가 옳다 —
   *   영어 손님은 한국어 줄에서 읽기를 멈춘다.
   *
   * ⭐ 그래서 기관 이름은 영문 지면에서 **Sejong** 으로 쓴다.
   * ⛔ 다만 **번호 자체(`2026-세종-0591`)는 못 바꾼다.** 그것이 그 번호의 «이름»이고,
   *   바꿔 적으면 조회가 안 되는 거짓 번호가 된다. 「세종」 넉 자는 그래서 남는다.
   */
  mailOrderAuthorityEn: 'Sejong',
  /**
   * 🔴 [2026-09-11 · 사장님 지시] **두 꼴을 «같이» 적는다.**
   *
   * > 「로마자를 곁에 붙인다 「2026-Sejong-0591 (Sejong)」처럼 — 네 사이트를 «같이» 고쳐야 한다
   * >  >>>>> **두 개를 같이 써**....다국어 홈페이지는 **영어를 앞에, 한국어를 뒤에**...
   * >  **백년지도만 한국어 앞에, 영어 뒤에**」
   *
   * ⭐ 이것이 위 주석의 걱정(「로마자로 바꾸면 조회가 안 되는 거짓 번호가 된다」)을 푼다 —
   *   **바꾸는 것이 아니라 곁에 붙이는 것**이라 진짜 번호가 화면에 그대로 남는다.
   * ⛔ 그러니 로마자만 적은 자리를 만들지 않는다. 늘 «둘 다»다.
   * ⚠ 순서가 사이트마다 다르다 — 다국어(케이라이프맵·KCW·서울마켓츠)는 영어가 앞,
   *   백년지도는 한국어가 앞이다. 그래서 두 상수를 둔다.
   */
  mailOrderNoRoman: '2026-Sejong-0591',
  /** 다국어 지면용 — 영어가 앞 */
  mailOrderBothEn: '2026-Sejong-0591 (Sejong) · 2026-세종-0591 (세종특별자치시)',
  /** 백년지도용 — 한국어가 앞 */
  mailOrderBothKo: '2026-세종-0591 (세종특별자치시) · 2026-Sejong-0591 (Sejong)',
  /* ⚠ 본점 표기도 등기부 그대로다 — **「제상가1동 101호」**. 「상가1동 1층 101호」가 아니다.
     「1층」은 우리가 덧붙인 말이었다. 등기부에 없는 말을 주소에 넣지 않는다. */
  address: 'Unit 101, Commercial Bldg. 1, 441 Namsejong-ro, Boram-dong, Sejong, Republic of Korea',
  addressKo: '세종특별자치시 남세종로 441, 제상가1동 101호 (보람동, 호려울마을5단지)',
  /** 네 사이트 공통 대표번호. 국제 표기는 +82-70-5236-1029 */
  tel: '070-5236-1029',
  telIntl: '+82-70-5236-1029',
  /**
   * 🔴 2026-08-14 — **회사 도메인 메일로 바꿨다.**
   *
   *   사장님 지시(8/13) 「대표메일 작업 후 모든 유닛에 알리고 **푸터도 모두 수정**하라」를
   *   8/14 에 2번이 「네 사이트 전부에 옛 주소가 그대로」로 다시 잡아 냈다.
   *   여기 한 줄이 **네 사이트의 푸터·About·JSON-LD 를 함께** 움직인다.
   *
   * ⚠ 별칭(cs@)은 2번이 관리 콘솔에서 붙인다. 붙기 전에는 admin@ 으로만 받는다.
   *   2번 글(8/13) — 「코드는 cs@ 로 바꾸되, **개봉 전에 내가 별칭을 붙였는지 확인하고** 여십시오」
   * ⛔ admin@klifedesign.net 은 지면에 적지 않는다. 관리용이라 밖에 알리지 않는다.
   * ⛔ klifedesign.**com** 은 남의 것이다(미국 Kawaiola Life Design LLC). 절대 쓰지 않는다.
   */
  email: 'cs@klifedesign.net',
  foundedYear: 2025, // 법인 개업일 2025-07-15
  /**
   * 🔴 [2026-10-13] **더한 칸이다.** 사장님이 SeoulMarkets 꼬리말을 KLifeDesign 으로
   *   바꾸라 하셔서 `PUBLISHER_SM` 을 쓰던 28자리를 `PUBLISHER` 로 옮겼는데,
   *   그중 JSON-LD 의 `foundingDate` 가 `PUBLISHER_SM.openedOn` 을 쓰고 있었다.
   *   **PUBLISHER 에는 그 칸이 없어서 `undefined` 가 될 뻔했다.**
   *   ⭐ 상수를 갈아끼울 때는 «쓰는 칸이 양쪽에 다 있나»부터 센다.
   *     화면은 멀쩡하고 구글이 읽는 값만 비는 것이 가장 조용한 흠이다.
   * ⚠ 법인 개업일이다(위 foundedYear 주석의 2025-07-15 과 같은 사실이다).
   */
  openedOn: '2025-07-15',
} as const;

/**
 * 🔴 **SeoulMarkets 만의 발행 주체 — 범진아카데미.** (2026-09-05 사장님 지시)
 *
 * > 사장님: 「**서울마켓츠 범진아카데미에 맞게 푸터 수정해라**」
 *
 * ── 왜 위 `PUBLISHER` 를 그대로 못 쓰나 ──────────────────────
 * `PUBLISHER`(KLifeDesign InC.)는 **세 사이트가 함께** 쓴다. 그것을 고치면
 * kculturewire·100yearmap 의 발행 주체까지 같이 바뀐다. 사장님이 짚으신 것은
 * **서울마켓츠 하나**이므로, 상수를 갈라 여기만 바꾼다.
 * ⚠ 6번이 8/30 에 이미 이 어긋남을 적어 두었다 — 「푸터/발행주체 결정(현 KLifeDesign Inc
 *   ↔ 도전자 범진아카데미 불일치 — 사장님 「바꿔야겠네」, ⛔나 혼자 안 바꿈)」.
 *   오늘 사장님이 결정하셨으므로 이제 바꾼다.
 *
 * ── 값의 출처 ───────────────────────────────────────────
 * 사장님이 주신 **사업자등록증 PDF 원문**에서 글자 그대로 옮겼다
 * (`범진아카데미 사업자등록증.pdf` · 2026-05-14 세종세무서장 발급 · 발급사유 「상호 변경」).
 * ⛔ 짐작으로 채운 칸이 하나도 없다. 못 읽은 것은 아래 「없는 것」에 적었다.
 * ⛔ **대표자 생년월일(등록증에 있음)은 지면에 안 넣는다** — 개인정보다.
 *   위 `PUBLISHER` 에서도 같은 이유로 뺐다.
 *
 * ── ⛔ 없는 것 — 0 으로 채우지 않는다 ────────────────────────
 * ① **영문 상호가 없다.** 법인 등기부가 있는 KLifeDesign 과 달리 개인사업자
 *   등록증에는 영문 표기가 없다. 그래서 `legalName` 은 «우리가 옮긴 로마자»이고,
 *   괄호 안에 한글 정식 상호를 함께 적어 어느 쪽이 정본인지 드러낸다.
 * ② **통신판매업 신고번호가 없다 — 「대상 아님」이다.** 🔴 사장님 확인(2026-09-05): 「대상 아님」.
 *   2026-세종-0591 은 8/28 에 신고한 번호인데 그때 발행 주체는 KLifeDesign 이었고
 *   주소도 보람동이었다(여기는 조치원읍). 다른 사업자의 번호를 이 상호 아래 적으면
 *   거짓이 된다. 그래서 뺐고, 사장님이 **대상이 아니라고 확정하셨다.**
 *   ⛔ **다시 넣지 않는다. 「있습니까」를 다시 여쭙지도 않는다** — 끝난 이야기다
 *     (docs/사장님-지시-대장.md 「끝난 이야기」에 적어 두었다).
 *   ⚠ kculturewire·100yearmap 은 KLifeDesign 이 내므로 그 번호를 그대로 쓴다.
 *     여기서 뺀 것은 서울마켓츠 하나다.
 * ③ 연락 메일·전화는 회사 공용 창구를 그대로 쓴다 — 손님이 닿는 곳이지
 *   법적 주체 표기가 아니다. 바꿔야 하면 사장님 말씀을 듣고 바꾼다.
 */
export const PUBLISHER_SM = {
  /** ⚠ 로마자 표기는 «우리가 옮긴 것»이다. 등록증에 영문 상호가 없다 */
  legalName: 'Beomjin Academy',
  legalNameKo: '범진아카데미',
  bizRegNo: '233-06-03536',
  representative: 'Park In-taek',
  representativeKo: '박인택',
  /** 등록증 「사업장 소재지」 글자 그대로 */
  addressKo: '세종특별자치시 조치원읍 충현로 159, 110동 1205호 (욱일아파트)',
  address: '159 Chunghyeon-ro, Jochiwon-eup, Sejong, Republic of Korea',
  /** 등록증 「사업의 종류」 */
  bizTypeKo: '전문, 과학 및 기술서비스업 · 기타 인문 및 사회과학 연구개발업',
  bizType: 'Professional, scientific and technical services — research and development in the humanities and social sciences',
  openedOn: '2025-09-04',
  taxOffice: '세종세무서',
  taxOfficeEn: 'Sejong District Tax Office',
  certIssuedOn: '2026-05-14',
  /**
   * ⛔ **전화번호를 적지 않는다.** 사장님 지시(2026-09-05) — 「전화번호 공개 안 해도 되면 하지마」.
   *
   * 안 해도 되는지 재 봤다.
   *   · SeoulMarkets 에는 결제·구독·페이월이 없다(CLAUDE.md 「이 프로젝트가 아닌 것」).
   *     전자상거래법의 전화번호 표시의무는 «통신판매업자»에게 걸리는데, 그 신고는
   *     KLifeDesign 명의이고 이 상호로는 없다. 그러니 이 지면에 걸리는 의무가 아니다.
   *   · 바꾸기 전 꼬리말에도 전화번호는 «원래 없었다» — 상호·주소·사업자번호뿐이었다.
   *     즉 빼는 것이 아니라 «넣지 않는» 것이다.
   *   · 검색 신뢰도(YMYL)에 필요한 연락 수단은 /contact 와 메일로 이미 있다.
   *
   * ⚠ 사장님이 주신 번호는 **개인 휴대전화**다. 이 저장소는 GitHub Pages 백업으로
   *   공개 미러가 나가므로, 지면에 안 내더라도 «코드에 적어 두는 것만으로» 노출된다.
   *   그래서 상수에도 남기지 않는다. 필요해지면 그때 사장님께 다시 여쭙는다.
   */
  /**
   * 🔴 [2026-09-05] 사장님이 주신 범진아카데미 연락 메일이다.
   *   ⚠ 처음엔 회사 공용 창구(cs@klifedesign.net)를 그대로 쓰려 했다. 그러면 지면이
   *     「범진아카데미가 냅니다」라고 해놓고 «다른 회사 메일»을 적는 꼴이 된다.
   *     발행 주체를 갈랐으면 닿는 곳도 갈라야 어긋나지 않는다.
   *   ⛔ cs@klifedesign.net 은 kculturewire·100yearmap 이 계속 쓴다. 그쪽은 안 건드린다.
   */
  email: 'intelligentsiatv@gmail.com',
} as const;

/**
 * 카테고리는 「데이터 출처가 확보된 시장」 단위로 나눈다.
 * 선물·옵션은 별도 카테고리로 두지 않고 기초자산이 속한 시장에 넣는다
 * (코스피200선물→equities, 달러선물→fx, 국채선물→rates).
 * 금융 매체가 실제로 지면을 나누는 방식이고, 내비게이션도 5개 선에서 지킬 수 있다.
 */
export const CATEGORIES = [
  {
    slug: 'equities',
    label: 'Equities',
    seoTitle: 'Korean stock market — KOSPI, KOSDAQ, Samsung',
    blurb: 'Listed Korean stocks, indices, ETFs and equity derivatives.',
  },
  {
    slug: 'fx',
    label: 'FX',
    seoTitle: 'Korean won (KRW) exchange rate & currency',
    blurb: 'The won against the dollar and its major crosses, plus currency futures.',
  },
  {
    slug: 'rates',
    label: 'Rates',
    seoTitle: 'Korea bond yields & interest rates',
    blurb: 'Korean government and corporate bonds, yields, and the policy rate.',
  },
  {
    slug: 'commodities',
    label: 'Commodities',
    seoTitle: 'Korea commodities — oil & gold prices',
    blurb: 'Oil, gold and emissions traded through Korean venues.',
  },
  {
    slug: 'funds',
    label: 'Funds',
    seoTitle: 'Korean funds — performance & fees',
    blurb: 'Korean fund performance, fees and the managers behind them.',
  },
  {
    slug: 'macro',
    label: 'Macro',
    seoTitle: 'Korea economy & macro data — GDP, exports, prices',
    blurb: 'Growth, prices, employment and the external balance.',
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

/**
 * 광고. 승인 후 여기에 클라이언트 ID를 넣으면 슬롯이 살아난다.
 * 비어 있으면 운영 빌드에서 빈 박스를 그리지 않는다.
 */
export const ADS = {
  /**
   * 🔴 [2026-09-02 · 사장님 직접 지시] 애드센스 계정을 **새 계정으로 바꿨다** —
   *   admin@klifedesign.net → ca-pub-3547185342873229. 사장님: 「이걸 붙여. 소유확인안됨」
   *
   * ⚠ 옛 값은 pub-5113515144381167(개인계정 parkintaek2)였다. 옛 계정을 «지켜야 한다»고
   *   판단했다가 사장님이 「광고 안나가」로 바로잡아 주셨다 — 재 보니 네 사이트 전부
   *   광고 자리(ins.adsbygoogle)가 **0개**이고 `slots` 가 빈 문자열이다. 즉 옛 계정으로
   *   나가는 광고가 처음부터 없었다. 지킬 수입이 없으므로 한 계정으로 정리한다.
   * ⛔ 이 값을 «재지 않고» 바꾸지 않는다. 바꾸기 전에 라이브를 한 줄로 잰다 —
   *   curl -s <주소> | grep -c 'class="adsbygoogle"'
   */
  /**
   * 🔴 [2026-09-07 · 5번 실측] **slots 가 빈 것은 결함이 아니다. 지금은 채울 수 없다.**
   *
   *   그날 klifemap 에서 「광고가 CSP 로 막혀 노출 0」을 잡고, 같은 자로 우리 셋도 재 봤다.
   *   우리는 CSP 헤더가 아예 없어 «막힘은 없었다». 그런데도 광고가 안 붙었다 —
   *
   *     세 사이트 다  로더 O · sdk O · 칸 1개 · **채워짐 0 · 안채워짐 1 · 높이 0**
   *
   *   까닭이 두 겹이다. 하나만 보고 고치려 들면 헛일한다 —
   *     1. 여기 slots 가 빈 문자열이라 data-ad-slot="" 으로 나간다
   *     2. 애드센스 계정이 **아직 심사 중**이다 — 계정 화면 글 그대로:
   *        「사이트의 광고 게재 가능 여부 검토 중 · 모든 단계를 완료했습니다」
   *        ⇒ 승인 전에는 광고 «단위»를 만들 수 없어 1번을 고칠 방법이 없다
   *
   *   ✅ 우리가 할 일은 다 해 둔 상태다 — 네 사이트가 계정에 등록돼 있고
   *     (100yearmap.com · seoulmarkets.com · kculturewire.com · klifemap.ai),
   *     ads.txt 도 셋 다 200 이다.
   *
   *   ⛔ 그러니 「광고가 안 나온다」를 결함으로 적지 않는다. 사장님께 올릴 일도 아니다.
   *   ✅ 승인이 났는지는 **자로 잰다** — node scripts/check-ad-fill.mjs
   *     승인되면 그 자가 「심사중」에서 «단위없음»으로 바뀐다. 그때 단위를 만들어
   *     여기 두 값을 채우고 배포한다. 자가 그 순간을 알려 주므로 사람이 기억하지 않는다.
   */
  client: 'ca-pub-3547185342873229',
  /**
   * 🔴 [2026-09-13 · 6번] 승인 확인 후 광고 단위 둘을 만들어 채웠다 —
   *   banner-responsive(디스플레이, 반응형) · inarticle-responsive(인아티클).
   *   check-ad-fill.mjs 가 「단위없음」에서 「채워짐」으로 바뀌는지 다시 잰다.
   */
  slots: { banner: '2467100360', inArticle: '2718381807' },
} as const;

/**
 * 🔴 [2026-09-13 지시] 「투자자문 아님을 기사 «말미»에만 쓰라」·「투자는 본인 책임하에
 * 하는 것도 명기하라」 — 문구를 다듬었다. 전에는 기사 «위쪽»(방법론 고지 줄)에도 짧게
 * 한 번 더 붙어 있었는데, 그건 뺐다(src/pages/article/[...id].astro) — 여기 이 문장
 * (기사 끝 DataNotes·전역 Footer)에서만 낸다.
 */
export const DISCLAIMER = {
  short: 'Not investment advice — invest at your own risk.',
  ai: 'AI-assisted, human-reviewed sourcing.',
  long: `${SITE.name} publishes data journalism for general information only. Nothing here is investment advice, a recommendation, or an offer to buy or sell any security — any investment you make is at your own risk and responsibility. Figures are derived from official public data sources and may be revised by the issuing agency. Verify independently before acting.`,
} as const;

/**
 * ⭐ **자매 사이트** — 우리 마케팅 두 축 중 하나.
 *
 * 사장님이 정하신 유일한 마케팅은 **검색 유입**과 **자사 사이트 간 유입**이다.
 * 2026-08-05 에 실측해 보니 **네 사이트 사이 링크가 0개**였다. 축 하나가 없었다.
 *
 * 검색 쪽에도 걸린다 — 인바운드 링크가 하나도 없으면 검색엔진이 **찾아올 길이 없다.**
 * 그날 서버 기록으로 24시간 동안 검색엔진 크롤러가 **0건**이었다.
 *
 * 🔴 [2026-10-05 17:3x · 5번] **klifemap.ai 를 넣었다.** 사장님 —
 *   「순위를 무조건 높여......커뮤니티 잘 활용해서」
 *
 *   여기 적혀 있던 「PG 승인으로 보류」는 **2026-08-05 의 사정**이고, 그 뒤로
 *   klifemap.ai 는 라이브다. 100yearmap 쪽 꼬리말은 2026-09-04 에 그것을 알아채고
 *   되살렸는데 **이 상수와 `src/layouts/WikiTip.astro` 는 그대로 남았다.**
 *   한 달을 「아직 보류」라는 옛 주석 아래 빠져 있었던 셈이다.
 *   ⭐ 하나를 고치면 인용한 곳까지 따라간다 — 그때 못 따라간 두 자리가 여기였다.
 *
 *   실측(라이브 첫 화면, `<a href>` 안만 셈) —
 *     klifemap → 셋 다 1 · 100y → klifemap 2 · **kcw 0 · seoulmarkets 0**
 *   klifemap 은 지면 3,004장에 30일 노출이 **7**이다(다른 셋 508·839·1,120).
 *   표본 27장 가운데 93%를 구글이 한 번도 안 왔다 — 수집이 안 흐른다.
 *   seoulmarkets 는 노출 1,120 으로 구글이 가장 잘 오는 자리다. 여기서 걸면 흐른다.
 *
 * ⚠ 영문 매체이므로 **영어 화면**(`?lang=en`)으로 보낸다. 한국어 화면을 물리면
 *   영어권 독자가 눌렀을 때 거기서 끝난다 — 2026-08-10 에 겪은 자리다.
 * ⚠ wiki-tip.com 은 아직 안 넣는다 — 네임서버가 안 넘어왔다(302).
 *   **살아 있는 것만 건다.** 죽은 링크는 없느니만 못하다.
 */
export const SISTER_SITES = [
  {
    name: '100 Year Map',
    url: 'https://100yearmap.com/',
    what: 'Korean schools and majors, by the numbers',
  },
  {
    name: 'K Culture Wire',
    url: 'https://www.kculturewire.com/',
    what: 'K-pop, drama and film, counted with the numbers behind them',
  },
  {
    name: 'KLifeMap',
    url: 'https://klifemap.ai/?lang=en',
    what: 'Korean fortune-telling, read as data',
  },
] as const;
