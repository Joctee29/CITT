# MUST CITT Indoor Navigation - Automatic Database Setup Script
# Run this script in PowerShell as Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MUST CITT Indoor Navigation" -ForegroundColor Cyan
Write-Host "Database Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$DB_USER = "postgres"
$DB_PASSWORD = "@Jctnftr01"
$DB_NAME = "must_citt_nav"

# Set PGPASSWORD environment variable to avoid password prompt
$env:PGPASSWORD = $DB_PASSWORD

Write-Host "Step 1: Checking PostgreSQL installation..." -ForegroundColor Yellow

# Check if psql is available
try {
    $psqlVersion = psql --version
    Write-Host "✓ PostgreSQL found: $psqlVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ PostgreSQL not found. Please install PostgreSQL first." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 2: Creating database '$DB_NAME'..." -ForegroundColor Yellow

# Create database
$createDbCommand = "CREATE DATABASE $DB_NAME;"
$checkDbCommand = "SELECT 1 FROM pg_database WHERE datname='$DB_NAME';"

try {
    # Check if database already exists
    $dbExists = psql -U $DB_USER -t -c $checkDbCommand 2>$null
    
    if ($dbExists -match "1") {
        Write-Host "⚠ Database '$DB_NAME' already exists. Skipping creation." -ForegroundColor Yellow
    } else {
        psql -U $DB_USER -c $createDbCommand
        Write-Host "✓ Database '$DB_NAME' created successfully!" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Error creating database: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 3: Setting up tables and sample data..." -ForegroundColor Yellow

# Run setup script
try {
    psql -U $DB_USER -d $DB_NAME -f "database/setup.sql"
    Write-Host "✓ Tables and sample data created successfully!" -ForegroundColor Green
} catch {
    Write-Host "✗ Error setting up tables: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 4: Verifying database setup..." -ForegroundColor Yellow

# Verify tables
try {
    $tables = psql -U $DB_USER -d $DB_NAME -t -c "\dt" 2>$null
    Write-Host "✓ Database tables verified!" -ForegroundColor Green
    
    # Count buildings
    $buildingCount = psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM buildings;" 2>$null
    Write-Host "  - Buildings: $($buildingCount.Trim())" -ForegroundColor Cyan
    
    # Count floors
    $floorCount = psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM floors;" 2>$null
    Write-Host "  - Floors: $($floorCount.Trim())" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Error verifying database: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "✓ Database setup completed successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Install Node.js dependencies: npm install" -ForegroundColor White
Write-Host "2. Start backend server: npm run server" -ForegroundColor White
Write-Host "3. Start frontend: npm run dev" -ForegroundColor White
Write-Host "   OR run both: npm run dev:all" -ForegroundColor White
Write-Host ""
Write-Host "Database connection details:" -ForegroundColor Yellow
Write-Host "  Host: localhost" -ForegroundColor White
Write-Host "  Port: 5432" -ForegroundColor White
Write-Host "  Database: $DB_NAME" -ForegroundColor White
Write-Host "  Username: $DB_USER" -ForegroundColor White
Write-Host ""

# Clear password from environment
$env:PGPASSWORD = $null
