# 📋 Guia de Configuração do Dropbox Sign

## ✅ O Que Foi Implementado

### 1. **AWS Secrets Manager** (Segurança)
- ✅ Credenciais do Dropbox Sign armazenadas de forma segura
- ✅ Sem variáveis de ambiente hardcoded
- ✅ Cache de credenciais no Lambda (performance)
- ✅ Rotação automática possível

### 2. **SDK Oficial** (@dropbox/sign)
- ✅ Instalado: `@dropbox/sign` (versão mais recente)
- ✅ Substituiu SDK deprecated (hellosign-sdk)
- ✅ Integração completa com NodeJS

### 3. **Webhook Handler** (Em Progresso)
- ⏳ Preparado para receber eventos
- ⏳ Parsing de multipart/form-data
- ⏳ Validação de assinaturas

### 4. **Infraestrutura CDK**
- ✅ Secret criado no AWS Secrets Manager
- ✅ Lambda com permissão de leitura
- ✅ ARN do secret passado como variável de ambiente

---

## 🔧 Próximos Passos Para Você

### **Passo 1: Configurar Credenciais no Secrets Manager**

Após o deploy terminar, você verá um output com o ARN do secret. Execute:

```bash
# Obter o ARN do secret (output do CDK)
# Exemplo: arn:aws:secretsmanager:us-east-1:123456789012:secret:netz-investor-portal/dropbox-sign-XXXXX

# Atualizar o secret com suas credenciais reais
aws secretsmanager put-secret-value \
  --secret-id netz-investor-portal/dropbox-sign \
  --secret-string '{
    "apiKey": "SUA_API_KEY_AQUI",
    "clientId": "SEU_CLIENT_ID_AQUI",
    "accountId": "SEU_ACCOUNT_ID_AQUI"
  }'
```

### **Passo 2: Obter Credenciais no Portal Dropbox Sign**

1. Acesse: https://app.hellosign.com/account/signUp
2. Crie uma conta (ou faça login)
3. Vá em: **Configurações → API** (Settings → API)
4. Copie:
   - **API Key** (Reveal API Key)
   - **Client ID** (na seção API App)
   - **Account ID** (na seção Account)

### **Passo 3: Configurar Callback URL**

O webhook precisa de uma URL pública para receber eventos:

```
https://jny3irajya.execute-api.us-east-1.amazonaws.com/make-server-df2ec3d6/dropbox-sign/webhook
```

No portal Dropbox Sign:
1. Vá em: **Settings → API**
2. Clique em **Edit** no seu API App
3. Cole a URL acima no campo **Event callback URL**
4. Clique em **Test** para validar
5. **Update application**

---

## 📊 Arquitetura Implementada

```
┌─────────────────────┐
│  Frontend (React)   │
│  - Inicia assinatura│
└──────────┬──────────┘
           │ POST /signatures/create-embedded
           ▼
┌─────────────────────┐
│  AWS Lambda         │
│  - routes.ts        │
│  - getDropboxSign   │
│    Credentials()    │
└──────────┬──────────┘
           │ Busca credenciais
           ▼
┌─────────────────────┐      ┌──────────────────┐
│  AWS Secrets        │◄─────┤  Dropbox Sign    │
│  Manager            │      │  API             │
│  - apiKey           │      │  - Create Request│
│  - clientId         │      │  - Send Webhook  │
│  - accountId        │      └──────────────────┘
└─────────────────────┘
           │
           │ Webhook callback
           ▼
┌─────────────────────┐
│  Lambda Handler     │
│  POST /webhook      │
│  - Parse multipart  │
│  - Validate event   │
│  - Download signed  │
│  - Upload to S3     │
└─────────────────────┘
```

---

## 🔒 Segurança

### **Por Que Secrets Manager?**

✅ **Não expõe credenciais** no código
✅ **Criptografia** em repouso e em trânsito
✅ **Auditoria** via CloudTrail
✅ **Rotação automática** (opcional)
✅ **Acesso granular** via IAM policies

### **Cache de Credenciais**

```typescript
// backend/routes.ts
let cachedDropboxSignCredentials: DropboxSignCredentials | null = null;

async function getDropboxSignCredentials() {
  // Reutiliza credenciais se Lambda container for reutilizado
  if (cachedDropboxSignCredentials) {
    return cachedDropboxSignCredentials;
  }
  
  // Busca do Secrets Manager apenas uma vez por "cold start"
  // ...
}
```

---

## 📝 Rotas Implementadas

### **GET /signatures/client-id**
```bash
curl https://API_URL/signatures/client-id
# Response: { "clientId": "abc123..." }
```

### **GET /signatures/account-id**
```bash
curl https://API_URL/signatures/account-id
# Response: { "accountId": "xyz789..." }
```

### **POST /signatures/create-embedded** (A Implementar)
```bash
curl -X POST https://API_URL/signatures/create-embedded \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subscriptionId": "sub_123",
    "signerEmail": "investor@example.com",
    "signerName": "João Silva",
    "documentUrl": "https://s3.../document.pdf",
    "documentTitle": "Contrato de Subscrição"
  }'
```

---

## 🧪 Teste Rápido

Após configurar as credenciais, teste:

```bash
# Teste 1: Buscar Client ID
curl https://jny3irajya.execute-api.us-east-1.amazonaws.com/make-server-df2ec3d6/signatures/client-id

# Teste 2: Buscar Account ID
curl https://jny3irajya.execute-api.us-east-1.amazonaws.com/make-server-df2ec3d6/signatures/account-id

# Se retornar os IDs corretamente, a integração está funcionando! ✅
```

---

## 📚 Referências

- **AWS Blog sobre Dropbox Sign**: https://aws.amazon.com/pt/blogs/apn/optimize-your-business-document-storage-and-signature-workflow-with-dropbox-solutions
- **Dropbox Sign SDK (NodeJS)**: https://github.com/HelloFax/hellosign-nodejs-sdk
- **Dropbox Sign API Docs**: https://app.hellosign.com/api/documentation
- **AWS Secrets Manager**: https://docs.aws.amazon.com/secretsmanager/

---

## ❓ FAQ

### **Posso usar variáveis de ambiente ao invés do Secrets Manager?**
Não é recomendado. Secrets Manager oferece:
- Criptografia automática
- Auditoria de acesso
- Rotação de credenciais
- Sem risco de commit acidental

### **O SDK está atualizado?**
Sim! Usamos `@dropbox/sign` (oficial) ao invés do deprecated `hellosign-sdk`.

### **Como rotacionar as credenciais?**
1. Gerar nova API Key no portal Dropbox Sign
2. Atualizar o secret no Secrets Manager
3. O Lambda pegará automaticamente no próximo "cold start"

---

## ✅ Checklist de Implementação

- [x] Instalar @dropbox/sign
- [x] Criar AWS Secret Manager
- [x] Implementar getDropboxSignCredentials()
- [x] Implementar getDropboxSignClient()
- [x] Atualizar rotas /signatures/client-id e /account-id
- [ ] Implementar POST /signatures/create-embedded
- [ ] Implementar POST /dropbox-sign/webhook
- [ ] Testar fluxo completo de assinatura
- [ ] Configurar callback URL no portal Dropbox Sign

---

**Status:** 🟡 Infraestrutura pronta, aguardando configuração de credenciais
