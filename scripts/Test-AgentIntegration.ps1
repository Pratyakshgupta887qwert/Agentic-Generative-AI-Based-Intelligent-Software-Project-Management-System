$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'Import-Env.ps1') -Path (Join-Path $repositoryRoot 'backend/.env')
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$databaseTunnel = & (Join-Path $PSScriptRoot 'Start-DatabaseTunnel.ps1')
Push-Location $repositoryRoot
try {
    dotnet test artifacts/milestone-9/tests/AiProductAgileManager.Api.Tests.dll --filter 'FullyQualifiedName~AgentEndpointTests' --logger 'console;verbosity=normal'
    if ($LASTEXITCODE -ne 0) { throw 'Agent integration tests failed.' }
}
finally { Pop-Location; if ($databaseTunnel) { Stop-Process -Id $databaseTunnel.Id -ErrorAction SilentlyContinue } }
