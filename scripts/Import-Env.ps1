param(
    [Parameter(Mandatory = $true)]
    [string]$Path
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
    throw "Environment file not found: $Path. Run scripts/Setup.ps1 first."
}

$lineNumber = 0
foreach ($rawLine in Get-Content -LiteralPath $Path -Encoding UTF8) {
    $lineNumber++
    $line = $rawLine.Trim()
    if (-not $line -or $line.StartsWith('#')) { continue }

    $separatorIndex = $line.IndexOf('=')
    if ($separatorIndex -lt 1) { throw "Invalid environment assignment at line $lineNumber. Values were not printed." }

    $variableName = $line.Substring(0, $separatorIndex).Trim()
    if ($variableName -notmatch '^[A-Za-z_][A-Za-z0-9_]*$') {
        throw "Invalid environment variable name at line $lineNumber. Values were not printed."
    }

    $variableValue = $line.Substring($separatorIndex + 1).Trim()
    if ($variableValue.Length -ge 2) {
        $firstCharacter = $variableValue[0]
        $lastCharacter = $variableValue[$variableValue.Length - 1]
        if (($firstCharacter -eq '"' -and $lastCharacter -eq '"') -or
            ($firstCharacter -eq "'" -and $lastCharacter -eq "'")) {
            $variableValue = $variableValue.Substring(1, $variableValue.Length - 2)
        }
    }

    # Keep values literal; do not execute or expand environment-file contents.
    # Explicit process variables take precedence over local file defaults.
    if ($null -eq [Environment]::GetEnvironmentVariable($variableName, 'Process')) {
        [Environment]::SetEnvironmentVariable($variableName, $variableValue, 'Process')
    }
}
