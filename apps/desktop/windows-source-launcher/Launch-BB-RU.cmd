@echo off
setlocal
set "BB_RU_HOME=%~dp0"
set "BB_RU_ROOT=%BB_RU_HOME%bb-0.52.1"
set "BB_RU_NODE=%BB_RU_HOME%node22\bin\node.exe"
if not exist "%BB_RU_ROOT%\apps\desktop\dist\main.js" goto missing
if not exist "%BB_RU_ROOT%\packages\bb-app\dist\bb.js" goto missing
if not exist "%BB_RU_NODE%" goto missing
for /f "delims==" %%V in ('set BB_ 2^>nul') do (
  if /i not "%%V"=="BB_RU_HOME" if /i not "%%V"=="BB_RU_ROOT" if /i not "%%V"=="BB_RU_NODE" set "%%V="
)
if /i "%~1"=="test" goto test
set "BB_DESKTOP_USER_DATA_DIR=%BB_RU_HOME%profile\desktop"
if exist "%BB_RU_HOME%instance-root.txt" set /p BB_DEV_INSTANCE_ROOT=<"%BB_RU_HOME%instance-root.txt"
goto launch

:test
set "BB_DESKTOP_USER_DATA_DIR=%BB_RU_HOME%test-profile\desktop"
set "BB_DEV_INSTANCE_ROOT=%BB_RU_HOME%test-copy"

:launch
if /i not "%~1"=="test" set "BB_DESKTOP_LOCAL_RUSSIAN=1"
set "BB_DEFAULT_LANGUAGE=ru"
set "BB_SKIP_ONBOARDING=1"
set "BB_TELEMETRY=false"
set "NODE_ENV=development"
cd /d "%BB_RU_ROOT%\apps\desktop" || goto missing
"%BB_RU_NODE%" --conditions=source --import tsx scripts/run-electron-dev.mjs
exit /b %ERRORLEVEL%

:missing
echo The bb RU build or its Node runtime could not be found in "%BB_RU_HOME%".
if /i not "%~1"=="test" pause
exit /b 1
