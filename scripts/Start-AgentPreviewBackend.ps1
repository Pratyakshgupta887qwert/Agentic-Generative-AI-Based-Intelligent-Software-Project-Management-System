param([ValidateRange(1024,65535)][int]$Port = 5083, [ValidateSet('backend','backend-evidence')][string]$AssemblyDirectory = 'backend-evidence')
$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'Import-Env.ps1') -Path (Join-Path $repositoryRoot 'backend/.env')
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:ASPNETCORE_URLS = 'http://localhost:' + $Port
$env:AiService__BaseUrl = 'http://localhost:8001'
$env:Auth__FrontendUrl = 'http://localhost:5174'
$env:Cors__AllowedOrigins__0 = 'http://localhost:5174'
$env:Auth__RateLimitPermit = '1000'
$env:Ai__RateLimitPermit = '1000'
$env:Knowledge__EnableProcessing = 'false'
$databaseTunnel = & (Join-Path $PSScriptRoot 'Start-DatabaseTunnel.ps1')
Push-Location $repositoryRoot
try {
    $apiAssembly = Join-Path $repositoryRoot ('artifacts/milestone-9/' + $AssemblyDirectory + '/AiProductAgileManager.Api.dll')
    $apiContentRoot = Join-Path $repositoryRoot 'backend/src/Api'
    dotnet $apiAssembly --contentRoot $apiContentRoot
    if ($LASTEXITCODE -ne 0) { throw 'Agent preview backend failed.' }
}
finally { Pop-Location; if ($databaseTunnel) { Stop-Process -Id $databaseTunnel.Id -ErrorAction SilentlyContinue } }
