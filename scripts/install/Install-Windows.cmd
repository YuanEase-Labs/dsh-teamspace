@echo off
setlocal DisableDelayedExpansion
set "YE_FILE=__TARBALL__"
set "YE_HASH=__SHA256__"
set "YE_SOURCE=%~dp0%YE_FILE%"
if not defined DSH_HOME set "DSH_HOME=%USERPROFILE%\.dsh"
if not defined DSH_DESKTOP_CLI set "DSH_DESKTOP_CLI=%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
if not exist "%DSH_DESKTOP_CLI%" set "DSH_DESKTOP_CLI=%ProgramFiles%\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
if not exist "%DSH_DESKTOP_CLI%" goto :missing
if not exist "%DSH_HOME%\profiles\desktop\package.json" goto :init
set "YE_TARGET=%DSH_HOME%\yuanease-teamspace\packages\%YE_HASH%-%YE_FILE%"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $sha=[Security.Cryptography.SHA256]::Create(); function CheckPackage($file) { $stream=[IO.File]::OpenRead($file); try { if ([BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','') -ne $env:YE_HASH) { throw 'Invalid package checksum' } } finally { $stream.Dispose() } }; try { CheckPackage $env:YE_SOURCE; [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($env:YE_TARGET)); [IO.File]::Copy($env:YE_SOURCE,$env:YE_TARGET,$true); CheckPackage $env:YE_TARGET } finally { $sha.Dispose() }"
if errorlevel 1 goto :invalid
echo Please fully quit DeepSeek Harness. Installing Teamspace via the Desktop CLI...
call "%DSH_DESKTOP_CLI%" plugin --profile desktop add --offline "%YE_TARGET%"
if errorlevel 1 goto :failed
echo Success. Open DeepSeek Harness and choose Teamspace in the sidebar.
if not defined CI pause
exit /b 0
:missing
echo DeepSeek Harness Desktop not found. Set DSH_DESKTOP_CLI to the installed dsh.cmd if needed.
goto :failed
:init
echo Open DeepSeek Harness Desktop once and fully quit it before installation.
goto :failed
:invalid
echo Could not verify the package. Please extract the complete official release ZIP and retry.
:failed
echo Installation could not finish. See START-HERE.txt.
if not defined CI pause
exit /b 1
