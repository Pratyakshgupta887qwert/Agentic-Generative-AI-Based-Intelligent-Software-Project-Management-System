$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
$pythonExecutable = Join-Path $repositoryRoot 'ai-service/.venv/Scripts/python.exe'
Push-Location $repositoryRoot
try {
    @'
from pathlib import Path
from secrets import token_urlsafe
from dotenv import dotenv_values, set_key
paths = [Path('ai-service/.env'), Path('backend/.env')]
names = ['AI_SERVICE_API_KEY', 'AiService__ApiKey']
values = [dotenv_values(path).get(name) for path, name in zip(paths, names)]
if all(values) and values[0] != values[1]:
    raise SystemExit('Internal AI service keys differ. Configure matching private environment values.')
key = next((value for value in values if value), None) or token_urlsafe(32)
if len(key) < 32:
    raise SystemExit('Internal AI service key must contain at least 32 characters.')
for path, name, value in zip(paths, names, values):
    if not value:
        set_key(str(path), name, key, quote_mode='never')
print('Internal AI authentication configured in ignored local environment files; no keys displayed.')
'@ | & $pythonExecutable -
    if ($LASTEXITCODE -ne 0) { throw 'AI service authentication configuration failed.' }
}
finally { Pop-Location }
