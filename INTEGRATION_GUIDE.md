# 🔌 Guia de Integrações - Portal de Investidor Netz Asset

Este documento descreve as integrações necessárias para o Portal de Investidor completo.

---

## 📋 Integrações Implementadas (Frontend)

### ✅ 1. Upload de Documentos (Drag & Drop)

**Status:** ✅ Implementado  
**Componente:** `/components/FileUpload.tsx`  
**Recursos:**

- Drag and drop de múltiplos arquivos
- Preview de arquivos
- Barra de progresso de upload
- Validação de tipo e tamanho
- Remove/delete de arquivos
- Estados: uploading, success, error

**Backend Necessário:**

```javascript
// Exemplo de integração com AWS S3
POST /api/upload
Content-Type: multipart/form-data

Response:
{
  "fileId": "uuid",
  "url": "https://s3.amazonaws.com/...",
  "status": "success"
}
```

---

## 🔗 Integrações Necessárias (Backend)

### 1. AWS Cognito - Autenticação

**Objetivo:** Gerenciamento seguro de usuários e autenticação

**Endpoints necessários:**

```javascript
// Login
POST /auth/login
Body: { email, password }
Response: { token, user, expiresIn }

// Logout
POST /auth/logout
Headers: { Authorization: "Bearer token" }

// Refresh Token
POST /auth/refresh
Body: { refreshToken }
Response: { token, expiresIn }

// Forgot Password
POST /auth/forgot-password
Body: { email }
Response: { success: true }

// Reset Password
POST /auth/reset-password
Body: { email, token, newPassword }
Response: { success: true }
```

**Páginas frontend já implementadas:**

- ✅ `/components/pages/Login.tsx`
- ✅ `/components/pages/ForgotPassword.tsx`
- ✅ `/components/pages/ResetPassword.tsx`

---

### 2. FDF (Form Data Fill) - Preenchimento Automático

**Objetivo:** Preencher automaticamente dados do investidor via CPF/CNPJ

**Endpoint necessário:**

```javascript
POST /api/fdf/fetch
Body: { cpf: "123.456.789-00" }
Response: {
  "success": true,
  "data": {
    "fullName": "João Silva Santos",
    "birthDate": "1985-05-15",
    "nationality": "Brasileira",
    "documentType": "RG",
    "documentNumber": "12.345.678-9",
    "documentIssueDate": "2015-03-20",
    "documentIssuingBody": "SSP-SP"
  }
}
```

**Frontend já implementado:**

- ✅ Botão "Preencher com FDF" no Step 1 da subscrição
- ✅ Mock de preenchimento automático
- ✅ Componente: `/components/pages/SubscriptionExtended.tsx` (linha ~100)

**Como integrar:**

1. Substituir função `handleFillWithFDF()` por chamada real à API
2. Adicionar loading state
3. Tratar erros (CPF não encontrado, etc.)

---

### 3. DropboxSign (HelloSign) - Assinatura Digital

**Objetivo:** Assinatura digital legalmente válida de documentos

**Flow:**

1. Frontend solicita criação de documento para assinatura
2. Backend cria documento no DropboxSign
3. DropboxSign retorna URL de assinatura
4. Frontend redireciona usuário para assinar
5. Após assinatura, DropboxSign envia webhook para backend
6. Backend atualiza status da subscrição

**Endpoint necessário:**

```javascript
POST /api/signature/create
Body: {
  subscriptionId: "uuid",
  signerEmail: "user@email.com",
  signerName: "João Silva"
}
Response: {
  "signatureId": "uuid",
  "signUrl": "https://app.hellosign.com/sign/...",
  "expiresAt": "2025-10-24T14:32:00Z"
}

// Webhook (configurar no DropboxSign Dashboard)
POST /api/signature/webhook
Body: {
  "event": "signature_request_signed",
  "signature_id": "uuid",
  "status": "signed"
}
```

**Frontend já implementado:**

- ✅ Step 8 da subscrição
- ✅ Componente: `/components/pages/SubscriptionExtended.tsx` (Step 8)
- ✅ UI com botão "Assinar com DropboxSign"

**Como integrar:**

1. Substituir função `handleSubmit()` no Step 8
2. Abrir `signUrl` em nova janela ou modal
3. Implementar polling ou webhook listener para atualizar status
4. Redirecionar para página de confirmação após assinatura

**Exemplo de integração:**

```typescript
const handleSubmit = async () => {
  try {
    setLoading(true);
    const response = await fetch("/api/signature/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subscriptionId: currentSubscriptionId,
        signerEmail: formData.email,
        signerName: formData.fullName,
      }),
    });

    const data = await response.json();

    // Abrir em nova janela
    window.open(data.signUrl, "_blank");

    // Ou redirecionar
    window.location.href = data.signUrl;

    // Após assinatura (via webhook ou polling), redirecionar
    onComplete(); // -> vai para página de confirmação
  } catch (error) {
    console.error("Erro ao criar assinatura:", error);
  } finally {
    setLoading(false);
  }
};
```

---

### 4. AWS S3 - Armazenamento de Documentos

**Objetivo:** Armazenar documentos enviados pelos investidores

**Endpoint necessário:**

```javascript
// Upload (via presigned URL é mais seguro)
GET /api/documents/upload-url
Query: { fileName, fileType }
Response: {
  "uploadUrl": "https://s3.amazonaws.com/...",
  "documentId": "uuid",
  "expiresIn": 3600
}

// Listar documentos
GET /api/documents
Response: {
  "documents": [
    {
      "id": "uuid",
      "name": "documento.pdf",
      "type": "contract",
      "uploadedAt": "2025-10-17T14:32:00Z",
      "size": 2457600,
      "status": "approved",
      "downloadUrl": "https://s3.amazonaws.com/..."
    }
  ]
}

// Download
GET /api/documents/:id/download
Response: Redirect to presigned S3 URL
```

**Frontend já implementado:**

- ✅ `/components/FileUpload.tsx` - Upload drag & drop
- ✅ `/components/pages/Documents.tsx` - Lista de documentos
- ✅ Step 6 da subscrição - Upload de documentos

---

### 5. CEP Auto-complete (ViaCEP ou similar)

**Objetivo:** Preencher endereço automaticamente a partir do CEP

**Endpoint externo:** https://viacep.com.br/ws/{cep}/json/

**Frontend já implementado:**

- ✅ Step 2 da subscrição
- ✅ Botão "Buscar" ao lado do campo CEP
- ✅ Mock de preenchimento automático

**Como integrar:**

```typescript
const handleZipCodeSearch = async () => {
  try {
    const cep = formData.zipCode.replace(/\D/g, "");
    const response = await fetch(
      `https://viacep.com.br/ws/${cep}/json/`,
    );
    const data = await response.json();

    if (!data.erro) {
      setFormData({
        ...formData,
        street: data.logradouro,
        neighborhood: data.bairro,
        city: data.localidade,
        state: data.uf,
      });
    }
  } catch (error) {
    console.error("Erro ao buscar CEP:", error);
  }
};
```

---

## 📊 Database Schema Sugerido

### Users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  cognito_sub VARCHAR(255) UNIQUE,
  full_name VARCHAR(255),
  cpf_cnpj VARCHAR(18),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Subscriptions

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  protocol_number VARCHAR(50) UNIQUE,
  status VARCHAR(50), -- draft, pending, approved, rejected, signed
  step_completed INTEGER DEFAULT 0,

  -- Personal Data (Step 1)
  full_name VARCHAR(255),
  birth_date DATE,
  nationality VARCHAR(100),
  document_type VARCHAR(50),
  document_number VARCHAR(50),

  -- Address (Step 2)
  zip_code VARCHAR(10),
  street VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(2),

  -- Compliance (Step 3)
  is_pep BOOLEAN,
  pep_relation TEXT,
  has_sanctions BOOLEAN,
  funds_origin VARCHAR(100),

  -- FATCA/CRS (Step 4)
  tax_classification VARCHAR(100),
  tin VARCHAR(50),

  -- Terms (Step 5)
  terms_accepted BOOLEAN,
  terms_accepted_at TIMESTAMP,

  -- Signature (Step 8)
  signature_id VARCHAR(255),
  signed_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Documents

```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  subscription_id UUID REFERENCES subscriptions(id),
  name VARCHAR(255),
  type VARCHAR(50), -- contract, report, receipt, tax, identity, proof_of_address
  s3_key VARCHAR(500),
  size BIGINT,
  mime_type VARCHAR(100),
  status VARCHAR(50), -- pending, approved, rejected
  uploaded_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔐 Segurança

### Autenticação

- ✅ JWT tokens com expiração
- ✅ Refresh tokens para sessões longas
- ✅ HTTPS obrigatório em produção
- ✅ Rate limiting nos endpoints de auth

### Upload de Arquivos

- ✅ Validação de tipo de arquivo (whitelist)
- ✅ Limite de tamanho (10MB recomendado)
- ✅ Scan antivírus (ClamAV ou similar)
- ✅ Presigned URLs com expiração curta
- ✅ Bucket S3 privado (não público)

### Dados Sensíveis

- ✅ Criptografia em repouso (S3, RDS)
- ✅ Criptografia em trânsito (TLS 1.3)
- ✅ Logs de auditoria (quem acessou o quê, quando)
- ✅ LGPD compliance (direito ao esquecimento, etc.)

---

## 📝 Próximos Passos

### Backend Development

1. [ ] Configurar AWS Cognito user pool
2. [ ] Implementar endpoints de autenticação
3. [ ] Configurar S3 bucket para documentos
4. [ ] Integrar DropboxSign API
5. [ ] Criar database schema
6. [ ] Implementar endpoints de subscrição (CRUD)
7. [ ] Configurar webhooks do DropboxSign
8. [ ] Implementar FDF integration (se disponível)
9. [ ] Setup de logs e monitoring

### DevOps

1. [ ] CI/CD pipeline
2. [ ] Staging e Production environments
3. [ ] Backup automático do database
4. [ ] Monitoring (CloudWatch, Datadog, etc.)
5. [ ] SSL/TLS certificates

### Compliance & Legal

1. [ ] Revisão de termos de uso
2. [ ] Política de privacidade LGPD
3. [ ] Auditoria de segurança
4. [ ] Penetration testing

---

## 📞 Suporte

Para dúvidas sobre as integrações:

- Email: dev@netzasset.com
- Documentação DropboxSign: https://developers.hellosign.com/
- Documentação AWS Cognito: https://docs.aws.amazon.com/cognito/
- Documentação AWS S3: https://docs.aws.amazon.com/s3/