param([string]$Filter = '', [switch]$NoBuild, [ValidateSet('Debug','Release')][string]$Configuration = 'Debug')
$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'Import-Env.ps1') -Path (Join-Path $repositoryRoot 'backend/.env')
$databaseTunnel = & (Join-Path $PSScriptRoot 'Start-DatabaseTunnel.ps1')
Push-Location $repositoryRoot
try {
    $testArguments = @()
    if ($NoBuild) { $testArguments += '--no-build' }
    if ($Filter) { $testArguments += @('--filter', $Filter) }
    $testArguments += @('--configuration', $Configuration)
    $testArguments += @('--logger', 'console;verbosity=normal')
    dotnet test backend/AiProductAgileManager.sln --no-restore @testArguments
    if ($LASTEXITCODE -ne 0) { throw 'Authentication integration tests failed.' }
}
finally { Pop-Location; if ($databaseTunnel) { Stop-Process -Id $databaseTunnel.Id -ErrorAction SilentlyContinue } }
