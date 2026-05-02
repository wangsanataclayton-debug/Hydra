@echo off
echo ============================================================
echo HYDRA PROJECT - AUTOMATED INSTALLATION
echo ============================================================
echo.

echo [1/3] Installing Legacy Demo Dependencies...
cd legacy-demo
if exist package.json (
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install legacy-demo dependencies
        pause
        exit /b 1
    )
    echo SUCCESS: Legacy demo dependencies installed
) else (
    echo WARNING: No package.json found in legacy-demo
)
cd ..
echo.

echo [2/3] Installing Frontend Dependencies...
cd frontend
if exist package.json (
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install frontend dependencies
        pause
        exit /b 1
    )
    echo SUCCESS: Frontend dependencies installed
) else (
    echo WARNING: No package.json found in frontend
)
cd ..
echo.

echo [3/3] Running Tests...
node test-all.js
if errorlevel 1 (
    echo WARNING: Some tests failed
) else (
    echo SUCCESS: All tests passed
)
echo.

echo ============================================================
echo INSTALLATION COMPLETE
echo ============================================================
echo.
echo Next steps:
echo 1. Run demo: cd legacy-demo ^&^& node demo_modernization.js
echo 2. Start frontend: cd frontend ^&^& npm run dev
echo 3. View dashboard: http://localhost:3000
echo.
pause

@REM Made with Bob
