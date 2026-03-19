# Run-Services.ps1
Write-Host "Starting all services..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow

# Clear any existing jobs
Get-Job | Remove-Job -Force

# Function to start a job and capture output
function Start-ServiceJob {
    param(
        [string]$Name,
        [string]$Command,
        [string]$WorkingDirectory = $null
    )
    
    $scriptBlock = {
        param($cmd, $dir)
        if ($dir) { Set-Location $dir }
        Invoke-Expression $cmd
    }
    
    Start-Job -Name $Name -ScriptBlock $scriptBlock -ArgumentList $Command, $WorkingDirectory | Out-Null
}

# Start MySQL
Write-Host "Starting MySQL..." -ForegroundColor Cyan
Start-ServiceJob -Name "MySQL" -Command "mysql -u root -ppassword"

# Start MongoDB
Write-Host "Starting MongoDB..." -ForegroundColor Cyan
Start-ServiceJob -Name "MongoDB" -Command "mongosh mongodb://localhost:27017"

# Start Auth Service
Write-Host "Starting Auth Service..." -ForegroundColor Cyan
Start-ServiceJob -Name "AuthService" -Command "mvn clean spring-boot:run" -WorkingDirectory "auth-service"

# Start Data Service
Write-Host "Starting Data Service..." -ForegroundColor Cyan
Start-ServiceJob -Name "DataService" -Command "mvn clean spring-boot:run" -WorkingDirectory "data-service"

# Start Frontend
Write-Host "Starting Frontend..." -ForegroundColor Cyan
Start-ServiceJob -Name "Frontend" -Command "npm start" -WorkingDirectory "Frontend\work-planner"

# Wait a moment for services to initialize
Start-Sleep -Seconds 5

# Display job status
Write-Host "`nService Status:" -ForegroundColor Green
Get-Job | Format-Table -AutoSize

# Function to show combined output
function Show-Output {
    while ($true) {
        # Get all new output from all jobs
        Get-Job | ForEach-Object {
            $jobName = $_.Name
            $output = Receive-Job -Job $_ 2>&1
            
            if ($output) {
                Write-Host "[$jobName] " -NoNewline -ForegroundColor Yellow
                Write-Host $output
            }
        }
        
        Start-Sleep -Milliseconds 500
    }
}

# Start monitoring output
try {
    Show-Output
}
finally {
    # Cleanup on exit
    Write-Host "`nStopping all services..." -ForegroundColor Red
    Get-Job | Stop-Job
    Get-Job | Remove-Job -Force
    Write-Host "All services stopped." -ForegroundColor Green
}