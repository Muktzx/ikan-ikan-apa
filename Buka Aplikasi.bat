@echo off
title Cozy Virtual Aquarium - Server Lokal (Desktop & Mobile)
cd /d "%~dp0"
echo ============================================================
echo   Cozy Virtual Aquarium - Sungai Indonesia (PWA)
echo ============================================================
echo.
echo Membuka aplikasi di: http://localhost:8080
echo Untuk membuka di HP (mobile), pastikan HP & PC di WiFi sama,
echo lalu buka alamat IPv4 PC kamu diikuti :8080 di Chrome/Safari!
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  echo   HP URL : http:%%a:8080
)
echo.
echo Tekan Ctrl+C untuk menutup server saat selesai bermain.
echo ============================================================
start "" "http://localhost:8080"
python -m http.server 8080
pause
