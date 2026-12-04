$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repositoryRoot
try {
    foreach ($requiredCommand in @('git', 'node', 'npm.cmd', 'dotnet', 'python')) {
        if (-not (Get-Command $requiredCommand -ErrorAction SilentlyContinue)) {
            throw "$requiredCommand is missing. See docs/development/local-setup.md."
        }
    }

    foreach ($applicationDirectory in @('frontend', 'backend', 'ai-service')) {
        $environmentPath = Join-Path $applicationDirectory '.env'
        if (-not (Test-Path -LiteralPath $environmentPath)) {
            Copy-Item -LiteralPath (Join-Path $applicationDirectory '.env.example') -Destination $environmentPath
        }
    }

    npm.cmd --prefix frontend ci
    if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency installation failed.' }
    dotnet restore backend/AiProductAgileManager.sln --locked-mode
    if ($LASTEXITCODE -ne 0) { throw 'Backend restore failed.' }

    $pythonExecutable = Join-Path $repositoryRoot 'ai-service/.venv/Scripts/python.exe'
    if (-not (Test-Path -LiteralPath $pythonExecutable)) {
        python -m venv ai-service/.venv
        if ($LASTEXITCODE -ne 0) { throw 'Virtual environment creation failed.' }
    }
    & $pythonExecutable -m pip install -r ai-service/requirements-dev.lock.txt
    if ($LASTEXITCODE -ne 0) { throw 'AI service dependency installation failed.' }
    & (Join-Path $PSScriptRoot 'Configure-AiAuthentication.ps1')
    Write-Host 'Setup complete. Start each application in a separate terminal using the Start scripts.'
}
finally {
    Pop-Location
}
