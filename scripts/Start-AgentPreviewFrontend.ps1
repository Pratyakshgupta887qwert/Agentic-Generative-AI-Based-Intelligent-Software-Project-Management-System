$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Push-Location (Join-Path $repositoryRoot 'frontend')
try {
    npm.cmd run preview -- --port 5174 --strictPort --outDir ../artifacts/milestone-9/frontend
    if ($LASTEXITCODE -ne 0) { throw 'Agent preview frontend failed.' }
}
finally { Pop-Location }
