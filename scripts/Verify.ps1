$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repositoryRoot
try {
    dotnet restore backend/AiProductAgileManager.sln --locked-mode
    if ($LASTEXITCODE -ne 0) { throw 'Backend locked restore failed.' }
    dotnet build backend/AiProductAgileManager.sln --no-restore --configuration Release
    if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
    & (Join-Path $PSScriptRoot 'Test-Authentication.ps1') -Configuration Release -NoBuild
    npm.cmd --prefix frontend run test:e2e
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build or browser tests failed.' }
    npm.cmd --prefix frontend run lint
    if ($LASTEXITCODE -ne 0) { throw 'Frontend lint failed.' }
    npm.cmd --prefix frontend run typecheck
    if ($LASTEXITCODE -ne 0) { throw 'AI frontend type checks failed.' }
    npm.cmd --prefix frontend run format:check
    if ($LASTEXITCODE -ne 0) { throw 'Frontend formatting check failed.' }
    & (Join-Path $repositoryRoot 'ai-service/.venv/Scripts/python.exe') -m pytest ai-service/tests
    if ($LASTEXITCODE -ne 0) { throw 'AI service tests failed.' }
    & (Join-Path $repositoryRoot 'ai-service/.venv/Scripts/python.exe') -m pip check
    if ($LASTEXITCODE -ne 0) { throw 'AI service dependencies are inconsistent.' }
    & (Join-Path $PSScriptRoot 'tests/Import-Env.Tests.ps1')
    Write-Host 'Builds, lint, configuration checks, and tests passed.'
}
finally {
    Pop-Location
}
