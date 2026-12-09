// 잰다-PQC-전환.mjs — 네임서버를 Cloudflare 로 바꾼 뒤 «손님이 받는 그대로» 잰다.
// ① 상위 등록소(.com/.ai)가 내주는 네임서버 ② 공용 DNS(구글·클라우드플레어)가 내주는 주소 ③ 양자내성 키 교환(X25519MLKEM768) 접속
// ④ 주요 화면이 200 으로 열리나(403·5xx·무한 이동이면 🔴). 사장님 2026-12-07 「우리 사이트들 PQC로 전환해」
//   node scripts/잰다-PQC-전환.mjs seoulmarkets.com [100yearmap.com klifemap.ai]
import { spawnSync } from 'node:child_process';
import dns from 'node:dns';

const 도메인들 = process.argv.slice(2).length ? process.argv.slice(2) : ['seoulmarkets.com', '100yearmap.com', 'klifemap.ai'];
const 화면 = { 'seoulmarkets.com': ['/', '/pricing', '/macro'], '100yearmap.com': ['/', '/age'], 'klifemap.ai': ['/', '/?lang=en'] };
const 묻는다 = async (서버, 이름, 종류) => { const r = new dns.promises.Resolver({ timeout: 4000, tries: 1 }); r.setServers([서버]); try { return 종류 === 'NS' ? await r.resolveNs(이름) : await r.resolve4(이름); } catch (e) { return [e.code]; } };
const 상위 = { com: '192.5.6.30', ai: '' };
/* ⚠ 이 PC 의 DNS 기억(옛 주소)을 쓰지 않는다 — 공용 DNS(8.8.8.8)가 주는 주소로 직접 붙는다(2026-12-09 거짓 🔴 를 겪고 고침) */
const 쥔다 = (host, 묶음, ip) => {
  try {
    const 인자 = ['s_client', '-connect', (ip || host) + ':443', '-servername', host, '-brief'];
    if (묶음) 인자.push('-groups', 묶음);
    /* -brief 결과는 stderr 로 나온다 — stdout 만 읽으면 성공도 🔴 로 센다(2026-12-09 거짓 🔴) */
    const r = spawnSync('openssl', 인자, { input: '', timeout: 15000, encoding: 'utf8' });
    return String(r.stdout || '') + String(r.stderr || '');
  } catch (e) { return String(e.message || ''); }
};
for (const d of 도메인들) {
  console.log('== ' + d);
  if (d.endsWith('.com')) {
    const r = new dns.promises.Resolver({ timeout: 4000, tries: 1 }); r.setServers([상위.com]);
    try { await r.resolveNs(d); } catch { /* 상위는 위임만 준다 — 아래 공용 DNS 로 본다 */ }
  }
  console.log('  NS  구글 ' + (await 묻는다('8.8.8.8', d, 'NS')).join(',') + ' · 클플 ' + (await 묻는다('1.1.1.1', d, 'NS')).join(','));
  console.log('  A   구글 ' + (await 묻는다('8.8.8.8', d, 'A')).join(',') + ' · 클플 ' + (await 묻는다('1.1.1.1', d, 'A')).join(','));
  const 주소 = (await 묻는다('8.8.8.8', d, 'A'))[0];
  const pq = 쥔다(d, 'X25519MLKEM768', /^\d/.test(주소) ? 주소 : null);
  const pq됨 = /Protocol version: TLSv1\.3/.test(pq) && !/alert|handshake failure|error/i.test(pq);
  const 그룹 = (pq.match(/Negotiated TLS1\.3 group: (\S+)/) || [])[1] || (pq됨 ? 'X25519MLKEM768' : '없음');
  console.log('  ' + (pq됨 ? '✅' : '🔴') + ' 양자내성 키 교환 ' + (pq됨 ? '받음 (' + 그룹 + ')' : '거절'));
  for (const 길 of 화면[d] || ['/']) {
    try {
      const r = await fetch('https://' + d + 길 + (길.includes('?') ? '&' : '?') + '_pqc=' + Date.now(), { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36' }, signal: AbortSignal.timeout(20000) });
      const 앞 = r.headers.get('server') || ''; const 뒤 = r.headers.get('location') || '';
      const 성 = r.status === 200 || (r.status >= 300 && r.status < 400 && 뒤 && !뒤.includes(길 === '/' ? 'https://' + d + '/' : 길));
      console.log('  ' + (성 ? '✅' : '🔴') + ' ' + 길 + ' ' + r.status + (뒤 ? ' → ' + 뒤.slice(0, 60) : '') + ' · 앞단 ' + 앞 + (r.headers.get('cf-ray') ? ' · cf-ray 있음' : ''));
    } catch (e) { console.log('  🔴 ' + 길 + ' ' + String(e.message).slice(0, 60)); }
  }
}
