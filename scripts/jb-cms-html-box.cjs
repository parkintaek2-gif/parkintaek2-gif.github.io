// 중부매일 CMS 「html소스추가」 상자를 한 번만 저장하고, 다시 읽어 내용이 같은지 대조한다. 웹출판은 누르지 않는다.
// 2026-12-30: 저장 화면을 탭으로 직접 열면 응답의 새로고침 코드가 같은 내용을 계속 다시 저장한다(893개 생긴 사고).
//   그래서 화면 안에서 요청을 한 번만 보내고, 저장 뒤 상자가 정확히 1개 늘었는지 센다. 1개가 아니면 멈춘다.
// 사용  node scripts/jb-cms-html-box.cjs list <종류>
//       node scripts/jb-cms-html-box.cjs add <종류> <판코드> <영역> <파일>
//       node scripts/jb-cms-html-box.cjs after <종류> <상자번호> <기준상자번호>   (같은 영역에서 기준 상자 바로 아래로 옮긴다)
//       node scripts/jb-cms-html-box.cjs set <종류> <판코드> <상자번호> <지금 파일> <새 파일>   (지금 내용이 파일과 같을 때만 바꾼다)
//       node scripts/jb-cms-html-box.cjs del <종류> <상자번호> <파일>   (파일과 내용이 같은 상자만 지운다)
const p = require('C:/Users/User/Documents/GitHub/klifemap/node_modules/puppeteer-core');
const fs = require('fs');
const { execFileSync } = require('child_process');
const [, , 일, 종류, ...A] = process.argv;
// 편집 화면은 &amp; 같은 기호를 풀어서 보여 준다. 양쪽을 같은 방식으로 풀어 비교한다
const 다듬 = (s) => String(s).replace(/\r\n/g, '\n').replace(/&(amp|lt|gt|quot|#39);/g, (_, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[k]).trim();
(async () => {
  const b = await p.connect({ browserURL: 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 300000 });
  const g = await b.newPage(); let 끝 = 0;
  const 목록 = () => g.evaluate(async (t) => {
    const r = await fetch('/edit/adminSection.html?type=' + t, { cache: 'no-store' }); const d = new DOMParser().parseFromString(await r.text(), 'text/html');
    return [...d.querySelectorAll('.edit-level1')].map((a) => ({ 영역: a.dataset.area, 상자: [...a.querySelectorAll('[data-mode=modify][data-idxno]')].map((x) => x.dataset.tp + x.dataset.idxno) }));
  }, 종류);
  const 내용 = (id) => g.evaluate(async (i) => { const t = await (await fetch('/edit/iframe/adminHtmlWriteForm.html?mode=modify&idxno=' + i, { cache: 'no-store' })).text(); const x = new DOMParser().parseFromString(t, 'text/html').querySelector('textarea'); return x ? x.value : null; }, id);
  const 보낸다 = (u, o) => g.evaluate(async (u, o) => { const r = await fetch(u, { method: 'POST', body: new URLSearchParams(o) }); return { s: r.status, u: r.url, t: (await r.text()).slice(0, 400) }; }, u, o);
  const 번호 = (L) => L.flatMap((x) => x.상자).filter((x) => /^html/.test(x));
  try {
    await g.goto('https://cms.jbnews.com/edit/iframe/adminHtmlWriteForm.html?mode=modify&idxno=213', { waitUntil: 'domcontentloaded', timeout: 150000 });
    if (!/^https:\/\/cms\.jbnews\.com\/edit/.test(g.url())) throw new Error('CMS 화면이 아니다 ' + g.url());
    const 전 = await 목록(); if (!번호(전).length) throw new Error('상자 목록을 읽지 못했다');
    if (일 === 'list') console.log(전.map((x) => x.영역 + ': ' + x.상자.join(',')).join('\n'));
    if (일 === 'add') {
      const [section, area, file] = A; const html = fs.readFileSync(file, 'utf8');
      execFileSync('node', [__dirname + '/check-jb-cms-html.mjs', file], { stdio: 'inherit' });
      const t0 = Date.now(); const r = await 보낸다('/edit/adminHtmlWrite.php', { mode: 'input', idxno: '', area, section, step: '', html });
      const 후 = await 목록(); const 새 = 번호(후).filter((x) => !번호(전).includes(x));
      console.log('응답 ' + r.s + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초 · ' + r.t.replace(/\s+/g, ' ').slice(0, 200)); console.log('새 상자 ' + 새.join(','));
      if (새.length !== 1) { 끝 = 1; console.log('멈춤: 새 상자가 1개가 아니다'); } else {
        const v = await 내용(새[0].slice(4)); const 같다 = 다듬(v) === 다듬(html); console.log('보낸 글자 ' + 다듬(html).length + ' · 저장된 글자 ' + 다듬(v).length + ' · ' + (같다 ? '내용 같음' : '내용 다름')); if (!같다) 끝 = 1;
        console.log('순서 ' + 후.find((x) => x.상자.includes(새[0])).상자.join(','));
      }
    }
    if (일 === 'after') {
      const [id, 기준] = A; const 칸 = 전.find((x) => x.상자.some((y) => y.replace(/^[a-z]+/, '') === 기준)); const 순 = 칸.상자.map((y) => y.replace(/^[a-z]+/, '')); if (!순.includes(id)) throw new Error('같은 영역에 있지 않다');
      const 새순 = 순.filter((x) => x !== id); 새순.splice(새순.indexOf(기준) + 1, 0, id);
      const r = await 보낸다('/edit/ajax/adminEditMove.php', { jsondata: JSON.stringify(새순.map((x, i) => ({ idxno: Number(x), area: Number(칸.영역), step: i + 1 }))) });
      const 후 = (await 목록()).find((x) => x.영역 === 칸.영역).상자.map((y) => y.replace(/^[a-z]+/, '')); const 맞다 = 후.join() === 새순.join(); console.log('이동 응답 ' + r.t.slice(0, 80) + ' · 순서 ' + 후.join(',') + ' · ' + (맞다 ? '계획대로' : '다름')); if (!맞다) 끝 = 1;
    }
    if (일 === 'set') {
      const [section, id, 옛, 새] = A; const 칸 = 전.find((x) => x.상자.includes('html' + id)); if (!칸) throw new Error('상자가 없다'); const 옛글 = fs.readFileSync(옛, 'utf8'), 새글 = fs.readFileSync(새, 'utf8'); execFileSync('node', [__dirname + '/check-jb-cms-html.mjs', 새], { stdio: 'inherit' });
      if (다듬(await 내용(id)) !== 다듬(옛글)) throw new Error('기존 파일과 내용이 달라 바꾸지 않는다');
      const o = await g.evaluate(async (i) => { const t = await (await fetch('/edit/iframe/adminHtmlWriteForm.html?mode=modify&idxno=' + i, { cache: 'no-store' })).text(); const f = new DOMParser().parseFromString(t, 'text/html').querySelector('textarea').closest('form'); return { act: f.getAttribute('action'), v: Object.fromEntries([...f.elements].filter((e) => e.name).map((e) => [e.name, e.value])) }; }, id);
      if (String(o.v.idxno) !== id || !/adminHtmlWrite\.php/.test(o.act)) throw new Error('저장 화면이 다르다 ' + o.act + ' ' + o.v.idxno);
      const r = await 보낸다('/edit/adminHtmlWrite.php', { ...o.v, section, area: 칸.영역, step: String(칸.상자.indexOf('html' + id) + 1), html: 새글 }); const 후 = await 목록(); const 같다 = 다듬(await 내용(id)) === 다듬(새글); const 배치 = JSON.stringify(전) === JSON.stringify(후);
      console.log('응답 내용 ' + r.t.replace(/\s+/g, ' ')); console.log('교체 응답 ' + r.s + ' · ' + id + ' ' + (같다 ? '내용 같음' : '내용 다름') + ' · 배치 ' + (배치 ? '그대로' : '달라짐')); if (!같다 || !배치) 끝 = 1;
    }
    if (일 === 'del') {
      const [id, file] = A; if (다듬(await 내용(id)) !== 다듬(fs.readFileSync(file, 'utf8'))) throw new Error('파일과 내용이 달라 지우지 않는다');
      const r = await 보낸다('/edit/adminHtmlDelete.php', { mode: 'delete', idxno: id, area: '', section: '', step: '' }); const 후 = await 목록();
      console.log('삭제 응답 ' + r.s + ' · 줄어든 상자 ' + 번호(전).filter((x) => !번호(후).includes(x)).join(','));
    }
  } catch (e) { 끝 = 1; console.log('멈춤 ' + e.message); } finally { await g.close(); b.disconnect(); process.exitCode = 끝; }
})();
