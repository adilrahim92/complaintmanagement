$ErrorActionPreference = "Stop"

$frontendDir = $PSScriptRoot
$backendDir = Join-Path $frontendDir "..\backend_node"
$backendLogDir = Join-Path $backendDir "logs"
$backendOutLog = Join-Path $backendLogDir "usb-backend.out.log"
$backendErrLog = Join-Path $backendLogDir "usb-backend.err.log"
$apiHealthUrl = "http://127.0.0.1:5000/api/health"
$mongoHost = "127.0.0.1"
$mongoPort = 27017
$adb = "$env:LOCALAPPDATA\Android\sdk\platform-tools\adb.exe"
if (-not (Test-Path $adb)) {
  $adb = "adb"
}

function Test-TcpPort {
  param(
    [string]$HostName,
    [int]$Port
  )

  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $connect = $client.BeginConnect($HostName, $Port, $null, $null)
    if (-not $connect.AsyncWaitHandle.WaitOne(3000, $false)) {
      return $false
    }

    $client.EndConnect($connect)
    return $true
  } catch {
    return $false
  } finally {
    $client.Close()
  }
}

function Test-Backend {
  try {
    Invoke-RestMethod -Uri $apiHealthUrl -TimeoutSec 3 | Out-Null
    return $true
  } catch {
    return $false
  }
}

if (-not (Test-TcpPort -HostName $mongoHost -Port $mongoPort)) {
  $mongoService = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue
  if ($mongoService) {
    Write-Host "Starting local MongoDB service..."
    Start-Service -Name "MongoDB"

    $mongoStarted = $false
    for ($i = 0; $i -lt 15; $i++) {
      Start-Sleep -Seconds 2
      if (Test-TcpPort -HostName $mongoHost -Port $mongoPort) {
        $mongoStarted = $true
        break
      }
    }

    if (-not $mongoStarted) {
      throw "MongoDB service started but port 27017 is not reachable."
    }
  } else {
    throw "Local MongoDB is not running on 127.0.0.1:27017, and no MongoDB Windows service was found."
  }
}

if (-not (Test-Backend)) {
  Write-Host "Starting CampusCare backend..."
  if (-not (Test-Path $backendLogDir)) {
    New-Item -ItemType Directory -Path $backendLogDir | Out-Null
  }

  Start-Process `
    -FilePath node `
    -ArgumentList "src\server.js" `
    -WorkingDirectory $backendDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $backendOutLog `
    -RedirectStandardError $backendErrLog

  $started = $false
  for ($i = 0; $i -lt 20; $i++) {
    Start-Sleep -Seconds 2
    if (Test-Backend) {
      $started = $true
      break
    }
  }

  if (-not $started) {
    throw "Backend did not start on port 5000. Check backend_node\logs\usb-backend.err.log and confirm MongoDB is running."
  }
}

$devices = & $adb devices
$connectedDevices = @()
$unauthorizedDevices = @()

foreach ($line in $devices) {
  if ($line -match "^(\S+)\s+device$") {
    $connectedDevices += $Matches[1]
  }
  if ($line -match "^(\S+)\s+unauthorized$") {
    $unauthorizedDevices += $Matches[1]
  }
}

if ($unauthorizedDevices.Count -gt 0) {
  throw "Android device is connected but unauthorized. Accept the USB debugging popup on the phone, then run this again."
}

if ($connectedDevices.Count -eq 0) {
  throw "No Android device found by ADB. Enable USB debugging, accept the phone authorization popup, and use a data USB cable."
}

foreach ($device in $connectedDevices) {
  & $adb -s $device reverse tcp:5000 tcp:5000 | Out-Null
}

Write-Host "CampusCare USB setup ready: MongoDB, backend, and adb reverse are active."
