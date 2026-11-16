@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Outbox Mail Organizer - India

echo.
echo  Outbox Mail Organizer ^| India ^| Asia/Kolkata
echo  This starts MongoDB, Redis, API, worker, and web app.
echo.

where.exe docker >nul 2>&1
if errorlevel 1 (
  echo Docker was not found. Install Docker Desktop and try again.
  goto failed
)

if not exist .env (
  copy .env.example .env >nul
  if errorlevel 1 (
    echo Could not create .env from .env.example.
    goto failed
  )
  powershell -NoProfile -Command "$p = Join-Path $PWD '.env'; $s = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N'); $t = [IO.File]::ReadAllText($p); $t = [regex]::Replace($t, '(?m)^JWT_SECRET=.*$', ('JWT_SECRET=' + $s)); [IO.File]::WriteAllText($p, $t, [Text.UTF8Encoding]::new($false))"
  if errorlevel 1 (
    echo Could not generate a local JWT secret.
    goto failed
  )
  echo Created a local .env file with a random JWT secret.
)

docker info >nul 2>&1
if errorlevel 1 (
  echo Docker Desktop is not ready. Open Docker Desktop, wait for Engine running, then run this file again.
  goto failed
)

docker compose config --quiet
if errorlevel 1 (
  echo Docker Compose configuration has an error. Check docker-compose.yml and .env.
  goto failed
)

echo Starting the full app. First run may take several minutes while images build.
docker compose up --build -d
if errorlevel 1 (
  echo Docker Compose could not start the app. Recent service logs:
  docker compose logs --no-color --tail=50 mongo redis api worker frontend
  goto failed
)

echo Waiting for the API and its MongoDB and Redis health checks...
for /L %%I in (1,1,60) do (
  curl.exe --fail --silent http://127.0.0.1:8080/api/health >nul 2>&1
  if not errorlevel 1 goto ready
  timeout /t 2 /nobreak >nul
)

echo The API did not become healthy. Recent service logs:
docker compose ps
docker compose logs --no-color --tail=60 mongo redis api worker frontend
goto failed

:ready
echo.
echo App is ready: http://localhost:8080/register
echo Health check: http://localhost:8080/api/health
docker compose ps
start "" "http://localhost:8080/register"
echo Services keep running in Docker. Stop them with: docker compose down
goto done

:failed
echo.
echo Fix the message above, then run START-OUTBOX.bat again.

:done
echo.
pause
endlocal
