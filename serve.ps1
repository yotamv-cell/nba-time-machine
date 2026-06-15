param(
  [int]$Port = 4173
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

$python = Get-Command python -ErrorAction SilentlyContinue
$pythonArgs = @()

if (-not $python) {
  $py = Get-Command py -ErrorAction SilentlyContinue
  if ($py) {
    $python = $py
    $pythonArgs = @("-3")
  }
}

if (-not $python) {
  $candidates = @(
    (Join-Path $projectRoot "..\..\work\python-runtime\python.exe"),
    "C:\ComfyUI\ComfyUI (1)\standalone-env\python.exe",
    "C:\ComfyUI\ComfyUI (1)\ComfyUI\.venv\Scripts\python.exe"
  )
  $pythonPath = $candidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
  if ($pythonPath) {
    $python = Get-Item -LiteralPath $pythonPath
  }
}

if (-not $python) {
  throw "Python was not found. Install Python 3, then run this script again."
}

$localIp = Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object {
    $_.IPAddress -notlike "127.*" -and
    $_.IPAddress -notlike "169.254.*" -and
    $_.InterfaceOperationalStatus -eq "Up"
  } |
  Select-Object -First 1 -ExpandProperty IPAddress

Write-Host ""
Write-Host "NBA Time Machine is ready." -ForegroundColor Green
Write-Host "Computer: http://localhost:$Port" -ForegroundColor Cyan
if ($localIp) {
  Write-Host "Phone:    http://${localIp}:$Port" -ForegroundColor Yellow
  Write-Host "Your phone must be on the same Wi-Fi network." -ForegroundColor DarkGray
}
Write-Host "Press Ctrl+C to stop the website." -ForegroundColor DarkGray
Write-Host ""

Push-Location $projectRoot
try {
  & $python @pythonArgs -m http.server $Port --bind 0.0.0.0
} finally {
  Pop-Location
}
