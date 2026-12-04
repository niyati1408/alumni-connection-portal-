# Alumora Full Stack Supervisor & Daemon Runner
$ErrorActionPreference = "Continue"

$RootDir = Split-Path -Parent $PSScriptRoot
Set-Location $RootDir

$LogsDir = Join-Path $RootDir "logs"
if (!(Test-Path $LogsDir)) {
    New-Item -ItemType Directory -Path $LogsDir | Out-Null
}

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "       ALUMORA FULL STACK ORCHESTRATOR           " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# Service configurations
$dbUser = "alumora"
$dbPass = "change_me"
$dbPort = "3307"
$eurekaUrl = "http://localhost:8761/eureka/"

$services = @(
    @{ Name = "eureka-server";       Port = 8761; Jar = "backend\eureka-server\target\eureka-server-1.0.0.jar";       Db = $null },
    @{ Name = "api-gateway";         Port = 8080; Jar = "backend\api-gateway\target\api-gateway-1.0.0.jar";         Db = $null },
    @{ Name = "auth-service";        Port = 8081; Jar = "backend\auth-service\target\auth-service-1.0.0.jar";        Db = "alumora_auth" },
    @{ Name = "student-service";     Port = 8082; Jar = "backend\student-service\target\student-service-1.0.0.jar";     Db = "alumora_student" },
    @{ Name = "alumni-service";      Port = 8083; Jar = "backend\alumni-service\target\alumni-service-1.0.0.jar";      Db = "alumora_alumni" },
    @{ Name = "connection-service";  Port = 8084; Jar = "backend\connection-service\target\connection-service-1.0.0.jar";  Db = "alumora_connection" },
    @{ Name = "chat-service";        Port = 8085; Jar = "backend\chat-service\target\chat-service-1.0.0.jar";        Db = "alumora_chat" },
    @{ Name = "community-service";   Port = 8086; Jar = "backend\community-service\target\community-service-1.0.0.jar";   Db = "alumora_community" },
    @{ Name = "event-service";       Port = 8087; Jar = "backend\event-service\target\event-service-1.0.0.jar";       Db = "alumora_event" },
    @{ Name = "notification-service";Port = 8088; Jar = "backend\notification-service\target\notification-service-1.0.0.jar";Db = "alumora_notification" },
    @{ Name = "admin-service";       Port = 8089; Jar = "backend\admin-service\target\admin-service-1.0.0.jar";       Db = "alumora_admin" }
)

$processes = @{}

function Start-ServiceInstance {
    param($svc)

    $jarFullPath = Join-Path $RootDir $svc.Jar
    $outLog = Join-Path $LogsDir "$($svc.Name).log"
    $errLog = Join-Path $LogsDir "$($svc.Name)-err.log"

    $jvmArgs = @(
        "-Xms48m",
        "-Xmx192m",
        "-Dserver.port=$($svc.Port)",
        "-Deureka.client.service-url.defaultZone=$eurekaUrl",
        "-DINTERNAL_API_KEY=change_me_internal_key",
        "-DCORS_ALLOWED_ORIGIN=http://localhost:3000",
        "-DFRONTEND_URL=http://localhost:3000",
        "-DMAIL_USERNAME=alumora.connect12@gmail.com",
        "-DMAIL_APP_PASSWORD=dummy_password"
    )

    if ($svc.Db) {
        $jvmArgs += "-Dspring.datasource.url=jdbc:mysql://localhost:$dbPort/$($svc.Db)?createDatabaseIfNotExist=true"
        $jvmArgs += "-Dspring.datasource.username=$dbUser"
        $jvmArgs += "-Dspring.datasource.password=$dbPass"
    }

    $jvmArgs += "-jar"
    $jvmArgs += $jarFullPath

    $proc = Start-Process -FilePath "java" -ArgumentList $jvmArgs -WorkingDirectory $RootDir -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru -WindowStyle Hidden
    $processes[$svc.Name] = $proc
    Write-Host "Started $($svc.Name) (PID: $($proc.Id)) on port $($svc.Port)" -ForegroundColor Green
    return $proc
}

# 1. Clean up ports before startup
Write-Host "[1/4] Stopping any existing instances on ports..." -ForegroundColor Yellow
$allPorts = @(8761, 8080, 8081, 8082, 8083, 8084, 8085, 8086, 8087, 8088, 8089, 3000)
foreach ($p in $allPorts) {
    $connections = Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue
    if ($connections) {
        $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($procId in $pids) {
            try { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } catch {}
        }
    }
}
Start-Sleep -Seconds 1

# 2. Check Eureka Server
$eureka = $services[0]
Write-Host "[2/4] Starting Eureka Server (Port 8761)..." -ForegroundColor Green
$null = Start-ServiceInstance $eureka

Write-Host "Waiting for Eureka Server to become healthy..." -ForegroundColor Yellow
$eurekaReady = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Seconds 1
    try {
        $res = Invoke-RestMethod -Uri "http://localhost:8761/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($res.status -eq "UP") {
            $eurekaReady = $true
            break
        }
    } catch {}
}

if ($eurekaReady) {
    Write-Host " Eureka Server is UP & READY at http://localhost:8761" -ForegroundColor Green
} else {
    Write-Host "! Eureka Server took longer than expected, proceeding..." -ForegroundColor Yellow
}

# 3. Start remaining 10 backend microservices in batches of 2-3
Write-Host "[3/4] Launching backend microservices..." -ForegroundColor Yellow
for ($i = 1; $i -lt $services.Count; $i++) {
    $s = $services[$i]
    $null = Start-ServiceInstance $s
    Start-Sleep -Milliseconds 800
}

# 4. Start Frontend
Write-Host "[4/4] Starting Frontend (React + Vite on port 3000)..." -ForegroundColor Green
$frontendDir = Join-Path $RootDir "frontend"
$feLog = Join-Path $LogsDir "frontend.log"
$feErrLog = Join-Path $LogsDir "frontend-err.log"
$feProc = Start-Process -FilePath "cmd.exe" -ArgumentList @("/c", "npm.cmd run dev") -WorkingDirectory $frontendDir -RedirectStandardOutput $feLog -RedirectStandardError $feErrLog -PassThru -WindowStyle Hidden
$processes["frontend"] = $feProc

Write-Host "`nAll 12 services launched! Entering supervisor monitoring loop...`n" -ForegroundColor Cyan

# Supervisor loop
$iteration = 0
while ($true) {
    Start-Sleep -Seconds 10
    $iteration++

    $upCount = 0
    $statuses = @()

    foreach ($s in $services) {
        $st = "DOWN"
        try {
            $h = Invoke-RestMethod -Uri "http://localhost:$($s.Port)/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($h.status -eq "UP") {
                $st = "UP"
                $upCount++
            }
        } catch {
            $st = "STARTING"
        }

        # Check if process is still alive
        if ($processes.ContainsKey($s.Name)) {
            $proc = $processes[$s.Name]
            if ($proc.HasExited) {
                $st = "CRASHED (Restarting...)"
                Write-Host "Service $($s.Name) exited! Restarting..." -ForegroundColor Red
                $null = Start-ServiceInstance $s
            }
        }

        $statuses += [PSCustomObject]@{ Service = $s.Name; Port = $s.Port; Status = $st }
    }

    # Frontend status
    $feSt = "STARTING"
    try {
        $feReq = Invoke-WebRequest -Uri "http://localhost:3000" -Method Get -TimeoutSec 2 -UseBasicParsing -ErrorAction SilentlyContinue
        if ($feReq.StatusCode -eq 200) {
            $feSt = "UP"
            $upCount++
        }
    } catch {}
    $statuses += [PSCustomObject]@{ Service = "frontend"; Port = 3000; Status = $feSt }

    if ($iteration % 3 -eq 0 -or $upCount -eq 12) {
        Write-Host "--- Status Check (Iteration $iteration): $upCount / 12 Services UP ---" -ForegroundColor Cyan
        $statuses | Format-Table -AutoSize
    }

    if ($upCount -eq 12) {
        Write-Host " ALL 12 ALUMORA SERVICES ARE FULLY UP & HEALTHY! " -ForegroundColor Green
    }
}
