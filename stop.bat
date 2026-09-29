@echo off
setlocal EnableExtensions
title OAKsphere Portal - stop
cd /d "%~dp0"

echo.
echo   Stopping OAKsphere dev servers...
echo.

echo   - matching dev processes
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -and ($_.CommandLine -match 'dev:api|dev:web|nest start|next dev|next-server') }; if ($p) { $p | ForEach-Object { Write-Host ('     stopping ' + $_.Name + ' pid=' + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } } else { Write-Host '     none found' }"

for %%p in (3000 4000) do (
  for /f "tokens=5" %%a in ('netstat -ano ^| findstr /c:":%%p " ^| findstr /c:"LISTENING"') do (
    if not defined KILLED_%%a (
      set "KILLED_%%a=1"
      echo   - freeing port %%p ^(pid %%a^)
      taskkill /PID %%a /T /F >nul 2>nul
    )
  )
)

echo.
echo   Done. Ports 3000 and 4000 are free.
echo.
pause
