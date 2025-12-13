@echo off
setlocal

if "%1"=="" (
    echo ========================================
    echo Showing logs for ALL services
    echo ========================================
    echo.
    docker-compose logs -f
) else (
    echo ========================================
    echo Showing logs for: %1
    echo ========================================
    echo.
    docker-compose logs -f %1
)

pause
