# Alumora - Full Stack Runner & Health Monitor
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

# 1. Stop any previous services first
Write-Host "[1/4] Stopping any existing instances on ports..." -ForegroundColor Yellow
$allPorts = @(8761, 8080, 8081, 8082, 8083, 8084, 8085, 8086, 8087, 8088, 8089, 3000)
foreach ($p in $allPorts) {
    $connections = Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue
    if ($connections) {
        $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($procId in $pids) {
            try {
                Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            } catch {}
        }
    }
}
Start-Sleep -Seconds 2

# 2. Verify MySQL Database connection on port 3307
Write-Host "[2/4] Verifying MySQL connection on port 3307..." -ForegroundColor Yellow
$mysqlReady = $false
try {
    $tcp = New-Object System.Net.Sockets.TcpClient
    $tcp.Connect("127.0.0.1", 3307)
    if ($tcp.Connected) {
        $mysqlReady = $true
        $tcp.Close()
    }
} catch {}

if ($mysqlReady) {
    Write-Host " MySQL is reachable on port 3307" -ForegroundColor Green
} else {
    Write-Host " MySQL on port 3307 not reachable! Starting XAMPP MySQL daemon..." -ForegroundColor Yellow
    $xamppMysqld = "C:\xampp\mysql\bin\mysqld.exe"
    $xamppMyIni = "C:\xampp\mysql\bin\my.ini"
    if (Test-Path $xamppMysqld) {
        Start-Process -FilePath $xamppMysqld -ArgumentList "--defaults-file=$xamppMyIni" -WindowStyle Hidden
        Start-Sleep -Seconds 3
    }
}

# 3. Launch Services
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

function Launch-ServiceProcess {
    param($svc)

    $jarFullPath = Join-Path $RootDir $svc.Jar
    $outLog = Join-Path $LogsDir "$($svc.Name).log"
    $errLog = Join-Path $LogsDir "$($svc.Name)-err.log"

    $jvmArgs = @(
        "-Xms64m",
        "-Xmx256m",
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
    return $proc
}

# Start Eureka Server
$eureka = $services[0]
Write-Host "[3/4] Launching Eureka Server (Port 8761)..." -ForegroundColor Green
$null = Launch-ServiceProcess $eureka

Write-Host "Waiting for Eureka Server to initialize..." -ForegroundColor Yellow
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
    Write-Host " Eureka Server is UP!" -ForegroundColor Green
} else {
    Write-Host "! Eureka Server took longer than usual, proceeding with microservices..." -ForegroundColor Yellow
}

# Start all remaining backend services
for ($i = 1; $i -lt $services.Count; $i++) {
    $s = $services[$i]
    Write-Host "Launching $($s.Name) on port $($s.Port)..." -ForegroundColor Green
    $null = Launch-ServiceProcess $s
    Start-Sleep -Milliseconds 600
}

# Start Frontend
Write-Host "Launching Frontend (React + Vite) on port 3000..." -ForegroundColor Green
$frontendDir = Join-Path $RootDir "frontend"
$feLog = Join-Path $LogsDir "frontend.log"
$feErrLog = Join-Path $LogsDir "frontend-err.log"
Start-Process -FilePath "cmd.exe" -ArgumentList @("/c", "npm.cmd run dev") -WorkingDirectory $frontendDir -RedirectStandardOutput $feLog -RedirectStandardError $feErrLog -WindowStyle Hidden

# 4. Monitor & report status
Write-Host "`n[4/4] Monitoring microservices startup (waiting for registrations)..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

$statusResults = @()
foreach ($s in $services) {
    $isUp = "STARTING"
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:$($s.Port)/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($health.status -eq "UP") {
            $isUp = "UP"
        }
    } catch {}

    $statusResults += [PSCustomObject]@{
        Service = $s.Name
        Port    = $s.Port
        Status  = $isUp
    }
}

# Frontend check
$feStatus = "STARTING"
try {
    $feReq = Invoke-WebRequest -Uri "http://localhost:3000" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($feReq.StatusCode -eq 200) { $feStatus = "UP" }
} catch {}

$statusResults += [PSCustomObject]@{
    Service = "frontend"
    Port    = 3000
    Status  = $feStatus
}

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "             ALUMORA SERVICES STATUS             " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
$statusResults | Format-Table -AutoSize

Write-Host " Web App:       http://localhost:3000" -ForegroundColor Cyan
Write-Host " API Gateway:   http://localhost:8080" -ForegroundColor Cyan
Write-Host " Eureka UI:     http://localhost:8761" -ForegroundColor Cyan
Write-Host " Logs folder:   $LogsDir" -ForegroundColor Gray
Write-Host "==================================================`n" -ForegroundColor Cyan
