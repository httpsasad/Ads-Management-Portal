Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "   Starting Ads Management Portal" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Launching Backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\backend'; npm run dev"

Write-Host "Launching Frontend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\frontend'; npm run dev"

Write-Host "Launching Persistent Public Client Tunnel..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "while (`$true) { Write-Host 'Connecting tunnel...'; ssh -o ServerAliveInterval=15 -o StrictHostKeyChecking=no -R 80:localhost:3000 serveo.net; Start-Sleep -Seconds 3 }"

Write-Host ""
Write-Host "All Services & Persistent Public Link launched!" -ForegroundColor Green
Write-Host "Local App:   http://localhost:3000" -ForegroundColor Green
Write-Host "Public Link: Check the 'Public Link Tunnel' window" -ForegroundColor Green
