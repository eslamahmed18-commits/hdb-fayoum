@echo off
chcp 65001 >nul
title HDB Fayoum — اعداد وتشغيل للموظفين
cd /d "%~dp0"

echo.
echo  ========================================================
echo    متابعة المستهدفات — فرع الفيوم
echo    اعداد مرة واحدة ثم ابعت اللينك للموظفين على واتساب
echo  ========================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [X] Node.js غير مثبت. حمّله من: https://nodejs.org
  pause
  exit /b 1
)

echo  [1] هنفتح Supabase — اعمل حساب مجاني و Project جديد
echo      ثم SQL Editor و الصق ملف: supabase\schema.sql
echo.
pause
start https://supabase.com/dashboard

echo.
echo  [2] من Supabase: Settings ^> API
echo      انسخ Project URL و anon public key
echo.
set /p SUPA_URL=Project URL: 
set /p SUPA_KEY=anon key: 

if "%SUPA_URL%"=="" goto empty
if "%SUPA_KEY%"=="" goto empty

(
echo VITE_SUPABASE_URL=%SUPA_URL%
echo VITE_SUPABASE_ANON_KEY=%SUPA_KEY%
) > .env.local

echo.
echo  [3] بناء التطبيق...
call npm install
call npm run build
if errorlevel 1 goto fail

echo.
echo  [4] رفع على الانترنت (Vercel — مجاني)
echo      هيفتح المتصفح — سجّل دخول GitHub أو Email
echo.
call npx vercel@latest deploy --prod --yes
if errorlevel 1 (
  echo.
  echo  لو فشل: نفّذ يدوياً: npx vercel login
  echo  ثم: npx vercel deploy --prod
  pause
  exit /b 1
)

echo.
echo  ========================================================
echo    تم! انسخ الرابط اللي فوق (https://....vercel.app)
echo    وابعته لكل موظف على واتساب
echo.
echo    الموظف: يفتح اللينك ^> يدوس تثبيت ^> يظهر في قائمة التطبيقات
echo  ========================================================
echo.
pause
exit /b 0

:empty
echo [X] لازم تدخل URL و Key
pause
exit /b 1

:fail
echo [X] فشل البناء
pause
exit /b 1
