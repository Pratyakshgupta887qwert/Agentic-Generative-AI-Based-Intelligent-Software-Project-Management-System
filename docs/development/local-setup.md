# Windows 11 local setup

Run in VS Code PowerShell. The existing directory does not need to be renamed or recreated:

```powershell
Set-Location 'D:\github\Agentic-Generative-AI-Based-Intelligent-Software-Project-Management-System'
```

## Inspected tools: 22 November 2026

| Tool | Observed |
| --- | --- |
| Git | 2.53.0.windows.3 |
| Node.js | 22.12.0 |
| npm | 10.9.0 via `npm.cmd` |
| .NET SDK | 10.0.115, selected by `global.json` |
| Python | 3.10.11 via `python` |
| pip | 23.0.1 in system Python; service uses its own venv |
| PostgreSQL/psql | Not found in PATH or standard installation directories |
| Docker | Not found in PATH or standard installation directories |

The `py` launcher exists but reports no registered Python; use the working `python` command. PowerShell blocks `npm.ps1`, so use `npm.cmd`. These working tools need no reinstallation.

```powershell
git --version
node --version
npm.cmd --version
dotnet --list-sdks
python --version
python -m pip --version
Get-Command psql,docker -ErrorAction SilentlyContinue
```

## Install only missing tools

`winget` is available on this machine. On another machine, install App Installer from Microsoft Store if `winget --version` fails. Choose only missing prerequisites, then restart VS Code and run the version commands above:

```powershell
winget install --exact --id Git.Git
winget install --exact --id OpenJS.NodeJS.LTS
winget install --exact --id Microsoft.DotNet.SDK.10
winget install --exact --id Python.Python.3.12
# Only if Python works but pip is missing:
python -m ensurepip --upgrade
python -m pip --version
```

`global.json` selects SDK 10.0.115 or a later patch in the same SDK feature band. If installing another band, install a compatible SDK from https://dotnet.microsoft.com/download/dotnet/10.0 or deliberately update `global.json` and verify the build.

### Optional PostgreSQL and Docker

Neon is preferred; neither tool is needed for this milestone. No local AI model is required.

```powershell
# Optional local PostgreSQL alternative; complete installer prompts with your own password.
winget install --exact --id PostgreSQL.PostgreSQL.17
# New terminal; add psql to this process PATH if necessary:
$env:Path = 'C:\Program Files\PostgreSQL\17\bin;' + $env:Path
psql --version
Get-Service -Name '*postgres*'
# Password is prompted, rather than recorded in shell history:
psql -h localhost -U postgres -d postgres -W -c 'SELECT version();'
```

```powershell
# Optional container development:
winget install --exact --id Docker.DockerDesktop
```

Open Docker Desktop, finish its WSL 2 prompts, restart Windows if requested and verify in a new terminal:

```powershell
docker --version
docker info
```

Dockerfiles and Compose deployment are outside this milestone.

## Dependency setup

The setup script preserves existing environment files, uses locked dependencies and creates the Python venv only when missing:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Setup.ps1
```

Manual equivalent:

```powershell
foreach ($application in @('frontend', 'backend', 'ai-service')) {
    $localEnvPath = Join-Path $application '.env'
    if (-not (Test-Path -LiteralPath $localEnvPath)) {
        Copy-Item -LiteralPath (Join-Path $application '.env.example') -Destination $localEnvPath
    }
}
npm.cmd --prefix frontend ci
dotnet restore .\backend\AiProductAgileManager.sln --locked-mode
if (-not (Test-Path -LiteralPath '.\ai-service\.venv\Scripts\python.exe')) {
    python -m venv .\ai-service\.venv
}
.\ai-service\.venv\Scripts\python.exe -m pip install -r .\ai-service\requirements-dev.lock.txt
```

Venv activation is optional; scripts call its Python directly. This avoids changing global execution policy. See [environment variables](environment-variables.md) before entering credentials.

## Start services

Run each command in a separate PowerShell terminal at the repository root:

```powershell
# Terminal 1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-AiService.ps1
# Terminal 2
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Backend.ps1
# Terminal 3
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Frontend.ps1
```

Manual equivalents, each in its own terminal:

```powershell
# FastAPI: from repository root, loads ai-service/.env through Pydantic.
Set-Location .\ai-service
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

```powershell
# Backend: from root; loads literal .env values before dotnet startup.
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "& .\scripts\Import-Env.ps1 -Path .\backend\.env; dotnet run --project .\backend\src\Api\AiProductAgileManager.Api.csproj --no-launch-profile"
```

```powershell
# Frontend: from root; Vite loads frontend/.env.
npm.cmd --prefix frontend run dev
```

Default URLs: React `http://localhost:5173`, backend `http://localhost:5080`, FastAPI `http://localhost:8000`. Keep the browser origin `http://localhost:5173` consistent with CORS. Opening the frontend using `127.0.0.1` requires adding that exact origin to backend configuration. Stop servers with `Ctrl+C`.

Development logs go to the console. The Windows Event Log provider is disabled in development so missing database/error responses do not require Event Log write permissions. Integration tests also use console logging.

## Verify

Stop the backend with `Ctrl+C` before a build or `Verify.ps1` to release Windows DLL locks. Restart it before `Test-Health.ps1`.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Verify.ps1
# Services must be running:
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Test-Health.ps1
```

Individual commands:

```powershell
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
dotnet build .\backend\AiProductAgileManager.sln --no-restore
dotnet test .\backend\AiProductAgileManager.sln --no-build --no-restore
.\ai-service\.venv\Scripts\python.exe -m pytest .\ai-service\tests
.\ai-service\.venv\Scripts\python.exe -m pip check
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\tests\Import-Env.Tests.ps1
Invoke-RestMethod 'http://localhost:5080/api/health'
Invoke-RestMethod 'http://localhost:8000/health'
Start-Process 'http://localhost:5173'
Start-Process 'http://localhost:5080/swagger/index.html'
```

Open `/development/status` in the Vite development server to view the preserved setup page, refresh service status, execute `/api/health` in Swagger, and stop/restart FastAPI to verify unavailable/running status. The root URL now shows the Milestone 2 public site. See [health contracts](../api/health-endpoints.md).

### Frontend-only development and tests

Milestone 2 pages run without starting ASP.NET Core, FastAPI, or PostgreSQL:

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run dev
# A separate terminal:
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run format:check
npm.cmd --prefix frontend run test:e2e
```

Current browser tests use an existing Google Chrome installation, a temporary production preview on port 4174 and the actual API on port 5081. Build the backend in Release and apply migrations before running them. Authentication and management tests need PostgreSQL. The core Agile pages need the ASP.NET backend and database; FastAPI is optional. Chrome and Edge are installed on this machine. To use Edge instead:

```powershell
$env:E2E_BROWSER_CHANNEL = 'msedge'
npm.cmd --prefix frontend run test:e2e
```

If neither browser is installed on another machine, install one and restart the terminal before testing:

```powershell
winget install --exact --id Google.Chrome
```

See [Milestone 2 verification](milestone-2-verification.md) for the manual UI checklist.

## Git

The existing `main` branch, identity, remote and initial commit were preserved:

```powershell
git status --short
git branch --show-current
git remote -v
git log -1 --oneline
git config --get user.name
git config --get user.email
git check-ignore frontend/.env backend/.env ai-service/.env
```

The application name is `ai-product-agile-manager`; the existing remote still uses its academic name. To rename it later, change GitHub Settings > General > Repository name. Only after the remote has actually been renamed, update the local URL:

```powershell
git remote set-url origin 'https://github.com/Pratyakshgupta887qwert/ai-product-agile-manager.git'
git remote -v
```

No remote was created, renamed or pushed automatically. Review files for secrets before staging or committing.
