$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'Import-Env.ps1') -Path (Join-Path $repositoryRoot 'backend/.env')
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:ASPNETCORE_URLS = 'http://localhost:5081'
$env:Auth__RateLimitPermit = '1000'
$env:Auth__EnableResetPreview = 'true'
$env:Workspaces__EnableInvitationPreview = 'true'
$env:Smtp__Host = ''
$env:Auth__FrontendUrl = 'http://localhost:4174'
$env:Cors__AllowedOrigins__0 = 'http://localhost:4174'
$databaseTunnel = & (Join-Path $PSScriptRoot 'Start-DatabaseTunnel.ps1')
Push-Location $repositoryRoot
try {
    dotnet run --project backend/src/Api --no-build --no-restore --no-launch-profile --configuration Release
    if ($LASTEXITCODE -ne 0) { throw 'E2E backend failed.' }
}
finally { Pop-Location; if ($databaseTunnel) { Stop-Process -Id $databaseTunnel.Id -ErrorAction SilentlyContinue } }
