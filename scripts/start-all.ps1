# Alumora - Full Stack Startup Script
$ErrorActionPreference = "Continue"

$RootDir = Split-Path -Parent $PSScriptRoot
Set-Location $RootDir

$LogsDir = Join-Path $RootDir "logs"
if (!(Test-Path $LogsDir)) {
    New-Item -ItemType Directory -Path $LogsDir | Out-Null
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "       STARTING ALUMORA PLATFORM         " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Service definitions
$dbUser = "alumora"
$dbPass = "change_me"
$dbPort = "3307"
$eurekaUrl = "http://localhost:8761/eureka/"
$mailUser = "alumora.connect12@gmail.com"
$mailPass = "dummy_password"
$smtpHost = "smtp.gmail.com"
$smtpPort = "587"

# Read .env if exists
$envFile = Join-Path $RootDir ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#")) {
            $parts = $line.Split('=', 2)
            if ($parts.Count -eq 2) {
                $k = $parts[0].Trim()
                $v = $parts[1].Trim()
                if ($k -eq "SMTP_HOST" -and $v) { $smtpHost = $v }
                if ($k -eq "SMTP_PORT" -and $v) { $smtpPort = $v }
                if (($k -eq "SMTP_EMAIL" -or $k -eq "MAIL_USERNAME") -and $v) { $mailUser = $v }
                if (($k -eq "SMTP_PASSWORD" -or $k -eq "MAIL_APP_PASSWORD") -and $v) { $mailPass = $v }
                if ($k -eq "DB_PASSWORD" -and $v) { $dbPass = $v }
                if ($k -eq "DB_USERNAME" -and $v) { $dbUser = $v }
            }
        }
    }
}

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

function Start-AlumoraService {
    param($svc)

    $jarFullPath = Join-Path $RootDir $svc.Jar
    $outLog = Join-Path $LogsDir "$($svc.Name).log"
    $errLog = Join-Path $LogsDir "$($svc.Name)-err.log"

    $argsList = @(
        "-jar",
        $jarFullPath,
        "--server.port=$($svc.Port)",
        "--eureka.client.service-url.defaultZone=$eurekaUrl",
        "--eureka.instance.prefer-ip-address=true",
        "--eureka.instance.ip-address=127.0.0.1",
        "--alumora.internal-api-key=change_me_internal_key",
        "--alumora.frontend-url=http://localhost:3000",
        "--spring.mail.host=$smtpHost",
        "--spring.mail.port=$smtpPort",
        "--spring.mail.username=$mailUser",
        "--spring.mail.password=$mailPass",
        "--SMTP_HOST=$smtpHost",
        "--SMTP_PORT=$smtpPort",
        "--SMTP_EMAIL=$mailUser",
        "--SMTP_PASSWORD=$mailPass"
    )

    if ($svc.Db) {
        $argsList += "--spring.datasource.url=jdbc:mysql://localhost:$dbPort/$($svc.Db)?createDatabaseIfNotExist=true"
        $argsList += "--spring.datasource.username=$dbUser"
        $argsList += "--spring.datasource.password=$dbPass"
    }

    Start-Process -FilePath "java" -ArgumentList $argsList -WorkingDirectory $RootDir -RedirectStandardOutput $outLog -RedirectStandardError $errLog -WindowStyle Hidden
}

# 0. Verify MySQL Database
Write-Host "Verifying MySQL database connection on port $dbPort..." -ForegroundColor Yellow
$mysqlReady = $false
try {
    $tcp = New-Object System.Net.Sockets.TcpClient
    $tcp.Connect("127.0.0.1", [int]$dbPort)
    if ($tcp.Connected) {
        $mysqlReady = $true
        $tcp.Close()
    }
} catch {}

if (-not $mysqlReady) {
    $xamppMysqld = "C:\xampp\mysql\bin\mysqld.exe"
    $xamppMyIni = "C:\xampp\mysql\bin\my.ini"
    if (Test-Path $xamppMysqld) {
        Write-Host "Starting XAMPP MySQL daemon on port $dbPort..." -ForegroundColor Yellow
        Start-Process -FilePath $xamppMysqld -ArgumentList "--defaults-file=$xamppMyIni" -WindowStyle Hidden
        Start-Sleep -Seconds 3
    }
}

# 1. Start Eureka Server first
$eureka = $services[0]
Write-Host "[1/12] Starting Eureka Server on port $($eureka.Port)..." -ForegroundColor Green

$eurekaRunning = $false
try {
    $res = Invoke-RestMethod -Uri "http://localhost:8761/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($res.status -eq "UP") { $eurekaRunning = $true }
} catch {}

if (-not $eurekaRunning) {
    Start-AlumoraService $eureka
    Write-Host "Waiting for Eureka Server to be UP..." -ForegroundColor Yellow
    for ($i = 0; $i -lt 35; $i++) {
        Start-Sleep -Seconds 1
        try {
            $res = Invoke-RestMethod -Uri "http://localhost:8761/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($res.status -eq "UP") {
                $eurekaRunning = $true
                break
            }
        } catch {}
    }
}

if ($eurekaRunning) {
    Write-Host " Eureka Server is UP & READY at http://localhost:8761" -ForegroundColor Green
} else {
    Write-Host "! Eureka Server still initializing in background" -ForegroundColor Yellow
}

# 2. Start all backend microservices
for ($i = 1; $i -lt $services.Count; $i++) {
    $s = $services[$i]
    Write-Host "[$($i+1)/12] Starting $($s.Name) on port $($s.Port)..." -ForegroundColor Green
    Start-AlumoraService $s
    Start-Sleep -Seconds 1
}

# 3. Start Frontend (React + Vite)
Write-Host "[12/12] Starting Frontend (React / Vite) on port 3000..." -ForegroundColor Green
$frontendDir = Join-Path $RootDir "frontend"
$feLog = Join-Path $LogsDir "frontend.log"
$feErrLog = Join-Path $LogsDir "frontend-err.log"

Start-Process -FilePath "cmd.exe" -ArgumentList @("/c", "npm.cmd run dev") -WorkingDirectory $frontendDir -RedirectStandardOutput $feLog -RedirectStandardError $feErrLog -WindowStyle Hidden

Write-Host "`n=========================================" -ForegroundColor Cyan
Write-Host "  ALL 12 ALUMORA SERVICES LAUNCHED!       " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " Web App:       http://localhost:3000" -ForegroundColor White
Write-Host " API Gateway:   http://localhost:8080" -ForegroundColor White
Write-Host " Eureka UI:     http://localhost:8761" -ForegroundColor White
Write-Host " Logs folder:   $LogsDir" -ForegroundColor Gray
Write-Host "=========================================`n" -ForegroundColor Cyan

# Keep process alive so background child processes are not terminated by Windows Job Object
while ($true) {
    Start-Sleep -Seconds 3600
}
