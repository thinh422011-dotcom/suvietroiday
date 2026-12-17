@echo off
title Su Viet Roi Day — Phan 1 Art Preview
echo Dang mo Phong Duyet Art Hoan Hinh tai http://localhost:8780/ ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8780 -OpenBrowser
pause
