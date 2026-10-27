# Build SAFE-ISB Windows installer (run on Windows x64)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "==> Python deps + PyInstaller backend"
if (-not (Test-Path .\.venv\Scripts\python.exe)) {
  python -m venv .venv
}
& .\.venv\Scripts\python.exe -m pip install -q -r backend\requirements.txt pyinstaller
Push-Location backend
& ..\.venv\Scripts\pyinstaller.exe --noconfirm --clean --distpath dist --workpath build_py safe_isb_backend.spec
Pop-Location

Write-Host "==> npm install (root + renderer)"
if (-not (Test-Path .\node_modules)) { npm install }
if (-not (Test-Path .\renderer\node_modules)) { npm install --prefix renderer }

Write-Host "==> Build renderer + electron"
npm run build

Write-Host "==> electron-builder NSIS"
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
npx electron-builder --win nsis

Write-Host "Done. See release\SAFE-ISB-Setup-*.exe"
