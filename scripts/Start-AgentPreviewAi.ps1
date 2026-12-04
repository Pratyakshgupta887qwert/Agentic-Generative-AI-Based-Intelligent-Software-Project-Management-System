$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
$pythonExecutable = Join-Path $repositoryRoot 'artifacts/milestone-9/venv/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $pythonExecutable)) { throw 'Create the isolated preview virtual environment and install ai-service/requirements-dev.lock.txt first.' }
$env:PORT = '8001'
$env:AGENT_LLM_MODEL = 'gemini-3.5-flash'
$env:LLM_TIMEOUT_SECONDS = '60'
Push-Location (Join-Path $repositoryRoot 'ai-service')
try {
    & $pythonExecutable -m uvicorn app.main:app --host 127.0.0.1 --port 8001
    if ($LASTEXITCODE -ne 0) { throw 'Agent preview AI service failed.' }
}
finally { Pop-Location }
