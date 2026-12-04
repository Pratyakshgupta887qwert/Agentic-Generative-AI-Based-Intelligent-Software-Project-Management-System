$ErrorActionPreference = 'Stop'
$testEnvironmentPath = [IO.Path]::GetTempFileName()
$testVariableNames = @('AGILE_SETUP_TEST_LITERAL', 'AGILE_SETUP_TEST_QUOTED', 'AGILE_SETUP_TEST_PRECEDENCE')
$savedValues = @{}
foreach ($testVariableName in $testVariableNames) {
    $savedValues[$testVariableName] = [Environment]::GetEnvironmentVariable($testVariableName, 'Process')
    [Environment]::SetEnvironmentVariable($testVariableName, $null, 'Process')
}

try {
    [IO.File]::WriteAllText($testEnvironmentPath, @'
# Test data only
AGILE_SETUP_TEST_LITERAL=$(throw "must stay literal");equals=value
AGILE_SETUP_TEST_QUOTED="quoted value=with equals"
AGILE_SETUP_TEST_PRECEDENCE=file-default
'@, [Text.UTF8Encoding]::new($false))
    [Environment]::SetEnvironmentVariable('AGILE_SETUP_TEST_PRECEDENCE', 'process-value', 'Process')
    & (Join-Path (Split-Path -Parent $PSScriptRoot) 'Import-Env.ps1') -Path $testEnvironmentPath

    if ($env:AGILE_SETUP_TEST_LITERAL -ne '$(throw "must stay literal");equals=value') { throw 'Literal-value parsing failed.' }
    if ($env:AGILE_SETUP_TEST_QUOTED -ne 'quoted value=with equals') { throw 'Quoted-value parsing failed.' }
    if ($env:AGILE_SETUP_TEST_PRECEDENCE -ne 'process-value') { throw 'Process-variable precedence failed.' }
    Write-Host 'PASS 3 environment-loader checks'
}
finally {
    foreach ($testVariableName in $testVariableNames) {
        [Environment]::SetEnvironmentVariable($testVariableName, $savedValues[$testVariableName], 'Process')
    }
    Remove-Item -LiteralPath $testEnvironmentPath
}
