@echo off
setlocal EnableExtensions
title OAKsphere Demo - public link via Cloudflare
cd /d "%~dp0"

echo.
echo   OAKsphere live demo via Cloudflare Tunnel (single tunnel, no warning page)
echo   ==================================================
echo.

set "CF=%~dp0bin\cloudflared.exe"
set "CFLOG=%~dp0.freebuff\cloudflared.log"

rem --- 1. tunnel binary present? -------------------------------------------
if not exist "%CF%" (
  echo   [x] bin\cloudflared.exe is missing.
  echo       Download cloudflared-windows-amd64.exe from
  echo       https://github.com/cloudflare/cloudflared/releases/latest
  echo       and save it as bin\cloudflared.exe, then run goonline.bat again.
  goto :halt
)

rem --- 2. both servers up? --------------------------------------------------
call :islistening 4000
if errorlevel 1 (
  echo   [x] API is not answering on port 4000 - run start.bat first.
  goto :halt
)
call :islistening 3000
if errorlevel 1 (
  echo   [x] Web is not answering on port 3000 - run start.bat first.
  goto :halt
)
echo   [ok] API :4000 and Web :3000 are both up.
echo.

rem --- 3. exactly one tunnel ------------------------------------------------
echo   Clearing any stale tunnels...
taskkill /F /IM cloudflared.exe >nul 2>nul
if not exist "%~dp0.freebuff" mkdir "%~dp0.freebuff" >nul 2>nul
del /q "%CFLOG%" >nul 2>nul
timeout /t 2 /nobreak >nul
echo   Opening the tunnel on the site :3000 ...
start "OAKsphere Cloudflare tunnel :3000" "%CF%" tunnel --url http://localhost:3000 --logfile "%CFLOG%"

rem --- 4. read the public URL back from the tunnel log ----------------------
echo   Waiting for the public URL ^(up to 60s^)...
set "WEB_PUBLIC="
for /l %%i in (1,1,30) do (
  if not defined WEB_PUBLIC (
    for /f "delims=" %%u in ('powershell -NoProfile -ExecutionPolicy Bypass -Command "Select-String -Path '%CFLOG%' -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -AllMatches -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Matches | Select-Object -ExpandProperty Value | Select-Object -Last 1"') do set "WEB_PUBLIC=%%u"
    if not defined WEB_PUBLIC timeout /t 2 /nobreak >nul
  )
)
if not defined WEB_PUBLIC (
  echo   [x] No public URL appeared - read the Cloudflare tunnel window for the error.
  goto :halt
)
echo   WEB_PUBLIC=%WEB_PUBLIC%
echo.

rem --- 5. restart ONLY the web server pointed at itself ---------------------
echo   Restarting the site so its API calls use the public URL...
echo   The browser calls %WEB_PUBLIC%/api/v1/* and Next.js forwards
echo   each call to localhost:4000 - one tunnel serves everything.
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /c:":3000 " ^| findstr /c:"LISTENING"') do taskkill /PID %%a /T /F >nul 2>nul
timeout /t 2 /nobreak >nul
start "OAKsphere Web :3000 (public API)" cmd /k "set NEXT_PUBLIC_API_URL=%WEB_PUBLIC%/api/v1 && npm run dev:web"

rem --- 6. verify the public site and the proxied API ------------------------
echo   Waiting for the restarted site to compile ^(up to 90s^)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$deadline = (Get-Date).AddSeconds(90); " ^
  "while ((Get-Date) -lt $deadline) { " ^
  "  try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 6 -Uri http://localhost:3000/candidates; " ^
  "    if ($r.StatusCode -eq 200) { Write-Host '   [ok] site compiled locally'; break } } " ^
  "  catch { Start-Sleep -Seconds 3 } " ^
  "} "
echo   Checking the public URL end to end...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$done = $false; " ^
  "for ($i = 1; $i -le 4 -and -not $done; $i++) { " ^
  "  try { $j = Invoke-WebRequest -UseBasicParsing -TimeoutSec 15 -Uri ($env:WEB_PUBLIC + '/api/v1/jobs?limit=1'); " ^
  "    $o = $j.Content | ConvertFrom-Json; Write-Host ('   [ok] public API via proxy, jobs total: ' + $o.total); $done = $true } " ^
  "  catch { if ($i -eq 4) { Write-Host '   [x] public API check failed - give the Web window 30s more, then reload.' } else { Start-Sleep -Seconds 10 } } }"
set "WEB_PUBLIC="
echo.
echo   Share the WEB_PUBLIC link from step 4. No warning page for viewers.
echo   Laptop stays awake and plugged in; closing a window ends the demo.
echo.
pause
exit /b 0

:halt
echo.
pause
exit /b 1

:islistening
netstat -ano | findstr /c:":%1 " | findstr /c:"LISTENING" >nul 2>nul
exit /b %errorlevel%
