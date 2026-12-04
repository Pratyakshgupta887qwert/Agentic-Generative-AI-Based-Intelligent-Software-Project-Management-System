param([switch]$NoBuild, [ValidateSet('Debug','Release')][string]$Configuration = 'Debug')
$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'Import-Env.ps1') -Path (Join-Path $repositoryRoot 'backend/.env')
$databaseTunnel = & (Join-Path $PSScriptRoot 'Start-DatabaseTunnel.ps1')
Push-Location $repositoryRoot
try {
    $runArguments = @('run', '--project', 'backend/src/Api/AiProductAgileManager.Api.csproj', '--no-restore', '--no-launch-profile', '--configuration', $Configuration)
    if ($NoBuild) { $runArguments += '--no-build' }
    dotnet @runArguments
    if ($LASTEXITCODE -ne 0) { throw 'Backend startup failed.' }
}
finally {
    Pop-Location
    if ($databaseTunnel) { Stop-Process -Id $databaseTunnel.Id -ErrorAction SilentlyContinue }
}
