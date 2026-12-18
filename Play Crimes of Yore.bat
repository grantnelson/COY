@echo off
rem Crimes of Yore: opens the game in its own window with sound from the first frame.
rem A browser keeps a page silent until the first key or click unless it is started with the switch below,
rem so double-clicking index.html stays silent until you touch it; starting the game with this file does not.
rem It uses a browser profile of its own (in %LOCALAPPDATA%\CrimesOfYore) so the switch takes effect even if
rem your browser is already open. The Hall of Records made here is kept in that profile.
setlocal
set "URL=file:///%~dp0index.html"
set "URL=%URL:\=/%"
set "PROFILE=%LOCALAPPDATA%\CrimesOfYore\browser"
call :try "%ProgramFiles%\Google\Chrome\Application\chrome.exe" && goto :eof
call :try "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" && goto :eof
call :try "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" && goto :eof
call :try "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" && goto :eof
call :try "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" && goto :eof
rem No Chrome or Edge found: open it the ordinary way. It will be silent until the first key.
start "" "%~dp0index.html"
goto :eof

:try
if not exist "%~1" exit /b 1
start "" "%~1" --autoplay-policy=no-user-gesture-required --user-data-dir="%PROFILE%" --no-first-run --no-default-browser-check --start-maximized --app="%URL%"
exit /b 0
