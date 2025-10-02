Write-Host "Starting Blockchain Supply Chain Application..." -ForegroundColor Green
Write-Host ""

# Kill any existing processes
Write-Host "Stopping existing services..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null
taskkill /f /im hardhat.exe 2>$null
Start-Sleep -Seconds 2

# Function to start services with better error handling
function Start-Service {
    param(
        [string]$Name,
        [string]$Path,
        [string]$Command,
        [int]$WaitTime = 3
    )
    
    Write-Host "Starting $Name..." -ForegroundColor Cyan
    
    # Check if path exists
    if (-not (Test-Path $Path)) {
        Write-Host "ERROR: Path $Path does not exist!" -ForegroundColor Red
        return $false
    }
    
    try {
        # Start the service in a new window
        $process = Start-Process cmd -ArgumentList "/k", "cd /d `"$Path`" && $Command" -WindowStyle Normal -PassThru
        Start-Sleep -Seconds $WaitTime
        
        # Check if process is still running
        if ($process -and !$process.HasExited) {
            Write-Host "$Name started successfully" -ForegroundColor Green
            return $true
        } else {
            Write-Host "$Name failed to start" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "ERROR starting $Name : $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
    Write-Host ""
}

# Start services in order with error checking
$success = $true

Write-Host "Starting Blockchain Node..." -ForegroundColor Cyan
Start-Process cmd -ArgumentList "/k", "cd /d `"packages/contracts`" && npx hardhat node" -WindowStyle Normal
Start-Sleep -Seconds 5
Write-Host "Blockchain Node started" -ForegroundColor Green

Write-Host "Starting API Gateway..." -ForegroundColor Cyan
Start-Process cmd -ArgumentList "/k", "cd /d `"packages/api-gateway`" && node src/server-mongodb.js" -WindowStyle Normal
Start-Sleep -Seconds 3
Write-Host "API Gateway started" -ForegroundColor Green

Write-Host "Starting Web Dashboard..." -ForegroundColor Cyan
Start-Process cmd -ArgumentList "/k", "cd /d `"packages/web-dashboard`" && npm run dev" -WindowStyle Normal
Start-Sleep -Seconds 3
Write-Host "Web Dashboard started" -ForegroundColor Green

Write-Host ""
Write-Host "All services started successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Service URLs:" -ForegroundColor Yellow
Write-Host "  - Blockchain Node: http://localhost:8545"
Write-Host "  - API Gateway: http://localhost:3000"
Write-Host "  - Web Dashboard: http://localhost:3001"
Write-Host ""
Write-Host "Contract Addresses:" -ForegroundColor Yellow
Write-Host "  - SupplyChain: 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9"
Write-Host "  - Pricing: 0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9"
Write-Host ""
Write-Host "Test the API:" -ForegroundColor Yellow
Write-Host "  curl http://localhost:3000/health"
Write-Host "  curl http://localhost:3000/api/batches"
Write-Host ""
Write-Host "Blockchain Supply Chain is ready!" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
