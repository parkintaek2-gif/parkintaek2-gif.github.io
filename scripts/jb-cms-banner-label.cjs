// 중부매일 배너의 「광고」 표시(label_use)만 바꾼다. 주소·그림·기간은 그대로 보내고, 저장 뒤 다른 값이 바뀌지 않았는지 대조한다.
// 사용  node scripts/jb-cms-banner-label.cjs <배너번호> <제목 일부> <Y|N>
const p = require('C:/Users/User/Documents/GitHub/klifemap/node_modules/puppeteer-core');
const [, , id, 제목, 값] = process.argv;
(async () => {
  if (!/^\d+$/.test(id) || !/^[YN]$/.test(값)) throw new Error('인수 확인');
  const b = await p.connect({ browserURL: 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 200000 });
  const g = await b.newPage();
  const 주소 = 'https://cms.jbnews.com/bannerpop/write.html?type=banner&mode=modify&idxno=' + id + '&page=1&banner_kind=normal';
  const 읽는다 = async () => { await g.goto(주소, { waitUntil: 'load', timeout: 100000 }); await new Promise((r) => setTimeout(r, 1500)); return g.evaluate(() => { const f = [...document.forms].find((x) => x.elements.label_use); return f ? Object.fromEntries([...new FormData(f)].filter(([, v]) => typeof v === 'string')) : null; }); };
  try {
    const 전 = await 읽는다(); if (!전 || 전.idxno !== id || !전.title.includes(제목)) throw new Error('다른 배너다 ' + JSON.stringify(전 && 전.title));
    console.log('전 ' + 전.title + ' · 표시 ' + (전.label_use || '선택 없음') + ' · ' + 전.link_url_x);
    if (전.label_use === 값) { console.log('이미 같다'); return; }
    const r = await g.evaluate(async (v) => { const f = [...document.forms].find((x) => x.elements.label_use); const d = new FormData(f); d.set('label_use', v); const r = await fetch(f.action, { method: 'POST', body: d }); return r.status + ' ' + (await r.text()).replace(/\s+/g, ' ').slice(0, 250); }, 값);
    console.log('응답 ' + r); const 후 = await 읽는다();
    const 다름 = [...new Set([...Object.keys(전), ...Object.keys(후)])].filter((k) => 전[k] !== 후[k]); console.log('바뀐 항목 ' + 다름.map((k) => k + ': ' + 전[k] + ' → ' + 후[k]).join(' / '));
    if (다름.join() !== 'label_use' || 후.label_use !== 값) process.exitCode = 1;
  } finally { await g.close(); b.disconnect(); }
})().catch((e) => { console.log('멈춤 ' + e.message); process.exitCode = 1; });
