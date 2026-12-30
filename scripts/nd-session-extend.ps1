# ND소프트 고객센터 로그인 시간 연장 (사장님 지시 2026-12-28 「엔디 고객센터 자동로그아웃 안되게 해」)
# 열려 있는 고객센터 탭의 「연장하기」 버튼만 누른다. 로그인·비밀번호·다른 탭의 내용은 다루지 않는다.
# 다른 탭을 보고 계시면 키보드·마우스 입력이 15초 멈춘 때에 잠시 전환했다가 원래 탭으로 되돌린다.
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class KldIdle { [StructLayout(LayoutKind.Sequential)] struct L { public uint cb; public uint t; } [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref L l);
 public static double Sec(){ var l=new L(); l.cb=(uint)Marshal.SizeOf(l); GetLastInputInfo(ref l); return unchecked((uint)Environment.TickCount-l.t)/1000.0; } }
"@
$log = Join-Path (Split-Path $PSScriptRoot -Parent) 'docs\nd-session-extend.log'
function Write-Line($m){ $s=(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')+' '+$m; Add-Content -Path $log -Value $s -Encoding UTF8; Write-Output $s }
$AE=[System.Windows.Automation.AutomationElement]; $SC=[System.Windows.Automation.TreeScope]; $CT=[System.Windows.Automation.ControlType]
$SI=[System.Windows.Automation.SelectionItemPattern]::Pattern; $IV=[System.Windows.Automation.InvokePattern]::Pattern; $VP=[System.Windows.Automation.ValuePattern]::Pattern
function New-Cond($p,$v){ New-Object System.Windows.Automation.PropertyCondition($p,$v) }
function Read-Left($doc){ foreach($x in $doc.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Text))){ try{ if($x.Current.Name -match '^\d+분 \d+초$'){ return $x.Current.Name } }catch{} }; return '' }
# 2026-12-29: 창이 다른 창에 완전히 가려지면 크롬이 화면 갱신을 멈춰 버튼이 눌리지 않았다(07:57~09:17 은 성공으로 잘못 기록됨). 입력이 멈춘 때에 창을 앞으로 가져온다.
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class KldFront { [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h); [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f);
 public static void Up(IntPtr h){ SetWindowPos(h,new IntPtr(-1),0,0,0,0,3); SetWindowPos(h,new IntPtr(-2),0,0,0,0,3); BringWindowToTop(h); SetForegroundWindow(h); } }
"@
function Wait-Idle($max){ $n=0; while([KldIdle]::Sec() -lt 15 -and $n -lt $max){ Start-Sleep 5; $n++ } }
$found=$false
foreach($w in $AE::RootElement.FindAll($SC::Children,(New-Cond $AE::ClassNameProperty 'Chrome_WidgetWin_1'))){
  $tabs=@($w.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::TabItem)))
  $t=$tabs | Where-Object { $_.Current.Name -match '^고객센터' } | Select-Object -First 1
  if(!$t){ continue }
  $found=$true; $old=$tabs | Where-Object { $_.GetCurrentPattern($SI).Current.IsSelected } | Select-Object -First 1
  $switch=!$t.GetCurrentPattern($SI).Current.IsSelected
  try {
    Wait-Idle 120; $prev=[KldFront]::GetForegroundWindow(); [KldFront]::Up([IntPtr]$w.Current.NativeWindowHandle); if($switch){ $t.GetCurrentPattern($SI).Select() }; Start-Sleep 4
    $doc=$w.FindFirst($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Document))
    if(!$doc){
      # 2026-12-29: 「로그인 후 이용 가능합니다」 알림이 떠 있거나 디스크가 가득 차 화면이 비면 문서가 없다. 알림을 닫고 고객센터 첫 화면을 새 탭으로 연다(로그인 정보는 입력하지 않는다).
      $ok=$w.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Button)) | Where-Object { $_.Current.Name -eq '확인' } | Select-Object -First 1; if($ok){ $ok.GetCurrentPattern($IV).Invoke(); Start-Sleep 2 }
      $x=$t.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Button)) | Select-Object -First 1; if($x){ $x.GetCurrentPattern($IV).Invoke(); Start-Sleep 1 }
      & (Get-Process -Id $w.Current.ProcessId).Path --profile-directory="Default" 'https://member.ndsoft.co.kr/'; Start-Sleep 10
      $doc=$w.FindFirst($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Document)); Write-Line ('화면이 비어 고객센터를 다시 열었다 · 디스크 여유 {0:N1}GB' -f ((Get-PSDrive C).Free/1GB)); if(!$doc){ continue }
    }
    $url=$doc.GetCurrentPattern($VP).Current.Value
    if($url -notmatch '^https://member\.ndsoft\.co\.kr/'){ Write-Line "건너뜀: 고객센터 화면이 아님"; continue }
    $b=$doc.FindFirst($SC::Descendants,(New-Cond $AE::AutomationIdProperty 'extend-btn'))
    if(!$b){ Write-Line '실패: 연장하기 버튼 없음(로그아웃 상태일 수 있음)'; continue }
    $a=Read-Left $doc; $b.GetCurrentPattern($IV).Invoke(); Start-Sleep 3; $z=Read-Left $doc
    # 2026-12-30: 연장 뒤 화면이 새로 열려 이전 문서에서 시간을 읽지 못했다. 문서를 다시 찾아 읽는다.
    for($i=0; !$z -and $i -lt 6; $i++){ Start-Sleep 2; $d2=$w.FindFirst($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Document)); if($d2){ $doc=$d2; $z=Read-Left $doc } }
    Start-Sleep 3; $y=Read-Left $doc
    if($z -match '^(59|60)분' -and $y -eq $z){ Write-Line "실패: 남은 시간이 움직이지 않음 $z (화면이 멈춘 상태)" } elseif($z -match '^(59|60)분'){ Write-Line "연장 완료: $a -> $z" } else { Write-Line "실패: 연장 뒤 남은 시간 $z (전 $a)" }
  } catch { Write-Line ('실패: '+$_.Exception.Message) }
  finally { if($switch -and $old){ try{ $old.GetCurrentPattern($SI).Select() }catch{} }; if($prev -and $prev -ne [IntPtr]$w.Current.NativeWindowHandle){ [KldFront]::Up($prev) } }
}
if(!$found){ Write-Line '고객센터 탭이 열려 있지 않음' }
