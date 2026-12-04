param([switch]$NoReload)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
$pythonExecutable = Join-Path $repositoryRoot 'ai-service/.venv/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $pythonExecutable)) { throw 'Run scripts/Setup.ps1 first.' }

Push-Location (Join-Path $repositoryRoot 'ai-service')
try {
    $settingsJson = & $pythonExecutable -c 'import json; from app.core.config import get_settings; settings = get_settings(); print(json.dumps(dict(host=settings.host, port=settings.port)))'
    if ($LASTEXITCODE -ne 0) { throw 'AI service configuration is invalid.' }
    $serviceConfiguration = $settingsJson | ConvertFrom-Json
    $uvicornArguments = @('-m', 'uvicorn', 'app.main:app', '--host', $serviceConfiguration.host, '--port', [string]$serviceConfiguration.port)
    if (-not $NoReload) { $uvicornArguments += '--reload' }
    & $pythonExecutable @uvicornArguments
    if ($LASTEXITCODE -ne 0) { throw 'AI service startup failed.' }
}
finally {
    Pop-Location
}
