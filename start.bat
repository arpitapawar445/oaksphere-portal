@echo off
setlocal EnableExtensions
title OAKsphere Portal - launcher
cd /d "%~dp0"

set "API_PORT=4000"
set "WEB_PORT=3000"
set "API_HEALTH=http://localhost:%API_PORT%/healthz"
set "WEB_URL=http://localhost:%WEB_PORT%/"

echo.
echo   OAKsphere Portal
echo   ==================================================
echo.

rem ---------------------------------------------------------------- checks
where node >nul 2>nul
if errorlevel 1 (
  echo   [x] Node.js was not found on PATH.
  echo       Install Node 20 or newer from https://nodejs.org and try again.
  goto :halt
)
where npm >nul 2>nul
if errorlevel 1 (
  echo   [x] npm was not found on PATH. It ships with Node.js.
  goto :halt
)
where curl >nul 2>nul
if not errorlevel 1 set "HAVE_CURL=1"

rem ---------------------------------------------------------------- env file
if not exist ".env" (
  if exist ".env.example" (
    echo   [i] No .env found - copying .env.example to .env
    copy /y ".env.example" ".env" >nul
  ) else (
    echo   [x] Neither .env nor .env.example exists. Cannot start.
    goto :halt
  )
)

rem The API reads PORT from the environment *before* it reads .env, so set it
rem here explicitly: some terminals export PORT=0 and the API would then bind a
rem random port, leaving the site with no data.
set "PORT=%API_PORT%"
set "SEED_ON_BOOT=true"
set "NEXT_PUBLIC_API_URL=http://localhost:%API_PORT%/api/v1"

set "DB_NOTE=in-memory fallback - data resets when you stop"
findstr /b /c:"MONGODB_URI=mongodb" ".env" >nul 2>nul && set "DB_NOTE=MongoDB connection from .env"

rem ---------------------------------------------------------------- install
if exist "node_modules\.bin\nest.cmd" (
  echo   [1/3] Dependencies present.
) else (
  echo   [1/3] Installing dependencies ^(first run only, takes a few minutes^)...
  call npm install
  if errorlevel 1 goto :fail
)

if exist "packages\validators\dist\index.js" (
  echo   [2/3] Shared validators built.
) else (
  echo   [2/3] Building shared validators...
  call npm run build:validators
  if errorlevel 1 goto :fail
)

rem ---------------------------------------------------------------- ports
call :islistening %API_PORT%
if not errorlevel 1 (
  echo   [i] Port %API_PORT% is already in use - reusing it instead of starting a second API.
  set "API_RUNNING=1"
)
call :islistening %WEB_PORT%
if not errorlevel 1 (
  echo   [i] Port %WEB_PORT% is already in use - reusing it instead of starting a second site.
  set "WEB_RUNNING=1"
)

rem ---------------------------------------------------------------- launch
echo   [3/3] Starting the dev servers, each in its own window...
if not defined API_RUNNING start "OAKsphere API - port %API_PORT%" cmd /k npm run dev:api
if not defined WEB_RUNNING start "OAKsphere Web - port %WEB_PORT%" cmd /k npm run dev:web

echo.
echo   Database: %DB_NOTE%
echo.
echo   Waiting for the API ^(the very first boot downloads MongoDB - allow up to 60s^)...
call :waitready API "%API_HEALTH%" 90
echo   Waiting for the site...
call :waitready Site "%WEB_URL%" 120

echo.
echo   Site       %WEB_URL%
echo   Admin      %WEB_URL%admin
echo   API docs   http://localhost:%API_PORT%/api/docs
echo   Health     %API_HEALTH%
echo.
echo   The two server windows stay open with their logs. Close them both,
echo   or run stop.bat, to stop everything.
echo.

start "" "%WEB_URL%"
pause
exit /b 0

rem ---------------------------------------------------------------- routines
:fail
echo.
echo   [x] Setup failed - see the message above. Nothing was started.
pause
exit /b 1

:halt
echo.
pause
exit /b 1

:islistening
netstat -ano | findstr /c:":%1 " | findstr /c:"LISTENING" >nul 2>nul
exit /b %errorlevel%

:probe
if defined HAVE_CURL (
  curl -s -o NUL --max-time 2 "%~1" >nul 2>nul
) else (
  powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri '%~1' | Out-Null; exit 0 } catch { exit 1 }"
)
exit /b %errorlevel%

:waitready
setlocal
set "label=%~1"
set "url=%~2"
set /a remaining=%~3
:waitready_loop
call :probe "%url%"
if not errorlevel 1 (
  echo   [ok] %label% is answering at %url%
  endlocal
  exit /b 0
)
set /a remaining-=1
if %remaining% leq 0 (
  echo   [!] %label% did not answer at %url% within %~3s - read its window for the error.
  endlocal
  exit /b 1
)
ping -n 2 127.0.0.1 >nul
goto :waitready_loop
