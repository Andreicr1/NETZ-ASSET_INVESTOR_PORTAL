@echo off
REM Script para configurar secrets do Dropbox Sign na AWS
REM Execute este script depois de configurar suas credenciais AWS (aws configure)

echo Configurando secrets do Dropbox Sign na AWS Parameter Store...
echo.

REM Client ID
aws ssm put-parameter ^
  --name "/netz-investor-portal/dropbox-sign/client-id" ^
  --value "7983a56186f35da10cd025cca14ac689" ^
  --type String ^
  --region us-east-1 ^
  --overwrite

if %ERRORLEVEL% NEQ 0 (
  echo ERRO ao configurar Client ID
  pause
  exit /b 1
)
echo [OK] Client ID configurado

REM API Key (como SecureString para criptografar)
aws ssm put-parameter ^
  --name "/netz-investor-portal/dropbox-sign/api-key" ^
  --value "259ec3c9a4600a9e0cdb23dbe8fcb2776256e587e9fb86ce498171ec1cf1cb46" ^
  --type SecureString ^
  --region us-east-1 ^
  --overwrite

if %ERRORLEVEL% NEQ 0 (
  echo ERRO ao configurar API Key
  pause
  exit /b 1
)
echo [OK] API Key configurado

REM Account ID
aws ssm put-parameter ^
  --name "/netz-investor-portal/dropbox-sign/account-id" ^
  --value "c3cf036b85a3e5da573abe5aec898adacec4e791" ^
  --type String ^
  --region us-east-1 ^
  --overwrite

if %ERRORLEVEL% NEQ 0 (
  echo ERRO ao configurar Account ID
  pause
  exit /b 1
)
echo [OK] Account ID configurado

echo.
echo ================================================
echo Todos os secrets foram configurados com sucesso!
echo ================================================
echo.
echo Agora voce pode acessar esses valores no seu Lambda usando:
echo   const AWS = require('aws-sdk');
echo   const ssm = new AWS.SSM({region: 'us-east-1'});
echo   const clientId = await ssm.getParameter({Name: '/netz-investor-portal/dropbox-sign/client-id'}).promise();
echo.
pause
