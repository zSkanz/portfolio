@echo off
setlocal
title Skanz Portfolio - Producao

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
  echo [1/3] Instalando dependencias...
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
echo [2/3] Gerando o build de producao...
echo.
call npm run build
if errorlevel 1 (
  echo.
  echo [X] O build falhou. Leia o erro acima.
  pause
  exit /b 1
)

echo.
echo ================================================
echo   Skanz Portfolio ^(build de producao^)
echo   Abrindo em: http://localhost:3000
echo   Para parar o servidor: CTRL + C
echo ================================================
echo.

start "" /b cmd /c "timeout /t 4 /nobreak >nul & start """" http://localhost:3000"

call npm run start

endlocal
