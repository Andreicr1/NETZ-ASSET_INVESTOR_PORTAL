# Teste com catch-all proxy do API Gateway

$baseUrl = "https://jny3irajya.execute-api.us-east-1.amazonaws.com"

# Testa raiz (pode ter catch-all)
Write-Host "Testando POST na raiz (pode ter catch-all)..." -ForegroundColor Yellow

try {
    $body = '{"test":true}'
    $response = Invoke-WebRequest -Uri "$baseUrl/" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing
    
    Write-Host "✅ Raiz responde! Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Body: $($response.Content)" -ForegroundColor White
} catch {
    Write-Host "❌ Raiz retornou: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
}

Write-Host ""

# Testa paths diretos sem stage
$paths = @(
    "make-server-df2ec3d6/webhooks/dropbox-sign",
    "webhooks/dropbox-sign"
)

foreach ($p in $paths) {
    Write-Host "Testando: $baseUrl/$p" -ForegroundColor Yellow
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/$p" `
            -Method POST `
            -Body '{"test":true}' `
            -ContentType "application/json" `
            -UseBasicParsing
        
        Write-Host "  ✅ FUNCIONOU! Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "  Body: $($response.Content)" -ForegroundColor White
        Write-Host ""
        Write-Host "  🎉 USE ESTE NO DROPBOX SIGN:" -ForegroundColor Magenta
        Write-Host "  $baseUrl/$p" -ForegroundColor Cyan
        break
    } catch {
        Write-Host "  ❌ 404" -ForegroundColor Red
    }
    Write-Host ""
}
