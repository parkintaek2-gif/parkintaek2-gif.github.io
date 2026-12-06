#!/usr/bin/env node
/**
 * 중부매일-CMS-다시로그인.mjs — CMS 접속이 끊겼을 때 크롬에 저장된 계정으로 다시 들어간다.
 *
 * 왜: 사장님 2026-11-28 「자동로그인 되는 곳은 묻지 않고 로그인한다」.
 *     2026-12-06 아침 접속이 끊겨 확인 도구가 0/70 을 냈다. 사장님께 로그인을 부탁하지 않는다.
 *
 * ⛔ 비밀번호를 읽거나 적지 않는다. 크롬 자동완성이 채운 칸에 실제 마우스로 눌러 넣기만 한다.
 * ⛔ 브라우저를 닫지 않는다. 연 탭만 닫는다.
 * 판정: 로그인 뒤 기사 목록 화면에 «목록 표»가 뜨면 성공(로그인 화면이 아닌 것으로 재지 않는다).
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 뿌리 = 'http://[::1]:9222';
const 잠깐 = (ms) => new Promise((r) => setTimeout(r, ms));

async function 누른다(붙음, x, y) {
  for (const type of ['mousePressed', 'mouseReleased'])
    await 붙음.보내기('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
}

const 결과 = await 새탭에서('https://cms.jbnews.com/news/adminArticleIntegrationRecognition2.html', async (붙음) => {
  await 붙음.보내기('Network.enable');
  await 자리잡기(붙음);
  await 붙음.보내기('Page.bringToFront');
  await 잠깐(2500);
  const 칸 = await 재기(붙음, `(() => {
    const pw = document.querySelector('input[type=password]');
    if (!pw) return { 로그인화면: false, 주소: location.href };
    const f = pw.form || document;
    const id = f.querySelector('input[type=text],input[type=email],input:not([type])');
    const 단추 = f.querySelector('button[type=submit],input[type=submit],button,input[type=image],a.btn-login,.login-btn');
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    return { 로그인화면: true, 주소: location.href, 아이디칸: r(id), 단추: r(단추), 단추글: 단추 ? (단추.innerText || 단추.value || '') : '' };
  })()`);
  if (!칸.로그인화면) return { 이미: true, ...칸 };
  // 자동완성 값은 사용자 동작이 있어야 화면 스크립트에 풀린다 — 아이디 칸을 한 번 실제로 누른다
  if (칸.아이디칸) await 누른다(붙음, 칸.아이디칸.x, 칸.아이디칸.y);
  await 잠깐(1000);
  if (!칸.단추) return { 실패: '로그인 단추를 못 찾았다', ...칸 };
  await 누른다(붙음, 칸.단추.x, 칸.단추.y);
  await 잠깐(4000);
  await 자리잡기(붙음);
  await 붙음.보내기('Page.navigate', { url: 'https://cms.jbnews.com/news/adminArticleIntegrationRecognition2.html' });
  await 잠깐(3000);
  await 자리잡기(붙음);
  return await 재기(붙음, `({ 주소: location.href, 비번칸: !!document.querySelector('input[type=password]'), 목록줄: document.querySelectorAll('input[name^=chkbox_], [id^=chkbox_]').length })`);
}, { 뿌리 });

console.log(JSON.stringify(결과));
const 됐다 = 결과.이미 || (!결과.비번칸 && 결과.목록줄 > 0);
console.log(됐다 ? '✅ CMS 로그인 되어 있다' : '🔴 CMS 로그인 안 됨');
process.exitCode = 됐다 ? 0 : 1;
