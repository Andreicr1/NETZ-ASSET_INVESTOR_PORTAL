# Script para testar o webhook do Dropbox Sign
# Execute no PowerShell

$webhookUrl = "https://jny3irajya.execute-api.us-east-1.amazonaws.com/make-server-df2ec3d6/webhooks/dropbox-sign"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Testando Webhook do Dropbox Sign" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URL: $webhookUrl" -ForegroundColor Yellow
Write-Host ""

# Teste 1: POST com JSON
Write-Host "[Teste 1] POST com Content-Type: application/json" -ForegroundColor Green
try {
    $body = @{
        test = $true
        event = @{
            event_type = "signature_request_sent"
        }
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri $webhookUrl `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing

    Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✅ Body: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "❌ Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Teste 2: POST com form-urlencoded (formato que Dropbox usa)
Write-Host "[Teste 2] POST com Content-Type: application/x-www-form-urlencoded" -ForegroundColor Green
try {
    $formBody = "json=" + [System.Web.HttpUtility]::UrlEncode('{"event":{"event_type":"test"}}')
    
    $response = Invoke-WebRequest -Uri $webhookUrl `
        -Method POST `
        -Body $formBody `
        -ContentType "application/x-www-form-urlencoded" `
        -UseBasicParsing

    Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✅ Body: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "❌ Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Resultado esperado
Write-Host "RESULTADO ESPERADO:" -ForegroundColor Yellow
Write-Host "- Status: 200" -ForegroundColor White
Write-Host "- Body: Hello API Event Received" -ForegroundColor White
Write-Host ""
Write-Host "Se ambos os testes passaram, o webhook está funcionando!" -ForegroundColor Green
Write-Host "Se retornou 404, verifique:" -ForegroundColor Yellow
Write-Host "  1. API Gateway tem a rota configurada" -ForegroundColor White
Write-Host "  2. Lambda está deployado" -ForegroundColor White
Write-Host "  3. URL está correta (incluindo /make-server-df2ec3d6)" -ForegroundColor White
Write-Host ""
