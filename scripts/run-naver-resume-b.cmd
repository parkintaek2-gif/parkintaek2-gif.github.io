@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
set CP30_SET=extra54
set CP30_ONLY=sbsbiz,tvchosun,tf,ddaily,ohmynews,pressian,joseilbo,mediatoday,sidae,koreajoongangdaily,kormedi,healthchosun,sisain,weeklychosun,weeklydonga,shindonga
node scripts\naver-cp30-run.mjs 202609 6 >> logs\naver-resume-09b.log 2>&1
