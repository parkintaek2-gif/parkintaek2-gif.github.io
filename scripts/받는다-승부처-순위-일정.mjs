#!/usr/bin/env node
/**
 * 받는다-승부처-순위-일정.mjs — 전날 농구·여자배구 경기의 승부처, 순위, 맞대결 전적, 다음 경기를 연맹 공식 자료에서 받는다.
 * 2026-12-30: 중부계정이 「승부처 장면, 순위와 다음 경기, 일부 선수 득점을 확인할 자료가 없다」고 답했고,
 *   사장님이 결승 장면과 순위의 의미로 제목을 고쳐 내보내셨다. 전달하는 기록에 이 자료가 없던 것이 원인이다.
 * 사용  node scripts/받는다-승부처-순위-일정.mjs --날 YYYY-MM-DD
 * 검산이 맞지 않는 항목은 내보내지 않는다.
 */
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36' };
const K = { headers: { ...UA, accept: 'application/json', channel: 'WEB', teamcode: 'XX', lang: 'ko', referer: 'https://www.kbl.or.kr/', 'x-requested-with': 'XMLHttpRequest' } };
const 받는다 = async (u, o) => { for (let k = 0; k < 3; k += 1) { try { const r = await fetch(u, o); if (r.ok) return await r.json(); } catch { /* 다시 받는다 */ } await new Promise((x) => setTimeout(x, 2000)); } throw new Error('받지 못했다 ' + u); };
const 더한날 = (날, n) => { const d = new Date(날 + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
const 월일 = (s) => { const t = String(s).replace(/-/g, ''); return Number(t.slice(4, 6)) + '월 ' + Number(t.slice(6, 8)) + '일'; };
const 점수표 = { 201: 2, 203: 1, 205: 3, 207: 2 }, 이름표 = { 201: '2점슛', 203: '자유투', 205: '3점슛', 207: '덩크슛' };

/** 문자중계(한 쿼터)를 끝에서부터 되짚어 득점마다 그때의 점수를 붙인다. 쿼터 점수와 맞지 않으면 null */
export function 득점순서(중계, 홈코드, 홈끝, 원끝, 쿼터홈, 쿼터원) {
  const 득 = [...중계].sort((a, b) => a.n - b.n).filter((x) => 점수표[x.a]);
  const 합 = (홈) => 득.filter((x) => (x.t === 홈코드) === 홈).reduce((s, x) => s + 점수표[x.a], 0);
  if (합(true) !== 쿼터홈 || 합(false) !== 쿼터원) return null;
  let 홈 = 홈끝 - 쿼터홈, 원 = 원끝 - 쿼터원;
  return 득.map((x) => { if (x.t === 홈코드) 홈 += 점수표[x.a]; else 원 += 점수표[x.a]; return { 분: x.m, 초: x.s, 선수: x.p, 종류: 이름표[x.a], 홈팀인가: x.t === 홈코드, 홈, 원 }; });
}
/** 여자부 결과로 순위를 계산한다. 3-0·3-1 승리 승점 3, 3-2 승리 2, 2-3 패배 1 */
export function 배구순위(경기들) {
  const T = {}; const t = (n) => (T[n] ??= { 팀: n, 승: 0, 패: 0, 승점: 0, 세트승: 0, 세트패: 0, 흐름: [] });
  for (const g of 경기들) for (const [나, 내, 상] of [[g.hsname, g.hspoint, g.aspoint], [g.asname, g.aspoint, g.hspoint]]) {
    const x = t(나); x.세트승 += 내; x.세트패 += 상; if (내 > 상) { x.승 += 1; x.승점 += 상 === 2 ? 2 : 3; x.흐름.push('승'); } else { x.패 += 1; x.승점 += 내 === 2 ? 1 : 0; x.흐름.push('패'); }
  }
  return Object.values(T).sort((a, b) => b.승점 - a.승점 || b.승 - a.승 || b.세트승 / (b.세트패 || 1) - a.세트승 / (a.세트패 || 1)).map((x, i) => { let n = 0; const 끝 = x.흐름.at(-1); for (let k = x.흐름.length - 1; k >= 0 && x.흐름[k] === 끝; k -= 1) n += 1; return { ...x, 순위: i + 1, 연속: n + '연' + 끝 }; });
}

export async function 농구(날) {
  const d = 날.replace(/-/g, ''), 줄 = [];
  const 전체 = (await 받는다(`https://api.kbl.or.kr/match/list?fromDate=${d}&toDate=${더한날(날, 12).replace(/-/g, '')}&tcodeList=all`, K)).filter((x) => x.seasonGrade === 1);
  const 오늘 = 전체.filter((x) => x.gameDate === d && /G01N/.test(x.gmkey) && x.scoreH + x.scoreA > 0); if (!오늘.length) return 줄;
  줄.push('### KBL 승부처와 다음 경기 (KBL 공식 문자중계·일정)');
  for (const g of 오늘) {
    let m = {}; try { m = await 받는다('https://api.kbl.or.kr/match/' + g.gmkey, K); } catch { /* 이름만 짧게 쓴다 */ }
    const 홈 = m.game?.tnameH || g.tnameH, 원 = m.game?.tnameA || g.tnameA; 줄.push('', `[${홈} ${g.scoreH}-${g.scoreA} ${원}]`);
    try {
      const 중계 = await 받는다(`https://api.kbl.or.kr/match/${g.gmkey}/text-cast`, K);
      const q = 중계.at(-1)?.q || ''; const 쿼 = 쿼터점수(m, q); const 순 = 쿼 && 득점순서(중계, String(g.tcodeH), g.scoreH, g.scoreA, 쿼[0], 쿼[1]);
      if (순) { 줄.push(`마지막 ${/^Q/.test(q) ? '4쿼터' : '연장'} 종료 3분 전부터 득점 순서(괄호는 ${홈}-${원} 점수)`); for (const x of 순.filter((x) => x.분 * 60 + x.초 <= 180)) 줄.push(`- 종료 ${x.분 ? x.분 + '분 ' : ''}${x.초}초 전 ${x.홈팀인가 ? 홈 : 원} ${x.선수} ${x.종류} (${x.홈}-${x.원})`); 줄.push('(「0초 전」은 종료 직전이라는 뜻이다. 같은 초에 여러 득점이 있으면 위에서 아래 순서다)'); }
      else 줄.push('승부처: 문자중계 합계가 쿼터 점수와 맞지 않아 싣지 않는다. 확인되지 않은 장면은 쓰지 않는다.');
    } catch (e) { 줄.push('승부처: ' + e.message); }
    for (const [c, 이름] of [[g.tcodeH, 홈], [g.tcodeA, 원]]) { const n = 전체.filter((x) => x.gameDate > d && (x.tcodeH === c || x.tcodeA === c)).sort((a, b) => a.gameDate.localeCompare(b.gameDate))[0]; if (n) 줄.push(`${이름} 다음 경기: ${월일(n.gameDate)} ${String(n.gameStart).slice(0, 2)}:${String(n.gameStart).slice(2)} ${n.tcodeH === c ? n.tnameA + '전 홈' : n.tnameH + '전 원정'}`); }
  }
  const 순위 = await 받는다('https://api.kbl.or.kr/league/rank/team', K);
  const 다음날경기 = 전체.some((x) => x.gameDate > d && x.scoreH + x.scoreA > 0);
  if (!다음날경기) 줄.push('', 'KBL 팀 순위(이 경기 결과 포함)', ...순위.map((x) => `${x.rank}위 ${x.tname} ${x.win}승 ${x.loss}패 · 선두와 ${x.winDiff}경기 차 · ${x.contiWin ? x.contiWin + '연승' : x.contiLoss + '연패'}`));
  return 줄;
}
function 쿼터점수(m, q) {
  const h = m.teamrecords?.home, a = m.teamrecords?.away; if (!h || !a) return null;
  if (/^Q[1-4]$/.test(q)) { const k = 'scoreq' + q[1]; return [h[k], a[k]]; }
  const 연 = (x) => [].concat(x.scoreeq ?? []).at(-1); return Number.isFinite(연(h)) && Number.isFinite(연(a)) ? [연(h), 연(a)] : null;
}
export async function 배구(날) {
  const 줄 = [], 앞 = 'https://user-api.kovo.co.kr/stat/game-schedule', 꼬리 = 'gcode=001&seasonCode=023&leagueCode=201';
  const L = (await 받는다(`${앞}?${꼬리}&gender=2&page=0&size=300`, { headers: UA })).payload.content; const 끝난 = L.filter((g) => g.gdate <= 날 && g.hspoint + g.aspoint > 0).sort((a, b) => a.gdate.localeCompare(b.gdate));
  const 오늘 = 끝난.filter((g) => g.gdate === 날); if (!오늘.length) return 줄;
  줄.push('### V리그 여자부 선수 득점, 순위, 다음 경기 (한국배구연맹 공식 자료)');
  for (const g of 오늘) {
    줄.push('', `[${g.hsname} ${g.hspoint}-${g.aspoint} ${g.asname}] ${g.place}`);
    const P = (await 받는다(`${앞}/${g.gnum}?${꼬리}`, { headers: UA })).payload.player || [];
    for (const 팀 of [g.hsname, g.asname]) { const s = P.filter((x) => x.tsname === 팀 && x.point >= 8).sort((a, b) => b.point - a.point); 줄.push(`${팀} 득점: ` + s.map((x) => `${x.pname} ${x.point}점(공격 성공률 ${x.atsp}%, 블로킹 ${x.bs}, 서브 ${x.ss})`).join(' · ')); }
    const 맞 = 끝난.filter((x) => [x.hsname, x.asname].includes(g.hsname) && [x.hsname, x.asname].includes(g.asname)); 줄.push('올 시즌 맞대결: ' + 맞.map((x) => `${월일(x.gdate)} ${x.hspoint > x.aspoint ? x.hsname : x.asname} ${Math.max(x.hspoint, x.aspoint)}-${Math.min(x.hspoint, x.aspoint)} 승리`).join(' · '));
    for (const 팀 of [g.hsname, g.asname]) { const n = L.filter((x) => x.gdate > 날 && [x.hsname, x.asname].includes(팀)).sort((a, b) => a.gdate.localeCompare(b.gdate))[0]; if (n) 줄.push(`${팀} 다음 경기: ${월일(n.gdate)} ${n.gstime} ${n.place} ${n.hsname === 팀 ? n.asname : n.hsname}전`); }
  }
  줄.push('', '여자부 순위(이 경기 결과 포함, 공식 경기 결과로 집계)', ...배구순위(끝난).map((x) => `${x.순위}위 ${x.팀} ${x.승}승 ${x.패}패 승점 ${x.승점} · ${x.연속}`));
  return 줄;
}
export async function 모두(날) { const 답 = []; for (const [이름, f] of [['농구', 농구], ['배구', 배구]]) { try { const r = await f(날); if (r.length) 답.push(r.join('\n')); } catch (e) { 답.push(`(${이름} 추가 자료를 받지 못했다: ${e.message})`); } } return 답.join('\n\n'); }

if (process.argv[1]?.endsWith('받는다-승부처-순위-일정.mjs')) {
  if (process.argv.includes('--자가시험')) {
    const 중계 = [{ n: 1, m: 0, s: 29, a: '201', t: '70', p: '가' }, { n: 2, m: 0, s: 3, a: '203', t: '50', p: '나' }, { n: 3, m: 0, s: 1, a: '205', t: '70', p: '다' }];
    const r = 득점순서(중계, '70', 76, 74, 5, 1); const 순 = 배구순위([{ hsname: 'A', asname: 'B', hspoint: 3, aspoint: 2 }, { hsname: 'B', asname: 'A', hspoint: 3, aspoint: 0 }]);
    const ok = [r[0].홈 === 73 && r[0].원 === 73, r[2].홈 === 76 && r[2].원 === 74, 득점순서(중계, '70', 76, 74, 6, 1) === null, 순[0].팀 === 'B' && 순[0].승점 === 4 && 순[1].승점 === 2, 순[0].연속 === '1연승'];
    console.log(ok.every(Boolean) ? 'all passed' : 'FAILED ' + ok); process.exit(ok.every(Boolean) ? 0 : 1);
  }
  const i = process.argv.indexOf('--날'); console.log(await 모두(i > 0 ? process.argv[i + 1] : 더한날(new Date().toLocaleDateString('sv-SE'), -1)));
}
