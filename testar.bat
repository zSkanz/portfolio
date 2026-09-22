@echo off
setlocal
title Skanz Portfolio - Dev

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo [X] Node.js nao encontrado. Instale em https://nodejs.org ^(versao 20 ou superior^).
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo.
  echo [1/2] Instalando dependencias ^(so na primeira vez^)...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo [X] Falha ao instalar as dependencias.
    pause
    exit /b 1
  )
)

echo.
echo ================================================
echo   Skanz Portfolio
echo   Abrindo em: http://localhost:3000
echo   Para parar o servidor: CTRL + C
echo ================================================
echo.

rem Abre o navegador assim que o servidor subir.
start "" /b cmd /c "timeout /t 4 /nobreak >nul & start """" http://localhost:3000"

call npm run dev

endlocal
