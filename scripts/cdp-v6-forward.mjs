// [::1]:9222 로 오는 크롬 조종 연결을 127.0.0.1:9222(업무용 크롬)로 넘겨 준다.
// 2026-12-08: CMS 전용 크롬(klm-cms-chrome)이 닫혔다 뜨면서 CMS 로그인이 풀렸고, 그 크롬에는 저장된 계정이 없다.
// 업무용 크롬은 저장된 계정으로 CMS 자동 로그인이 된다. CMS 도구 25개가 [::1]:9222 를 보고 있어, 도구를 고치는 대신 연결을 넘긴다.
// PC 예약 작업 SeoulMarkets-cdp-v6-forward 가 5분마다 부른다. 이미 떠 있으면(주소가 쓰이고 있으면) 바로 끝난다.
import net from 'node:net';
const 서버 = net.createServer((들) => {
  const 나 = net.connect(9222, '127.0.0.1');
  들.pipe(나); 나.pipe(들);
  const 닫기 = () => { 들.destroy(); 나.destroy(); };
  들.on('error', 닫기); 나.on('error', 닫기); 들.on('close', 닫기); 나.on('close', 닫기);
});
서버.on('error', (e) => { if (e.code === 'EADDRINUSE') { console.log('[' + new Date().toLocaleString('sv-SE') + '] 이미 쓰이고 있다 — 끝낸다'); process.exit(0); } console.log('오류 ' + e.message); process.exit(1); });
서버.listen({ port: 9222, host: '::1', ipv6Only: true }, () => console.log('[' + new Date().toLocaleString('sv-SE') + '] [::1]:9222 → 127.0.0.1:9222 넘기기 시작'));
