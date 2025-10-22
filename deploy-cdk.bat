@echo off
cd /d "c:\netz-asset-investor-portal\infra"
echo Diretório atual: %CD%
echo.
echo Fazendo deploy da stack...
echo.
call npx cdk deploy --require-approval never
