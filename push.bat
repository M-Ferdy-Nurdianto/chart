@echo off
cd /d "%~dp0"
echo === Git Status ===
git status -s
echo.

set /p MSG="Pesan commit (kosongkan untuk 'Update charts'): "
if "%MSG%"=="" set MSG=Update charts

git add .
git commit -m "%MSG%"
git push origin main

echo.
echo Selesai. Tekan tombol apa saja untuk keluar...
pause >nul
