/**
 * paypal.mjs — **서울마켓츠 달러 결제.** 페이팔 Orders v2.
 * ─────────────────────────────────────────────────────────────────────────
 * 사장님 지시 (2026-09-13):
 *   「**페이팔 결제붙여**」 · 「**달러 결제되게 해**」 · 「페이팔 등 **국적불문 결제**」
 *   「Email … We send an invoice … Pay by bank transfer … **이런 절차 필요없이 바로 결제**할 수 있게 해」
 *
 * 무엇이 있었나 — 그 지면은 「메일 주세요 → 인보이스 보냅니다 → 원화로 계좌이체」였다.
 *   ① 영어권 손님은 원화 계좌이체를 할 수 없다. 즉 **팔 수가 없었다.**
 *   ② 사람이 메일을 읽고 인보이스를 만들어야 했다 —
 *      경영원칙 **「사람을 거치는 계획을 세우지 않는다」**를 정면으로 어긴다.
 *
 * 🔴 지키는 것 넷
 *   ⛔ 금액을 «손님이 보낸 값»으로 정하지 않는다. 상품 코드만 받고 값은 서버가 정한다.
 *      안 그러면 $2,990 짜리를 $0.01 로 사 간다.
 *   ⛔ 승인(capture)을 «브라우저 말»만 듣고 믿지 않는다. 페이팔에 다시 물어 확인한다.
 *   ⛔ 시크릿을 어디로도 내보내지 않는다. clientId 만 화면에 간다.
 *   ⛔ 열쇠가 없으면 «되는 척하지 않는다». 화면에 결제 단추를 아예 안 낸다.
 */

const 라이브 = 'https://api-m.paypal.com';
const 샌드박스 = 'https://api-m.sandbox.paypal.com';

/** 진짜 돈이 오가는 곳인가 — PAYPAL_MODE 가 정확히 'live' 일 때만 */
export function 진짜돈인가() {
  return String(process.env.PAYPAL_MODE ?? '').trim().toLowerCase() === 'live';
}

export function 밑주소() {
  return 진짜돈인가() ? 라이브 : 샌드박스;
}

/** 열쇠가 다 있나. ⛔ 하나라도 없으면 결제 단추를 내지 않는다 */
export function 켜졌나() {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_SECRET);
}

/** 화면에 나가도 되는 것만. ⛔ 시크릿은 절대 여기 담지 않는다 */
export function 화면에낼것() {
  return {
    enabled: 켜졌나(),
    clientId: 켜졌나() ? process.env.PAYPAL_CLIENT_ID : null,
    currency: 'USD',
    live: 진짜돈인가(),
  };
}

let 토큰 = null;      /* { 값, 만료 } — 32,400초짜리를 매번 새로 받지 않는다 */

export async function 토큰받기(지금 = Date.now()) {
  if (!켜졌나()) throw new Error('PayPal keys are not configured');
  if (토큰 && 토큰.만료 > 지금 + 60_000) return 토큰.값;
  const 기본 = Buffer.from(process.env.PAYPAL_CLIENT_ID + ':' + process.env.PAYPAL_SECRET).toString('base64');
  const r = await fetch(밑주소() + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + 기본, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error('PayPal token failed: ' + (j.error_description || j.error || r.status));
  토큰 = { 값: j.access_token, 만료: 지금 + (Number(j.expires_in || 3600) * 1000) };
  return 토큰.값;
}

/* 시험이 끼어들 수 있게 — ⚠ 제품 코드에서 부르지 않는다 */
export function _토큰비우기() { 토큰 = null; }

/**
 * 주문을 만든다. ⛔ 금액은 «서버가 정한 상품표»에서만 온다.
 * @param 상품 licence-products.mjs 의 한 줄
 */
export async function 주문만들기(상품, 데이터셋코드 = null, 부르기 = fetch) {
  if (!상품 || !상품.usd) throw new Error('unknown product');
  const t = await 토큰받기();
  const r = await 부르기(밑주소() + '/v2/checkout/orders', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 상품.코드,
        /* ⭐ 무엇을 샀는지 페이팔 쪽에도 남긴다 — 나중에 따질 때 우리 기록이 아니라 «그쪽 기록»이 근거가 된다 */
        custom_id: (상품.코드 + (데이터셋코드 ? ':' + 데이터셋코드 : '')).slice(0, 127),
        /* 🔴 [2026-09-15 · 사장님 「결제창도 그렇게 바꿔」] 지면 로고는 SMarkets 인데
           결제창·카드 명세서가 SeoulMarkets 이면 손님이 결제 직전에 멈추고, 나중에
           명세서에 모르는 이름이 찍히면 이의제기로 간다.
           ⛔ 한쪽을 버리지 않는다 — 브랜드와 «도메인»을 같이 적어 손님이 맞춰 볼 수 있게 한다.
           ⚠ 값·통화·흐름은 한 글자도 안 건드렸다. 보이는 «이름»만 바꾼다. */
        description: ('SMarkets — ' + 상품.이름 + (데이터셋코드 ? ' (' + 데이터셋코드 + ')' : '')).slice(0, 127),
        amount: { currency_code: 'USD', value: 상품.usd },
      }],
      /* brand_name 은 페이팔 결제창 «맨 위»에 뜨는 파는 이의 이름이다 — 지면 로고와 같아야 한다 */
      application_context: { brand_name: 'SMarkets (seoulmarkets.com)', shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW' },
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.id) throw new Error('PayPal order failed: ' + (j.message || r.status));
  return j.id;
}

/**
 * 승인을 «페이팔에 다시 물어» 확인한다.
 * ⛔ 브라우저가 「샀어요」라고 해도 그대로 믿지 않는다.
 * ⛔ 금액과 통화가 «우리가 정한 값과 정확히 같아야» 통과다.
 */
export async function 승인확인(주문번호, 상품, 부르기 = fetch) {
  if (!주문번호 || !/^[A-Za-z0-9-]{6,64}$/.test(String(주문번호))) return { ok: false, 왜: 'bad order id' };
  if (!상품) return { ok: false, 왜: 'unknown product' };
  const t = await 토큰받기();
  const r = await 부르기(밑주소() + '/v2/checkout/orders/' + 주문번호 + '/capture', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
  });
  const j = await r.json().catch(() => ({}));
  return 승인읽기(j, 상품);
}

/**
 * 페이팔 답을 읽어 «정말로 받았나»를 가른다. 순수함수라 시험할 수 있다.
 *
 * 🔴 [2026-09-15 · 5번→6번 · 사장님 지시, 9/16 21시] 「회원가입 안하면 정보를 어떻게
 *   보내지?」 — 페이팔 승인 응답에 `payer.email_address`(구매자 메일)가 들어 있는데
 *   여태 여기서 «버리고» 있었다. 이제 함께 낸다 — server.mjs 가 이것으로 손님에게
 *   내려받기 링크를 편지로 보낸다.
 * ⛔ 없으면 null 이다. 「없다」를 빈 문자열로 두면 나중에 빈 문자열로 메일을 보내려 든다.
 */
export function 승인읽기(답, 상품) {
  /* ⛔ [2026-09-13] 검사가 잡았다 — 상품이 없으면 아래에서 터졌다.
       「무엇을 샀는지 모르는 결제」는 터질 일이 아니라 «막을» 일이다. */
  if (!상품 || !상품.usd) return { ok: false, 왜: 'unknown product' };
  if (!답 || 답.status !== 'COMPLETED') {
    return { ok: false, 왜: 'not completed (' + (답 && 답.status ? 답.status : '?') + ')' };
  }
  const 칸 = (답.purchase_units || [])[0];
  const 잡힌것 = 칸 && 칸.payments && (칸.payments.captures || [])[0];
  if (!잡힌것 || 잡힌것.status !== 'COMPLETED') return { ok: false, 왜: 'capture not completed' };
  const 금액 = 잡힌것.amount || {};
  if (금액.currency_code !== 'USD') return { ok: false, 왜: 'wrong currency: ' + 금액.currency_code };
  /* ⛔ 문자열로 비교하면 '990.0' 과 '990.00' 이 다르다고 나온다. 센트 단위 정수로 맞댄다 */
  if (센트(금액.value) !== 센트(상품.usd)) {
    return { ok: false, 왜: 'wrong amount: got ' + 금액.value + ', expected ' + 상품.usd };
  }
  const 산사람 = 답.payer || {};
  const 이름칸 = 산사람.name || {};
  const 산사람이름 = [이름칸.given_name, 이름칸.surname].filter(Boolean).join(' ') || null;
  return {
    ok: true,
    결제번호: 잡힌것.id,
    주문내용: 칸.custom_id || 잡힌것.custom_id || null,
    금액: 금액.value,
    산사람메일: 산사람.email_address || null,
    산사람이름,
  };
}

/**
 * 페이팔 «구독» 답을 읽어 «지금도 유효한가」를 가른다. 순수함수 — 시험할 수 있다.
 *
 * 🔴 [2026-09-24 · 2번이 잡음] 월 정기결제(single_monthly·all_monthly)는 지면·주문
 *   생성(`actions.subscription.create`)까지 다 붙어 있었는데, «다운로드 확인» 쪽은
 *   그대로 승인읽기() 를 썼다. 승인읽기() 는 v2/checkout/orders(일회성 주문) 응답
 *   모양(status:COMPLETED·purchase_units…)만 읽는다 — 구독 응답(v1/billing/
 *   subscriptions, status:ACTIVE·plan_id…)은 모양이 달라 **항상 「not completed」로
 *   떨어졌다.** 즉 월 구독으로 결제한 손님은 페이팔에 돈을 내고도 다운로드가
 *   전원 402(거절)였다 — 아무도 안 사 봐서 아무도 못 봤다.
 * ⚠ 금액 대조 대신 **요금제(plan_id) 대조**를 쓴다 — 구독 응답에는 그 결제주기의
 *   낱개 금액이 없고(정기 결제 이력은 별도 API다), 요금제 자체가 「무엇을 얼마에
 *   파는가」를 이미 페이팔 쪽에 고정해 둔 것이라 이것으로 충분하다.
 */
export function 구독읽기(답, 상품) {
  if (!상품 || !상품.planId) return { ok: false, 왜: 'unknown product' };
  if (!답 || !답.status) return { ok: false, 왜: 'provider error' };
  if (답.status !== 'ACTIVE') return { ok: false, 왜: 'subscription not active (' + 답.status + ')' };
  if (답.plan_id !== 상품.planId) {
    return { ok: false, 왜: 'wrong plan: got ' + 답.plan_id + ', expected ' + 상품.planId };
  }
  const 구독자 = 답.subscriber || {};
  const 이름칸 = 구독자.name || {};
  const 산사람이름 = [이름칸.given_name, 이름칸.surname].filter(Boolean).join(' ') || null;
  return {
    ok: true,
    결제번호: 답.id || null,
    주문내용: 답.custom_id || null,
    금액: 상품.usd,
    산사람메일: 구독자.email_address || null,
    산사람이름,
  };
}

/** 구독이 «지금 유효한가»를 페이팔에 되묻는다(v1/billing/subscriptions). 산주문인가() 가 월 상품일 때 부른다 */
export async function 구독확인(구독번호, 상품, 부르기 = fetch) {
  if (!구독번호 || !/^[A-Za-z0-9-]{6,64}$/.test(String(구독번호))) return { ok: false, 왜: 'bad subscription id' };
  if (!상품 || !상품.planId) return { ok: false, 왜: 'unknown product' };
  const t = await 토큰받기();
  const r = await 부르기(밑주소() + '/v1/billing/subscriptions/' + 구독번호, {
    headers: { Authorization: 'Bearer ' + t },
  });
  const j = await r.json().catch(() => ({}));
  return 구독읽기(j, 상품);
}

/**
 * 이미 낸 주문/구독인가를 «다시» 확인한다 — 다운로드 때 쓴다.
 *
 * ⭐ 왜 이렇게 하나 — 서울마켓츠엔 DB 가 없다. 그래서 «누가 샀나»를 우리가 저장하지 않고
 *   **페이팔에 물어본다.** 페이팔이 진실의 근원이다.
 *   · 저장소가 필요 없다        · 링크가 만료되지 않는다(지면의 약속 그대로)
 *   · 위조할 수 없다            · 우리가 손님 정보를 들고 있지 않아도 된다
 * ⚠ 다운로드마다 페이팔을 한 번 부른다. 다운로드는 드물어 괜찮다.
 * ⚠ 상품.기간 이 'month' 면 «주문」이 아니라 «구독」이다 — 다른 API 로 되묻는다.
 */
export async function 산주문인가(주문번호, 상품, 부르기 = fetch) {
  if (!주문번호 || !/^[A-Za-z0-9-]{6,64}$/.test(String(주문번호))) return { ok: false, 왜: 'bad order id' };
  if (!상품) return { ok: false, 왜: 'unknown product' };
  if (상품.기간 === 'month') return 구독확인(주문번호, 상품, 부르기);
  const t = await 토큰받기();
  const r = await 부르기(밑주소() + '/v2/checkout/orders/' + 주문번호, {
    headers: { Authorization: 'Bearer ' + t },
  });
  const j = await r.json().catch(() => ({}));
  return 승인읽기(j, 상품);
}

/**
 * 결제할 때 남긴 「상품:데이터세트」와 지금 요청한 것이 같은가. (2026-12-29 사장님 승인)
 * 주소의 dataset 값만 바꿔 다른 데이터세트까지 받는 것을 막는다.
 * 처음 판매한 날(2026-09-13)부터 모든 주문에 기록해 왔으므로 기록이 없으면 받지 않는다.
 */
export function 주문내용맞나(주문내용, 상품코드, 데이터셋코드 = null) {
  if (!주문내용 || !상품코드) return false;
  const [상품, 셋 = ''] = String(주문내용).split(':');
  return 상품 === 상품코드 && (!데이터셋코드 || 셋 === 데이터셋코드);
}

/** '990.00' → 99000 . ⛔ 부동소수로 비교하지 않는다 */
export function 센트(v) {
  const s = String(v ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
  const [앞, 뒤 = ''] = s.split('.');
  return Number(앞) * 100 + Number((뒤 + '00').slice(0, 2));
}
