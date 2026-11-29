# Renders tools/og.html to og.png (1200x630), the image shown when the site is shared.
# Uses Microsoft Edge (or Chrome) in headless mode. Starts the local server for the duration if needed.
# Usage: powershell -ExecutionPolicy Bypass -File tools/make-og.ps1
param([int]$Port = 5173)

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$out = Join-Path $root 'og.png'
$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Edge or Chrome is needed to render the image.' }

# Fonts only load over http (browsers block them on file://), so make sure the server is up.
$job = $null
try { Invoke-WebRequest "http://localhost:$Port/" -UseBasicParsing -TimeoutSec 2 | Out-Null }
catch {
  $job = Start-Job -ScriptBlock { param($s, $p) & powershell -NoProfile -ExecutionPolicy Bypass -File $s -Port $p } -ArgumentList (Join-Path $root 'serve.ps1'), $Port
  Start-Sleep -Seconds 2
}

try {
  if (Test-Path $out) { Remove-Item $out }
  $profileDir = Join-Path $env:TEMP 'og-render-profile'
  & $browser --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$profileDir" `
    --window-size=1200,630 --virtual-time-budget=5000 --screenshot="$out" "http://localhost:$Port/tools/og.html" 2>$null | Out-Null
  $deadline = (Get-Date).AddSeconds(20)
  while (-not (Test-Path $out) -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 300 }
  if (-not (Test-Path $out)) { throw 'The browser did not write og.png.' }
  Add-Type -AssemblyName System.Drawing
  $img = [System.Drawing.Image]::FromFile($out)
  Write-Host "Wrote $out ($($img.Width)x$($img.Height), $([math]::Round((Get-Item $out).Length / 1KB)) KB)"
  $img.Dispose()
}
finally {
  if ($job) { Stop-Job $job; Remove-Job $job }
}
