$ErrorActionPreference = "Stop"

$frontendDir = $PSScriptRoot
$backendDir = Join-Path $frontendDir "..\backend_node"
$apiHealthUrl = "http://127.0.0.1:5000/api/health"
$backendJob = $null

function Test-Backend {
  try {
    Invoke-RestMethod -Uri $apiHealthUrl -TimeoutSec 3 | Out-Null
    return $true
  } catch {
    return $false
  }
}

try {
  if (-not (Test-Backend)) {
    Write-Host "Starting CampusCare backend for this Flutter session..."
    $backendJob = Start-Job -ScriptBlock {
      param($ProjectBackendDir)
      Set-Location $ProjectBackendDir
      node src\server.js
    } -ArgumentList $backendDir

    $started = $false
    for ($i = 0; $i -lt 20; $i++) {
      Start-Sleep -Seconds 2
      if (Test-Backend) {
        $started = $true
        break
      }
    }

    if (-not $started) {
      if ($backendJob) {
        Receive-Job $backendJob -Keep
      }
      throw "Backend did not start on port 5000. Check MongoDB and backend configuration."
    }
  }

  & "$frontendDir\prepare_usb.ps1"
  Set-Location $frontendDir
  flutter run
} finally {
  if ($backendJob) {
    Stop-Job $backendJob -ErrorAction SilentlyContinue
    Remove-Job $backendJob -Force -ErrorAction SilentlyContinue
  }
}
