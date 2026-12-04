param([switch]$NoBuild, [ValidateSet('Debug','Release')][string]$Configuration = 'Debug')
$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'Import-Env.ps1') -Path (Join-Path $repositoryRoot 'backend/.env')
$databaseTunnel = & (Join-Path $PSScriptRoot 'Start-DatabaseTunnel.ps1')
Push-Location $repositoryRoot
try {
    if (-not $NoBuild) {
        dotnet build backend/src/Api --no-restore --configuration $Configuration
        if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
    }
    dotnet ef database update --project backend/src/Infrastructure --startup-project backend/src/Api --no-build --configuration $Configuration
    if ($LASTEXITCODE -ne 0) { throw 'Database migration failed.' }
}
finally { Pop-Location; if ($databaseTunnel) { Stop-Process -Id $databaseTunnel.Id -ErrorAction SilentlyContinue } }
