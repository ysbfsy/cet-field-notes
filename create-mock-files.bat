@echo off
setlocal
cd /d "%~dp0"

echo Project: %CD%
echo Creating mock JSON files...

if not exist "public\mock" mkdir "public\mock"

if not exist "public\mock\dashboard.json" (
  >"public\mock\dashboard.json" echo {"updatedAt":"","weekly":[],"moduleMeta":{},"reviewWords":[],"quote":{"text":"","cn":""}}
  echo [created] public\mock\dashboard.json
) else (
  echo [skip]    public\mock\dashboard.json already exists
)

if not exist "public\mock\vocabulary.json" (
  >"public\mock\vocabulary.json" echo []
  echo [created] public\mock\vocabulary.json
) else (
  echo [skip]    public\mock\vocabulary.json already exists
)

if not exist "public\mock\listening.json" (
  >"public\mock\listening.json" echo {"questions":[]}
  echo [created] public\mock\listening.json
) else (
  echo [skip]    public\mock\listening.json already exists
)

if not exist "public\mock\reading.json" (
  >"public\mock\reading.json" echo {"questions":[]}
  echo [created] public\mock\reading.json
) else (
  echo [skip]    public\mock\reading.json already exists
)

if not exist "public\mock\writing.json" (
  >"public\mock\writing.json" echo {}
  echo [created] public\mock\writing.json
) else (
  echo [skip]    public\mock\writing.json already exists
)

echo.
echo Done.
if /i not "%~1"=="/nopause" pause
endlocal
