$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Push-Location (Join-Path $repositoryRoot 'frontend')
try {
    npm.cmd run dev
    if ($LASTEXITCODE -ne 0) { throw 'Frontend startup failed.' }
}
finally {
    Pop-Location
}
