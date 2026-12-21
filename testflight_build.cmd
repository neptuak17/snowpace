@echo off
rem Builds Snowpace for iPhone on EAS and sends it to TestFlight.
rem Run it from this folder with  .\testflight_build  in PowerShell, or double-click it.
rem It is a .cmd file rather than a PowerShell script because this PC's execution
rem policy blocks PowerShell scripts (eas.ps1 included); never change the policy.
rem See CLAUDE.md, "Building and releasing".

cd /d "%~dp0"

rem EAS builds this folder as it is, uncommitted changes included, so say so first.
git status --porcelain | findstr . >nul
if not errorlevel 1 (
  echo These changes are not committed, and the build would include them:
  git status --short
  choice /m "Build anyway"
  if errorlevel 2 exit /b 1
)

call eas build --platform ios --profile production --auto-submit
if errorlevel 1 (
  echo.
  echo The build or the upload to TestFlight failed: the reason is above.
  pause
  exit /b 1
)
