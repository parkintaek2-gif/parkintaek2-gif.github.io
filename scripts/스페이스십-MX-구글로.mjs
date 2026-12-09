/**
 * 스페이스십-MX-구글로.mjs — klifedesign.net 의 메일 수신 서버(MX)를 다음(ASPMX.daum.net, 10)에서 구글(smtp.google.com, 1)로 바꾼다.
 * 사장님 2026-12-08 「admin@klifedesign.net는 지메일이야」 「알아서 해」 — 11월 27일 밤 다음 스마트워크 설정 때 MX 가 다음으로 바뀌어,
 * 밖에서 admin@ 으로 온 메일이 admin 지메일에 들어오지 않고 있었다.
 * MX 한 줄만 바꾼다. A·CNAME·TXT 줄은 건드리지 않는다. 바꾸기 전 값을 적어 두고, 저장 뒤 화면을 다시 열어 읽는다.
 *   node scripts/스페이스십-MX-구글로.mjs            (지금 값과 저장 단추만 본다)
 *   node scripts/스페이스십-MX-구글로.mjs --바꾼다
 */
import puppeteer from 'puppeteer-core';
const 바꾼다 = process.argv.includes('--바꾼다');
const 주소 = 'https://www.spaceship.com/ko/application/advanced-dns-application/manage/klifedesign.net/';
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
const 읽기 = () => p.evaluate(() => [...document.querySelectorAll('input[name=exchange], input[name=preference], input[name=address], input[name=cname], input[name=txtData]')].filter((e) => e.offsetParent !== null).map((e) => e.name + '=' + e.value));
const 단추들 = () => p.evaluate(() => [...new Set([...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled).map((x) => (x.innerText || '').trim().slice(0, 24)).filter(Boolean))]);
try {
  await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 });
  await p.bringToFront();
  await new Promise((r) => setTimeout(r, 6000));
  if (/\/auth\//.test(p.url())) { console.log('🔴 로그인이 풀려 있다'); process.exitCode = 1; }
  else {
    const 전 = await 읽기();
    console.log('전', JSON.stringify(전));
    const 전단추 = await 단추들();
    if (!전.includes('exchange=ASPMX.daum.net') && !전.some((x) => /^exchange=.*daum/i.test(x))) { console.log('⬜ MX 가 다음이 아니다 — 바꾸지 않는다'); }
    else if (!바꾼다) { console.log('바꿀 것: exchange → smtp.google.com, preference → 1 (지금은 보기만)'); }
    else {
      const 넣는다 = async (고르개, 값) => { await p.click(고르개, { clickCount: 3 }); await p.keyboard.down('Control'); await p.keyboard.press('KeyA'); await p.keyboard.up('Control'); await p.keyboard.press('Backspace'); await p.type(고르개, 값, { delay: 30 }); await p.keyboard.press('Tab'); await new Promise((r) => setTimeout(r, 800)); };
      await 넣는다('input[name=exchange]', 'smtp.google.com');
      await 넣는다('input[name=preference]', '1');
      const 중 = await 읽기();
      console.log('넣은 뒤', JSON.stringify(중.filter((x) => /^(exchange|preference)=/.test(x))));
      const 뒤단추 = await 단추들();
      const 새단추 = 뒤단추.filter((x) => !전단추.includes(x));
      console.log('새로 생긴 단추', JSON.stringify(새단추));
      const 저장이름 = 뒤단추.find((x) => /^(업데이트|변경 사항 저장|변경사항 저장|저장|Update|Save changes|Save)$/i.test(x)) || 새단추.find((x) => /저장|save/i.test(x));
      if (!저장이름) { console.log('🔴 저장 단추를 못 찾았다 — 바꾸지 않고 끝낸다. 보이는 단추: ' + JSON.stringify(뒤단추.slice(-14))); }
      else {
        await p.evaluate((이름) => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent !== null && (e.innerText || '').trim().slice(0, 24) === 이름); x.click(); }, 저장이름);
        console.log('저장 단추 「' + 저장이름 + '」 누름');
        await new Promise((r) => setTimeout(r, 4000));
        const 확인 = await 단추들();
        const 확인이름 = 확인.find((x) => /^(확인|저장|변경 사항 저장|Confirm|Yes|예|계속)$/i.test(x) && !전단추.includes(x) && x !== 저장이름);
        if (확인이름) { await p.evaluate((이름) => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent !== null && (e.innerText || '').trim().slice(0, 24) === 이름); x.click(); }, 확인이름); console.log('확인 단추 「' + 확인이름 + '」 누름'); await new Promise((r) => setTimeout(r, 4000)); }
        const 알림 = await p.evaluate(() => [...document.querySelectorAll('[role=alert], [role=status], [class*=toast], [class*=Toast], [class*=notification]')].map((e) => (e.innerText || '').trim().slice(0, 120)).filter(Boolean).slice(0, 4));
        console.log('화면 알림', JSON.stringify(알림));
        await new Promise((r) => setTimeout(r, 3000));
        await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise((r) => setTimeout(r, 6000));
        console.log('다시 열어 읽음', JSON.stringify(await 읽기()));
      }
    }
  }
} finally { await p.close(); b.disconnect(); }
