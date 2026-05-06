@echo off

set DATE=%date:~-4,4%-%date:~-7,2%-%date:~-10,2%_%time:~0,2%-%time:~3,2%
set DATE=%DATE: =0%

set BACKUP_DIR=%cd%\backups

if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

"C:\Program Files\Docker\Docker\resources\bin\docker.exe" exec ventas-db pg_dump -U postgres ventas_board_games > "%BACKUP_DIR%\backup_%DATE%.sql" 2>> "%BACKUP_DIR%\error.log"

echo Backup creado en %BACKUP_DIR%