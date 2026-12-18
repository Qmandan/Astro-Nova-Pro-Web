$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
$template = [IO.File]::ReadAllText((Join-Path $root 'src/index.template.html'), $utf8)
$result = [regex]::Replace($template, '<!-- ANP-INCLUDE:([^ ]+) -->', { param($m) [IO.File]::ReadAllText((Join-Path $root $m.Groups[1].Value), $utf8) })
$actual = [IO.File]::ReadAllText((Join-Path $root 'www/index.html'), $utf8)
if (-not [string]::Equals($result, $actual, [StringComparison]::Ordinal)) { throw 'HTML kaynaklarla ayni degil' }
if ([regex]::Matches($actual, '</script\s*>', 'IgnoreCase').Count -ne 2) { throw 'Script kapanis sayisi beklenenden farkli' }
Write-Host 'PASS: Kaynak ve HTML birebir ayni; iki script kapanisi mevcut.'
Get-FileHash (Join-Path $root 'www/index.html') -Algorithm SHA256
