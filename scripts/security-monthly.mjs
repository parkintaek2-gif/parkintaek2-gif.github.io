/* 매월 1일 외부 패키지 취약점을 점검하고 결과를 메일로 보낸다. docs/sales/information-security-policy.md 7항과 짝이다.
   쓰는 법: node --env-file=.env scripts/security-monthly.mjs [--보낸다] */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
/* 서울마켓츠·백년지도의 운영 서버는 외부 패키지를 부르지 않는다(2026-12-29 확인). 빌드할 때만 쓴다.
   astro 7.5.4의 새 컴파일러는 한글 변수명 뒤의 나눗셈을 잘못 해석해 4개 파일에서 빌드가 멈춘다. 올리기 전에 빌드부터 시험한다. */
const 저장소 = [['서울마켓츠·백년지도(빌드 도구)', '.'], ['케이라이프맵(운영 서버)', '../klifemap']];
const 줄 = []; let 급함 = 0; let 실패 = 0;
for (const [이름, 폴더] of 저장소) {
  const r = spawnSync('npm audit --omit=dev --json', { cwd: 폴더, shell: true, encoding: 'utf8', maxBuffer: 5e7 });
  let v; try { v = JSON.parse(r.stdout).metadata.vulnerabilities; } catch { v = null; }
  if (!v) { 실패++; 줄.push(`${이름}: 점검하지 못했습니다.`); continue; }
  급함 += v.critical + v.high;
  줄.push(`${이름}: 심각 ${v.critical}건, 높음 ${v.high}건, 보통 ${v.moderate}건, 낮음 ${v.low}건`);
}
const 월 = new Date().getMonth() + 1;
if ([1, 4, 7, 10].includes(월)) 줄.push('이번 달은 접근 권한 관리표를 점검하는 달입니다. (docs/보안/접근권한-관리표.md)');
const 결과 = 실패 ? '일부 점검 실패' : 급함 ? `조치 대상 ${급함}건` : '이상 없음';
const 때 = new Date().toLocaleString('sv-SE');
fs.mkdirSync('docs/보안', { recursive: true });
fs.appendFileSync('docs/보안/월간-점검.log', `${때}\t${결과}\t${줄.join(' / ')}\n`);
console.log(결과 + '\n' + 줄.join('\n'));
if (process.argv.includes('--보낸다')) {
  const f = 'docs/보안/월간-점검-메일.txt';
  fs.writeFileSync(f, ['사장님, 이번 달 외부 패키지 취약점 점검 결과입니다.', '', ...줄, '', 급함 ? '조치는 5번이 진행하고 결과를 따로 보고드리겠습니다.' : '', '5번 올림', ''].join('\n'));
  execFileSync(process.execPath, ['--env-file=.env', 'scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', `--제목=[5번] 월간 보안 점검: ${결과}`, '--글=' + f, '--흐르게', '--봤다', '--보낸다'], { env: { ...process.env, CLAUDE_SEAT: '5' }, stdio: 'inherit' });
}
