# Script para descobrir o path correto do webhook
# Testa diferentes variações comuns de paths

$baseUrl = "https://jny3irajya.execute-api.us-east-1.amazonaws.com"

$paths = @(
    "/webhooks/dropbox-sign",
    "/prod/webhooks/dropbox-sign",
    "/dev/webhooks/dropbox-sign",
    "/make-server-df2ec3d6/webhooks/dropbox-sign",
    "/api/webhooks/dropbox-sign",
    "/v1/webhooks/dropbox-sign"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Testando diferentes paths do webhook" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

foreach ($path in $paths) {
    $url = "$baseUrl$path"
    Write-Host "Testando: $url" -ForegroundColor Yellow
    
    try {
        $response = Invoke-WebRequest -Uri $url `
            -Method POST `
            -Body '{"test":true}' `
            -ContentType "application/json" `
            -UseBasicParsing `
            -TimeoutSec 5
        
        Write-Host "  ✅ Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "  ✅ Body: $($response.Content)" -ForegroundColor Green
        Write-Host "  🎉 ENCONTRADO! Use este path no Dropbox Sign" -ForegroundColor Magenta
        Write-Host ""
        break
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode) {
            Write-Host "  ❌ Status: $statusCode" -ForegroundColor Red
        } else {
            Write-Host "  ❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Se nenhum path funcionou, verifique no AWS Console:" -ForegroundColor Yellow
Write-Host "API Gateway → Sua API → Stages → Copie a URL completa" -ForegroundColor White
Write-Host ""
