@echo off
rem Daily 08:10: official records of yesterday into the 08:30 sports round. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set N=0
:again
set /a N+=1
"C:\Program Files\nodejs\node.exe" scripts\jb-records-to-prompt.mjs >> docs\jb-records-to-prompt.log 2>&1
if errorlevel 1 if %N% LSS 3 goto again
exit /b 0
