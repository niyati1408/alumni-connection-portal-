# ==============================================================================
# Alumora - SMTP Email Connectivity Verification Script
# ==============================================================================
# Usage:
#   .\scripts\test-email.ps1 -To "user@example.com"
#   .\scripts\test-email.ps1
# ==============================================================================

param (
    [Parameter(Mandatory=$false)]
    [string]$To
)

$RootDir = Split-Path -Parent $PSScriptRoot
Set-Location $RootDir

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "   ALUMORA - SMTP EMAIL VERIFICATION TEST TOOL       " -ForegroundColor Cyan
Write-Host "=======================================================`n" -ForegroundColor Cyan

# 1. Load .env configuration
$envFile = Join-Path $RootDir ".env"
$smtpHost = "smtp.gmail.com"
$smtpPort = 587
$smtpEmail = "alumora.connect12@gmail.com"
$smtpPassword = ""

if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#")) {
            $parts = $line.Split('=', 2)
            if ($parts.Count -eq 2) {
                $k = $parts[0].Trim()
                $v = $parts[1].Trim()
                if ($k -eq "SMTP_HOST" -and $v) { $smtpHost = $v }
                if ($k -eq "SMTP_PORT" -and $v) { $smtpPort = [int]$v }
                if (($k -eq "SMTP_EMAIL" -or $k -eq "MAIL_USERNAME") -and $v) { $smtpEmail = $v }
                if (($k -eq "SMTP_PASSWORD" -or $k -eq "MAIL_APP_PASSWORD") -and $v) { $smtpPassword = $v }
            }
        }
    }
} else {
    Write-Host "⚠️  Warning: .env file not found at $envFile." -ForegroundColor Yellow
}

# Display configuration (masking password)
Write-Host "[1/4] Loaded SMTP Configuration:" -ForegroundColor White
Write-Host "   • SMTP Provider:    Gmail" -ForegroundColor Gray
Write-Host "   • SMTP Host:        $smtpHost" -ForegroundColor Gray
Write-Host "   • SMTP Port:        $smtpPort (STARTTLS)" -ForegroundColor Gray
Write-Host "   • Sender Email:     $smtpEmail" -ForegroundColor Gray

$isPasswordConfigured = $false
if ($smtpPassword -and 
    $smtpPassword -ne "your_google_app_password" -and 
    $smtpPassword -ne "dummy_password" -and 
    $smtpPassword -ne "replace_with_gmail_app_password") {
    $isPasswordConfigured = $true
    Write-Host "   • Password Status:  [CONFIGURED (Private)]" -ForegroundColor Green
} else {
    Write-Host "   • Password Status:  [PLACEHOLDER / NOT SET]" -ForegroundColor Yellow
    Write-Host "`n⚠️  ATTENTION: SMTP_PASSWORD in .env is currently a placeholder." -ForegroundColor Yellow
    Write-Host "   To send live emails to inboxes, you must generate a 16-character" -ForegroundColor Yellow
    Write-Host "   Google App Password at: https://myaccount.google.com/apppasswords" -ForegroundColor Yellow
    Write-Host "   and update SMTP_PASSWORD in your .env file.`n" -ForegroundColor Yellow
}

# 2. Get destination recipient email
if (-not $To) {
    $To = Read-Host "Enter recipient email address to send test email to"
}

if (-not $To -or -not ($To -match "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")) {
    Write-Host "❌ Invalid recipient email address: '$To'" -ForegroundColor Red
    exit 1
}

Write-Host "`n[2/4] Target Recipient: $To" -ForegroundColor White

# 3. Check if Alumora Notification Service is running on port 8088
Write-Host "`n[3/4] Checking Alumora backend status..." -ForegroundColor White
$serviceRunning = $false
$testEndpoint = "http://localhost:8088/api/notifications/test-email"

try {
    $healthCheck = Invoke-RestMethod -Uri "http://localhost:8088/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($healthCheck.status -eq "UP") {
        $serviceRunning = $true
    }
} catch {
    # Check through API Gateway port 8080 as well
    try {
        $gwCheck = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($gwCheck.status -eq "UP") {
            $testEndpoint = "http://localhost:8080/api/notifications/test-email"
            $serviceRunning = $true
        }
    } catch {}
}

if ($serviceRunning) {
    Write-Host "   Backend is running! Invoking test endpoint ($testEndpoint)..." -ForegroundColor Green
    
    $body = @{
        to = $To
        subject = "Alumora - SMTP Verification Test Email"
        message = "This test email was triggered via Alumora's SMTP test suite to verify STARTTLS delivery."
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri $testEndpoint -Method Post -Body $body -ContentType "application/json" -TimeoutSec 20
        Write-Host "`n[4/4] Verification Result:" -ForegroundColor White
        if ($response.success) {
            Write-Host "   ✅ SUCCESS: $($response.message)" -ForegroundColor Green
            Write-Host "   • Delivered to:  $($response.recipient)" -ForegroundColor Gray
            Write-Host "   • SMTP Server:   $($response.smtpHost):$($response.smtpPort)" -ForegroundColor Gray
            Write-Host "   • Sender:        $($response.smtpEmail)" -ForegroundColor Gray
            Write-Host "   • Timestamp:     $($response.timestamp)" -ForegroundColor Gray
            Write-Host "`nEmail sent successfully! Check the inbox (or Spam folder) of $To.`n" -ForegroundColor Green
        } else {
            Write-Host "   ❌ FAILED: $($response.message)" -ForegroundColor Red
            if ($response.errorDetails) {
                Write-Host "   Details: $($response.errorDetails)" -ForegroundColor Yellow
            }
        }
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $errBody = $reader.ReadToEnd()
        
        Write-Host "`n[4/4] Verification Result:" -ForegroundColor White
        Write-Host "   ❌ Request returned HTTP $statusCode" -ForegroundColor Red
        if ($errBody) {
            Write-Host "   Response: $errBody" -ForegroundColor Yellow
        } else {
            Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "   Backend service is not running on port 8088/8080." -ForegroundColor Yellow
    Write-Host "   Performing direct .NET SMTP connectivity & authentication test..." -ForegroundColor Cyan

    if (-not $isPasswordConfigured) {
        Write-Host "`n❌ Cannot test live delivery without a real Google App Password in .env (SMTP_PASSWORD)." -ForegroundColor Red
        Write-Host "   Steps to set up your Google App Password:" -ForegroundColor White
        Write-Host "   1. Go to https://myaccount.google.com/security" -ForegroundColor White
        Write-Host "   2. Ensure '2-Step Verification' is turned ON for $smtpEmail" -ForegroundColor White
        Write-Host "   3. Go to https://myaccount.google.com/apppasswords" -ForegroundColor White
        Write-Host "   4. Name the app password 'Alumora' and click 'Create'" -ForegroundColor White
        Write-Host "   5. Copy the 16-character password into .env: SMTP_PASSWORD=xxxx xxxx xxxx xxxx" -ForegroundColor White
        Write-Host "   6. Re-run this test script!`n" -ForegroundColor White
        exit 1
    }

    try {
        Write-Host "   Connecting to $smtpHost`:$smtpPort with STARTTLS..." -ForegroundColor Gray
        $smtp = New-Object System.Net.Mail.SmtpClient($smtpHost, $smtpPort)
        $smtp.EnableSsl = $true
        $smtp.Timeout = 15000
        $smtp.DeliveryMethod = [System.Net.Mail.SmtpDeliveryMethod]::Network
        $smtp.UseDefaultCredentials = $false
        $smtp.Credentials = New-Object System.Net.NetworkCredential($smtpEmail, $smtpPassword)

        $mail = New-Object System.Net.Mail.MailMessage
        $mail.From = New-Object System.Net.Mail.MailAddress($smtpEmail, "Alumora Portal")
        $mail.To.Add($To)
        $mail.Subject = "Alumora - SMTP Direct Verification Test"
        $mail.IsBodyHtml = $true
        $mail.Body = @"
<html>
<body style='font-family: Arial, sans-serif; background-color: #FAF6F5; padding: 24px;'>
  <div style='background: #563828; color: white; padding: 20px; border-radius: 8px 8px 0 0;'>
    <h2 style='margin:0;'>ALUMORA - SMTP Test Succeeded</h2>
  </div>
  <div style='background: white; padding: 24px; border: 1px solid #DED4C4; border-radius: 0 0 8px 8px;'>
    <p>This is a direct SMTP test verifying connectivity to <strong>$smtpHost`:$smtpPort</strong>.</p>
    <p>Sender: <strong>$smtpEmail</strong><br/>Recipient: <strong>$To</strong></p>
    <p style='color: #2E7D32; font-weight: bold;'>Your Gmail App Password and STARTTLS encryption are configured correctly!</p>
  </div>
</body>
</html>
"@

        $smtp.Send($mail)
        $mail.Dispose()
        $smtp.Dispose()

        Write-Host "`n[4/4] Verification Result:" -ForegroundColor White
        Write-Host "   ✅ SUCCESS: Direct SMTP test email sent successfully!" -ForegroundColor Green
        Write-Host "   Delivered to: $To" -ForegroundColor Gray
        Write-Host "   Check your inbox (or Spam folder) to confirm receipt.`n" -ForegroundColor Green
    } catch {
        Write-Host "`n[4/4] Verification Result:" -ForegroundColor White
        Write-Host "   ❌ FAILED to send email: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.InnerException) {
            Write-Host "   Details: $($_.Exception.InnerException.Message)" -ForegroundColor Yellow
        }
        Write-Host "`nCommon solutions for Gmail SMTP:" -ForegroundColor White
        Write-Host "• Ensure 2-Step Verification is enabled on your Google account." -ForegroundColor Gray
        Write-Host "• Ensure you are using a 16-character Google App Password, not your standard Google password." -ForegroundColor Gray
        Write-Host "• Check that your internet / firewall allows outbound traffic on TCP port 587." -ForegroundColor Gray
        Write-Host "• Verify SMTP_EMAIL ($smtpEmail) matches the account that issued the App Password.`n" -ForegroundColor Gray
    }
}
