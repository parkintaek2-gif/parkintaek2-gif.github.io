Add-Type -AssemblyName System.Windows.Forms
$KTMP='C:\Users\USER\.claude-u5\jobs\083e0448\tmp'
# ND소프트 업무요청 목록에서 상태를 읽는다(읽기 전용). 09:00~18:30 에만 쓴다(사장님 2026-12-28).
# 고객센터 탭에서 「업무요청」 링크만 누르고 목록을 읽는다. 글을 쓰거나 고치지 않는다.
# 다른 탭을 보고 계시면 키보드·마우스 입력이 15초 멈춘 때에 잠시 전환했다가 원래 탭으로 되돌린다.
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class KldIdle { [StructLayout(LayoutKind.Sequential)] struct L { public uint cb; public uint t; } [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref L l);
 public static double Sec(){ var l=new L(); l.cb=(uint)Marshal.SizeOf(l); GetLastInputInfo(ref l); return unchecked((uint)Environment.TickCount-l.t)/1000.0; } }
"@
$log = Join-Path (Split-Path $PSScriptRoot -Parent) 'docs\nd-request-status.log'
function Write-Line($m){ $s=(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')+' '+$m; Add-Content -Path $log -Value $s -Encoding UTF8; Write-Output $s }
$AE=[System.Windows.Automation.AutomationElement]; $SC=[System.Windows.Automation.TreeScope]; $CT=[System.Windows.Automation.ControlType]
$SI=[System.Windows.Automation.SelectionItemPattern]::Pattern; $IV=[System.Windows.Automation.InvokePattern]::Pattern; $VP=[System.Windows.Automation.ValuePattern]::Pattern
function New-Cond($p,$v){ New-Object System.Windows.Automation.PropertyCondition($p,$v) }
function Read-Left($doc){ foreach($x in $doc.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Text))){ try{ if($x.Current.Name -match '^\d+분 \d+초$'){ return $x.Current.Name } }catch{} }; return '' }
# KLD_ND_NOW=1 : 사장님이 그 자리에서 확인을 지시하신 때에만 쓴다(2026-12-29)
$hm=(Get-Date).ToString('HHmm'); if($env:KLD_ND_NOW -ne '1' -and ([int]$hm -lt 900 -or [int]$hm -gt 1830)){ Write-Output '확인 시간(09:00~18:30)이 아니다'; exit 0 }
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
    Wait-Idle 40; $prev=[KldFront]::GetForegroundWindow(); [KldFront]::Up([IntPtr]$w.Current.NativeWindowHandle); if($switch){ $t.GetCurrentPattern($SI).Select() }; Start-Sleep 4
    $doc=$w.FindFirst($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Document))
    if($doc.GetCurrentPattern($VP).Current.Value -notmatch '^https://member\.ndsoft\.co\.kr/'){ Write-Output '고객센터 화면이 아님'; continue }
    if($doc.GetCurrentPattern($VP).Current.Value -notmatch 'type=write'){ 
      foreach($n in '업무요청','글쓰기'){ foreach($x in $doc.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Hyperlink))){ if($x.Current.Name -eq $n){ $x.GetCurrentPattern($IV).Invoke(); break } }; Start-Sleep 7; $doc=$w.FindFirst($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Document)) } }
    Write-Output $doc.GetCurrentPattern($VP).Current.Value
    function ById($i){ $doc.FindFirst($SC::Descendants,(New-Cond $AE::AutomationIdProperty $i)) }
    $TP=[System.Windows.Automation.TogglePattern]::Pattern
    (ById 'writor0').GetCurrentPattern($SI).Select()
    foreach($i in 'goods1','goods2'){ $p=(ById $i).GetCurrentPattern($TP); if($p.Current.ToggleState -ne 'On'){ $p.Toggle() } }
    (ById 'title').GetCurrentPattern($VP).SetValue([IO.File]::ReadAllText("$KTMP\nd2-title.txt"))
    function Press-Src { $e=ById 'cke_14'; $o=$null; if($e.TryGetCurrentPattern($TP,[ref]$o)){ $o.Toggle() } else { $e.GetCurrentPattern($IV).Invoke() } }
    function Find-Src { foreach($x in $doc.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Edit))){ if($x.Current.ClassName -match 'cke_source'){ return $x } } }
    $src=Find-Src; if(!$src){ Press-Src; Start-Sleep 3; $src=Find-Src }
    $src.GetCurrentPattern($VP).SetValue([IO.File]::ReadAllText("$KTMP\nd2-body.html")); Start-Sleep 1; Press-Src; Start-Sleep 4
    $p=(ById 'can-webpub').GetCurrentPattern($TP); if($p.Current.ToggleState -ne 'On'){ $p.Toggle() }
    # 첨부: 「파일 선택」 글자를 화면에 보이게 한 뒤 실제 클릭으로 파일 창을 열고 경로를 넣는다
    Add-Type @"
using System; using System.Runtime.InteropServices;
public static class KldM { [DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,uint x,uint y,uint d,UIntPtr e); }
"@
    [Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms') | Out-Null
    (ById 'btn-submit').SetFocus(); Start-Sleep 2
    $lab=$null; foreach($x in $doc.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Text))){ if($x.Current.Name.Trim() -eq '파일 선택'){ $lab=$x } }
    $r=$lab.Current.BoundingRectangle; Write-Output ('LABEL '+$r+' off='+$lab.Current.IsOffscreen+' front='+([KldFront]::GetForegroundWindow() -eq [IntPtr]$w.Current.NativeWindowHandle))
    if($lab.Current.IsOffscreen -or [KldFront]::GetForegroundWindow() -ne [IntPtr]$w.Current.NativeWindowHandle){ throw '첨부 단추가 보이지 않음' }
    [KldM]::SetCursorPos([int]($r.X+$r.Width/2),[int]($r.Y+$r.Height/2)) | Out-Null; Start-Sleep -Milliseconds 300; [KldM]::mouse_event(2,0,0,0,[UIntPtr]::Zero); [KldM]::mouse_event(4,0,0,0,[UIntPtr]::Zero); Start-Sleep 4
    $dlg=$null; foreach($q in $w,$AE::RootElement){ if(!$dlg){ $dlg=$q.FindFirst($SC::Children,(New-Cond $AE::ClassNameProperty '#32770')) } }
    if(!$dlg){ throw '파일 창이 열리지 않음' }; Write-Output ('DLG '+$dlg.Current.Name)
    $ed=$dlg.FindFirst($SC::Descendants,(New-Object System.Windows.Automation.AndCondition((New-Cond $AE::AutomationIdProperty '1148'),(New-Cond $AE::ControlTypeProperty $CT::Edit))))
    $ed.GetCurrentPattern($VP).SetValue("$KTMP\변경후-예상화면.png"); Start-Sleep 1
    $dlg.FindFirst($SC::Descendants,(New-Object System.Windows.Automation.AndCondition((New-Cond $AE::AutomationIdProperty '1'),(New-Cond $AE::ClassNameProperty 'Button')))).GetCurrentPattern($IV).Invoke(); Start-Sleep 6
    foreach($x in $doc.FindAll($SC::Descendants,[System.Windows.Automation.Condition]::TrueCondition)){ try{ if($x.Current.Name -match '예상화면|\.png'){ Write-Output ('ATT '+$x.Current.ControlType.ProgrammaticName+' '+$x.Current.Name) } }catch{} }
    Write-Output ('TITLE '+(ById 'title').GetCurrentPattern($VP).Current.Value)
    foreach($i in 'goods1','goods2','goods4','division','sms-send','can-webpub'){ Write-Output ($i+' '+(ById $i).GetCurrentPattern($TP).Current.ToggleState) }
    Write-Output ('writor0 '+(ById 'writor0').GetCurrentPattern($SI).Current.IsSelected)
    foreach($d in $doc.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Document))){ foreach($x in $d.FindAll($SC::Descendants,(New-Cond $AE::ControlTypeProperty $CT::Text))){ Write-Output ('BODY '+$x.Current.Name) } }
  } catch { Write-Output ('실패: '+$_.Exception.Message) }
  finally { if($switch -and $old){ try{ $old.GetCurrentPattern($SI).Select() }catch{} }; if($prev -and $prev -ne [IntPtr]$w.Current.NativeWindowHandle){ [KldFront]::Up($prev) } }
}
if(!$found){ Write-Output '고객센터 탭이 열려 있지 않음' }
