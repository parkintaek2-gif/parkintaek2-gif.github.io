# 알림-PQC-남은작업.ps1 — 사장님 2026-12-09 「중부매일 건 끝나고 pqc 전환은 12월말이나 1월초에 하자. 작업해야한다는 알림을 pc에 만들어놔」
# PC 예약 작업 SeoulMarkets-PQC-남은작업-알림-1228 · -0104 가 부른다. 화면에 알림 창을 띄우고, 세션 간 메모에도 한 줄 남긴다.
$글 = @"
PQC(양자내성 암호) 전환 — 남은 작업을 할 때입니다.
(사장님 2026-12-07 지시, 12-09 「12월말이나 1월초에 하자」)

끝난 것 (2026-12-09)
 - 서울마켓츠·백년지도·케이라이프맵: Cloudflare 경유, 양자내성 접속(X25519MLKEM768) 확인
   (케이라이프맵은 사장님 「바로 적용해도 별 위험이 없으면 바로 해」로 23:48 에 켰다)
 - 결제·로그인 점검 정상(check-세징검다리, check-klifemap-login, check-결제-둘다)

남은 것 — 케이라이프맵(klifemap.ai) DNSSEC 하나
 1. 지금은 DNSSEC 없이 돈다(등록소 DS 없음). 다시 켤지 판단한다
 2. 켠다면: Cloudflare DS(키 2371, 알고리즘 13, 다이제스트 유형 2)를 Spaceship DNSSEC 에 등록
    (2026-12-09 에 서명이 어긋나 23:28~23:37 접속 장애가 났다 — 메모리
     「클라우드플레어로-옮길때는-인증서부터-확인한다」를 먼저 읽는다)
 3. node scripts/잰다-PQC-전환.mjs  → 세 사이트 모두 양자내성·화면 200 확인
 4. node scripts/check-세징검다리.mjs → 결제 세 단계 확인
 5. 사장님께 결과 보고(측정한 숫자로)
"@
try {
  $메모 = 'C:\Users\User\Documents\GitHub\dataeconomics\docs\세션간-메모.md'
  $줄 = "`n## [알림→5번] " + (Get-Date -Format 'yyyy-MM-dd HH:mm') + " · PQC 전환 남은 작업(케이라이프맵) 할 때입니다 — scripts/알림-PQC-남은작업.ps1`n"
  [System.IO.File]::AppendAllText($메모, $줄, (New-Object System.Text.UTF8Encoding($false)))
} catch {}
$셸 = New-Object -ComObject WScript.Shell
$셸.Popup($글, 0, 'PQC 전환 — 남은 작업 알림', 64) | Out-Null
