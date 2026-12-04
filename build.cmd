@echo off
setlocal
pushd "%~dp0" || exit /b 1
where py >nul 2>&1
if errorlevel 1 (
    python -X utf8 -B build.py %*
) else (
    py -3 -X utf8 -B build.py %*
)
set "build_result=%errorlevel%"
popd
exit /b %build_result%
