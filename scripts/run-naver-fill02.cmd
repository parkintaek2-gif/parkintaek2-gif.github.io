@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-fill-sports.mjs 202602 10 chosun,joongang,donga,hankookilbo,khan,hani,segye,kmib,mk,hankyung,sedaily,heraldbiz,asiae,mt,edaily,bizwatch,mbc,sbs,dgmbc,jmbc,cjb,jibs,ikbc,kado,kwnews,kyeonggi,kookje,daejonilbo,imaeil,busan > logs\naver-fill-02.log 2>&1
