// jb-naver-mapping-login-try.mjs — 네이버 제휴 관리 로그인 화면에 저장된 계정이 채워져 있으면 로그인 버튼만 누르고, 이어서 화면 글을 읽는다.
// 계정·비밀번호 값은 읽어 적지 않는다(채워졌는지 길이만 본다). 보안 문제·추가 인증이 나오면 멈춘다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const out = process.argv[2] || 'docs/자국/jb-naver-mapping-live.txt';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://pub-iims.navercorp.com/', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(4000);
  const form = String(await 재기(c, '(() => JSON.stringify({ u: location.href, inputs: [...document.querySelectorAll("input")].map(i => ({ n: i.name || i.id, ty: i.type, len: (i.value || "").length, auto: i.matches(":-webkit-autofill") })), btns: [...document.querySelectorAll("button, input[type=submit], a.btn, a[class*=login]")].map(b => (b.innerText || b.value || "").trim().slice(0, 30) + "#" + (b.id || b.className)).slice(0, 20) }))()', 20000));
  console.log(form);
  const f = JSON.parse(form);
  if (!/login/i.test(f.u)) { console.log('이미 로그인된 상태'); }
  else {
    const pw = f.inputs.find((i) => i.ty === 'password');
    if (!pw || !(pw.len > 0 || pw.auto)) { console.log('저장된 계정이 채워지지 않았다 — 멈춘다'); return; }
    const r = String(await 재기(c, '(() => { const b = [...document.querySelectorAll("button, input[type=submit], a")].find(x => /^(로그인|LOGIN|Login)$/.test((x.innerText || x.value || "").trim())); if (!b) return "버튼 없음"; b.click(); return "눌렀다"; })()', 20000));
    console.log(r);
    await wait(8000);
  }
  const j = JSON.parse(String(await 재기(c, '(() => JSON.stringify({ u: location.href, t: document.title, links: [...document.querySelectorAll("a")].map(a => (a.innerText || "").trim().slice(0, 40) + " | " + a.href).filter(x => x.length > 4).slice(0, 200), body: document.body.innerText.slice(0, 30000) }))()', 30000)));
  fs.writeFileSync(out, j.u + '\n' + j.t + '\n\n' + j.links.join('\n') + '\n\n=====\n' + j.body, 'utf8');
  console.log(j.u + ' · ' + j.t + ' · 글 ' + j.body.length + '자');
});
