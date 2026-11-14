@echo off
setlocal DisableDelayedExpansion
"%SystemRoot%\System32\where.exe" node.exe >nul 2>nul
if errorlevel 1 goto missing_node
set "SYNATRA_CLI_LAUNCHER=%~f0"
node.exe "%~dp0synatra-cli.cjs" %*
exit /b %errorlevel%

:missing_node
echo Synatra requires Node ^>=22. node.exe is not visible to this process. 1>&2
if exist "%ProgramFiles%\nodejs\node.exe" echo Found "%ProgramFiles%\nodejs\node.exe", but it is not on this process PATH. 1>&2
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" echo Found "%LOCALAPPDATA%\Programs\nodejs\node.exe", but it is not on this process PATH. 1>&2
echo Check where.exe node.exe in a fresh terminal. If that works, restart the invoking application to refresh its inherited PATH. Git, Bun and WSL are not required. 1>&2
exit /b 127
