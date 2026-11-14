# Compatible with Windows PowerShell 5.1 and PowerShell 7; no profile/module dependency.
$ErrorActionPreference = 'Stop'
$node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $node) {
    [Console]::Error.WriteLine('Synatra requires Node >=22. node.exe is not visible to this process.')
    foreach ($candidate in @("$env:ProgramFiles\nodejs\node.exe", "$env:LOCALAPPDATA\Programs\nodejs\node.exe")) {
        if ([IO.File]::Exists($candidate)) {
            [Console]::Error.WriteLine("Found '$candidate', but it is not on this process PATH.")
        }
    }
    [Console]::Error.WriteLine('Check Get-Command node.exe in a fresh terminal. If that works, restart the invoking application to refresh its inherited PATH. Git, Bun and WSL are not required.')
    exit 127
}
$previousLauncher = $env:SYNATRA_CLI_LAUNCHER
$previousEncoding = [Console]::OutputEncoding
try {
    # Node emits UTF-8 JSON; PowerShell 5.1 otherwise decodes native stdout as OEM.
    [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
    $env:SYNATRA_CLI_LAUNCHER = $PSCommandPath
    & $node.Source "$PSScriptRoot\synatra-cli.cjs" @args
    $code = $LASTEXITCODE
} finally {
    [Console]::OutputEncoding = $previousEncoding
    $env:SYNATRA_CLI_LAUNCHER = $previousLauncher
}
exit $code
