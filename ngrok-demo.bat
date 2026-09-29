@echo off
setlocal EnableExtensions
title OAKsphere Demo - public link via ngrok
cd /d "%~dp0"

echo.
echo   OAKsphere live demo via ngrok (single tunnel - free plan)
echo   ==================================================
echo.

rem --- 1. ngrok installed? ---------------------------------------------
where ngrok.exe >nul 2>nul
if errorlevel 1 (
  echo   [x] ngrok.exe was not found on PATH.
  echo       Install it from https://ngrok.com/download/windows ^(Microsoft Store Installer^),
  echo       then reopen this terminal and try again.
  goto :halt
)

rem --- 2. authtoken configured? ------------------------------------------
set "HAS_TOKEN="
if exist "%LOCALAPPDATA%\ngrok\ngrok.yml" set "HAS_TOKEN=1"
if exist "%USERPROFILE%\.config\ngrok\ngrok.yml" set "HAS_TOKEN=1"
if not defined HAS_TOKEN (
  echo   [x] ngrok authtoken is missing.
  echo       Run this once, with the token from https://dashboard.ngrok.com/get-started/your-authtoken :
  echo.
  echo         ngrok config add-authtoken YOUR_TOKEN_HERE
  echo.
  echo       Then run ngrok-demo.bat again.
  goto :halt
)

rem --- 3. both servers up? ------------------------------------------------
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

rem --- 4. exactly one tunnel (free plan allows one endpoint) ---------------
echo   Clearing any stale tunnels...
taskkill /F /IM ngrok.exe >nul 2>nul
echo   Waiting for old tunnels to fully close...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$deadline = (Get-Date).AddSeconds(25); " ^
  "while ((Get-Date) -lt $deadline) { " ^
  "  try { $t = Invoke-RestMethod -Uri http://127.0.0.1:4040/api/tunnels -TimeoutSec 2; " ^
  "    if (-not $t.tunnels -or $t.tunnels.Count -eq 0) { break } } " ^
  "  catch { break }; " ^
  "  Start-Sleep -Seconds 2 }"
echo   Opening the single tunnel on the site :3000 ...
start "OAKsphere ngrok WEB :3000" ngrok http 3000

rem --- 5. read the public URL back from ngrok's local API ------------------
echo   Waiting for the public URL ^(up to 40s^)...
set "WEB_PUBLIC="
for /l %%i in (1,1,20) do (
  if not defined WEB_PUBLIC (
    for /f "delims=" %%u in ('powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $t = Invoke-RestMethod -Uri http://127.0.0.1:4040/api/tunnels -TimeoutSec 3; foreach ($tun in $t.tunnels) { if ($tun.config.addr -like '*3000*') { $tun.public_url } } } catch { }"') do set "WEB_PUBLIC=%%u"
    if not defined WEB_PUBLIC timeout /t 2 /nobreak >nul
  )
)
if not defined WEB_PUBLIC (
  echo   [x] Tunnel never appeared - read the ngrok window for the error.
  goto :halt
)
echo   WEB_PUBLIC=%WEB_PUBLIC%
echo.

rem --- 6. restart ONLY the web server pointed at itself --------------------
echo   Restarting the site so its API calls use the public URL...
echo   The browser calls %WEB_PUBLIC%/api/v1/* and Next.js forwards
echo   each call to localhost:4000 - one tunnel serves everything.
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /c:":3000 " ^| findstr /c:"LISTENING"') do taskkill /PID %%a /T /F >nul 2>nul
timeout /t 2 /nobreak >nul
start "OAKsphere Web :3000 (public API)" cmd /k "set NEXT_PUBLIC_API_URL=%WEB_PUBLIC%/api/v1 && npm run dev:web"

rem --- 7. verify the public site and the proxied API ------------------------
echo   Waiting for the restarted site to compile ^(up to 90s^)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$deadline = (Get-Date).AddSeconds(90); " ^
  "while ((Get-Date) -lt $deadline) { " ^
  "  try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 6 -Uri http://localhost:3000/candidates; " ^
  "    if ($r.StatusCode -eq 200) { Write-Host '   [ok] site compiled locally'; break } } " ^
  "  catch { Start-Sleep -Seconds 3 } " ^
  "} "
echo   Checking the public URL end to end ^(skipping ngrok's visitor warning^)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$headers = @{'ngrok-skip-browser-warning' = 'true'}; " ^
  "$done = $false; " ^
  "for ($i = 1; $i -le 4 -and -not $done; $i++) { " ^
  "  try { $j = Invoke-WebRequest -UseBasicParsing -TimeoutSec 15 -Headers $headers -Uri ($env:WEB_PUBLIC + '/api/v1/jobs?limit=1'); " ^
  "    $o = $j.Content | ConvertFrom-Json; Write-Host ('   [ok] public API via proxy, jobs total: ' + $o.total); $done = $true } " ^
  "  catch { if ($i -eq 4) { Write-Host '   [x] public API check failed - give the Web window 30s more, then reload.' } else { Start-Sleep -Seconds 10 } } }"
set "WEB_PUBLIC="
echo.
echo   Share the WEB_PUBLIC link from step 5. Viewers click past the warning page.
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
