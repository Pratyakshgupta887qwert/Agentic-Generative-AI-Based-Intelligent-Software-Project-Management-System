$ErrorActionPreference = 'Stop'
if ($env:Database__UseNeonHttpsTunnel -ne 'true') { return $null }
if ($env:ASPNETCORE_ENVIRONMENT -ne 'Development') { throw 'Neon HTTPS tunnel is development-only.' }
$dbValue = $env:ConnectionStrings__DefaultConnection
$hostMatch = [regex]::Match($dbValue, '(?i)(?:^|;)Host=([^;]+)')
if (-not $hostMatch.Success -or $hostMatch.Groups[1].Value -notmatch '^[a-zA-Z0-9.-]+\.neon\.tech$') { throw 'HTTPS tunnel requires a Neon hostname in Npgsql configuration.' }
$repositoryRoot = Split-Path -Parent $PSScriptRoot
$artifactDirectory = Join-Path $repositoryRoot 'artifacts'
New-Item -Path $artifactDirectory -ItemType Directory -Force | Out-Null
$portFile = Join-Path $artifactDirectory ('neon-port-' + [guid]::NewGuid().ToString('N') + '.txt')
$tunnelScript = Join-Path $PSScriptRoot 'neon-https-tunnel.mjs'
$directHost = $hostMatch.Groups[1].Value.Replace('-pooler.', '.')
$tunnelProcess = Start-Process -FilePath node -ArgumentList @(('"' + $tunnelScript + '"'), $directHost, ('"' + $portFile + '"')) -WindowStyle Hidden -PassThru
for ($attempt = 0; $attempt -lt 50 -and -not (Test-Path -LiteralPath $portFile); $attempt++) {
    if ($tunnelProcess.HasExited) { throw 'Neon HTTPS tunnel failed to start.' }
    Start-Sleep -Milliseconds 100
}
if (-not (Test-Path -LiteralPath $portFile)) { Stop-Process -Id $tunnelProcess.Id; throw 'Neon HTTPS tunnel startup timed out.' }
$localPort = [int](Get-Content -LiteralPath $portFile -Raw)
Remove-Item -LiteralPath $portFile
$dbValue = [regex]::Replace($dbValue, '(?i)(?:^|;)(Host|Port|SSL Mode|Channel Binding)=[^;]*', '')
$env:ConnectionStrings__DefaultConnection = "Host=127.0.0.1;Port=$localPort;SSL Mode=Disable;Channel Binding=Disable;" + $dbValue.TrimStart(';')
return $tunnelProcess
