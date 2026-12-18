$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
$template = [IO.File]::ReadAllText((Join-Path $root 'src/index.template.html'), $utf8)
$result = [regex]::Replace($template, '<!-- ANP-INCLUDE:([^ ]+) -->', { param($m) [IO.File]::ReadAllText((Join-Path $root $m.Groups[1].Value), $utf8) })
$target = Join-Path $root 'www/index.html'
if (Test-Path $target) {
  $backup = Join-Path $root ('backups/pre-build-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '.html')
  Copy-Item $target $backup
}
[IO.File]::WriteAllText($target, $result, $utf8)
Get-FileHash $target -Algorithm SHA256
