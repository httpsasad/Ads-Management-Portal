@echo off
title Ads Management Portal Runner
echo =========================================
echo    Starting Ads Management Portal
echo =========================================
echo.
echo Launching Backend server...
start "Ads Portal Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo Launching Frontend server...
start "Ads Portal Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo Launching Persistent Public Client Tunnel...
start "Public Link Tunnel" cmd /k "powershell -Command "while ($true) { Write-Host 'Connecting tunnel...'; ssh -o ServerAliveInterval=15 -o StrictHostKeyChecking=no -R 80:localhost:3000 serveo.net; Start-Sleep -Seconds 3 }""

echo.
echo =========================================
echo Services & Persistent Public Link launched!
echo Local App:    http://localhost:3000
echo Public Link:  Check the "Public Link Tunnel" window
echo =========================================
echo.
