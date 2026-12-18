<#
.SYNOPSIS
Windows PowerShell runner for VBC Panel (SelfTest, StartServer, CliInfo, SecurityCheck).

.DESCRIPTION
Provides a zero-dependency local runner for VBC Panel server self-tests,
Layer 1 Python root helper verification, TypeScript CLI inspection, and startup.

.PARAMETER Mode
Execution mode: SelfTest, StartServer, CliInfo, or SecurityCheck.

.PARAMETER Port
Optional HTTP port for StartServer mode (default: 28443).
#>
[CmdletBinding()]
param(
    [ValidateSet("SelfTest", "StartServer", "CliInfo", "SecurityCheck")]
    [string]$Mode = "SelfTest",

    [int]$Port = 28443
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$PythonExe = "C:\Users\DELL\AppData\Local\Programs\Python\Python312\python.exe"
if (-not (Test-Path $PythonExe)) {
    $PythonExe = "python"
}

switch ($Mode) {
    "SelfTest" {
        Write-Host "[VBC Panel] Running Node.js server self-test..."
        & node (Join-Path $RepoRoot "server\vbc_panel_server.js") --self-test
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

        Write-Host "[VBC Panel] Running Python Layer 1 root helper self-test..."
        & $PythonExe (Join-Path $RepoRoot "scripts\vbc_root_helper.py") --self-test
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

        Write-Host "[VBC Panel] Running TypeScript CLI info..."
        & node (Join-Path $RepoRoot "scripts\vbc_cli.ts") --cmd info --json
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }
    "StartServer" {
        $env:VBC_PORT = "$Port"
        & node (Join-Path $RepoRoot "server\vbc_panel_server.js")
    }
    "CliInfo" {
        & node (Join-Path $RepoRoot "scripts\vbc_cli.ts") --cmd info --json
    }
    "SecurityCheck" {
        & node (Join-Path $RepoRoot "scripts\vbc_cli.ts") --cmd security-score --json
        & node (Join-Path $RepoRoot "scripts\vbc_cli.ts") --cmd audit-verify --json
    }
}
