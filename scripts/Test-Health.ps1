param(
    [string]$ApiUrl = 'http://localhost:5080',
    [string]$AiUrl = 'http://localhost:8000',
    [string]$FrontendUrl = 'http://localhost:5173'
)

$ErrorActionPreference = 'Stop'
foreach ($healthUrl in @("$ApiUrl/api/health", "$ApiUrl/api/health/ai-service", "$AiUrl/health")) {
    $health = Invoke-RestMethod -Uri $healthUrl -TimeoutSec 15
    if ($health.status -ne 'healthy') { throw "Unhealthy response from $healthUrl" }
    Write-Host "PASS $healthUrl"
}
foreach ($pageUrl in @($FrontendUrl, "$ApiUrl/swagger/index.html", "$ApiUrl/openapi/v1.json", "$AiUrl/docs")) {
    $page = Invoke-WebRequest -Uri $pageUrl -UseBasicParsing -TimeoutSec 15
    if ($page.StatusCode -ne 200) { throw "Unable to open $pageUrl" }
    Write-Host "PASS $pageUrl"
}
$swaggerInitializer = Invoke-WebRequest -Uri "$ApiUrl/swagger/index.js" -UseBasicParsing -TimeoutSec 15
if (-not $swaggerInitializer.Content.Contains('/openapi/v1.json')) {
    throw 'Swagger does not reference the application OpenAPI document.'
}
Write-Host 'PASS Swagger application document configuration'
Write-Host 'Service checks passed. Open the frontend and Swagger in a browser for visual verification.'
