# Fluxo do Investidor - Netz Asset Offshore Portal

## Visão Geral

O portal implementa um fluxo completo de onboarding e gerenciamento de subscrições com controle de acesso baseado em status, integrado com AWS Cognito para autenticação.

## Estados do Investidor

1. **New (Novo)** - Primeiro acesso, sem subscrições
2. **Draft (Rascunho)** - Subscrição iniciada mas não finalizada
3. **Pending (Em Análise)** - Subscrição enviada, aguardando aprovação
4. **Approved (Aprovado)** - Subscrição aprovada, acesso total ao portal
5. **Rejected (Recusado)** - Subscrição recusada

## Fluxo Completo

### 1. Landing Page

- **Acesso**: Usuários não autenticados
- **Design**: Foto de fundo em tela cheia com card de login flutuante
- **Ações**:
  - Sign in (usuários existentes)
  - Create an account (novos usuários - redireciona para Cognito)

### 2. Signup/Login com AWS Cognito

- **Signup**:
  - Usuário clica "Create an account"
  - Cognito gerencia criação de conta
  - **Importante**: Usuário recebe email de confirmação
  - Após confirmar email, pode fazer login
- **Login**:
  - Card simples com email (estilo Cognito)
  - Botão "Next" para autenticação
  - Link "Create an account" para novos usuários
- **Primeiro Login**:
  - Após autenticação bem-sucedida
  - Sistema verifica se usuário tem subscrições
  - Se não tiver → Redireciona para seleção de tipo de investidor

### 3. Seleção de Tipo de Investidor (Novos Usuários)

- **Página dedicada** para escolher:
  - 🧑 **Pessoa Física**
  - 🏢 **Pessoa Jurídica**
- **Design**: Dois cards grandes lado a lado
- **Informações**: Lista de documentos necessários para cada tipo
- **Aviso**: Tempo estimado (15-20 min) e processo de análise (2-3 semanas)
- Após escolha → Redireciona para formulário de subscrição

### 4. Formulário de Subscrição (7 Passos)

#### Para TODOS os investidores (PF e PJ):

1. **Informações Básicas** (Passos 1-3 unificados)
   - Dados pessoais/empresariais
   - Endereço
   - Informações de investimento

2. **Compliance** (Passos 4-6 unificados)
   - PEP (Pessoa Exposta Politicamente)
   - FATCA/CRS (Residência fiscal)
   - AML (Anti-Money Laundering)

3. **Upload de Documentos** (Passo 7)
   - RG/CNH/Passaporte (PF)
   - Contrato Social/CNPJ (PJ)
   - Comprovante de residência

4. **Revisão dos Dados** (Passo 8)
   - Confirmação de todas as informações
   - Possibilidade de editar cada seção

5. **Assinatura Eletrônica** (Passo 9 - Final)
   - Assinatura digital embedded
   - Aceite de termos
   - Visualização de documentos que serão assinados

#### Funcionalidades Especiais:

- **Botão "Salvar Progresso"**: Aparece nos passos 1-8
  - Salva o estado atual como "draft"
  - Permite retornar depois para continuar
  - Apenas UMA subscrição draft por usuário
  - Atualiza o draft existente se houver

### 5. Confirmação

- Mostra protocolo da subscrição
- Data/hora de envio
- Status: "Em Análise"
- Próximos passos
- Redireciona para **Subscription Status** após 3 segundos

### 6. Subscription Status (Página de Acompanhamento)

#### Status: Draft (Rascunho)

- Mensagem: "Subscrição em Rascunho"
- Ação: "Continuar Subscrição"
- Volta para o formulário no passo salvo

#### Status: Pending (Em Análise)

- Mensagem: "Subscrição em Análise"
- Timeline visual:
  - ✓ Subscrição enviada
  - ⏱ Análise e verificação (em andamento)
  - ⏱ Confirmação por e-mail (aguardando)
- **Aviso importante**:
  > "O processo de verificação e compliance pelo administrador do fundo normalmente leva de **2 a 3 semanas**. Você receberá uma confirmação por e-mail assim que sua subscrição for aprovada."
- Ações disponíveis:
  - Falar com Suporte
  - Ver detalhes da subscrição

#### Status: Approved (Aprovado)

- Mensagem: "Subscrição Aprovada - Parabéns!"
- Ação: "Acessar Dashboard"
- Libera acesso completo ao portal

#### Status: Rejected (Recusado)

- Mensagem: "Subscrição Recusada"
- Ações:
  - Falar com Suporte
  - Nova Subscrição

### 7. Dashboard (Apenas para Approved)

- **Controle de Acesso**: Só acessível com status "approved"
- Investimento total
- Número de subscrições ativas
- Documentos
- Rentabilidade
- Acesso a:
  - Documentos
  - Perfil
  - Suporte
  - Nova Subscrição (adicional)

## Controle de Acesso

### Páginas Públicas (sem autenticação):

- Landing Page
- Login
- Forgot Password
- Reset Password

### Páginas com Autenticação Básica:

- Subscription (formulário)
- Subscription Status
- Confirmation
- Support (limitado)

### Páginas Restritas (apenas "approved"):

- Dashboard
- Documents (completo)
- Profile (completo)
- Nova Subscrição Adicional

## Funcionalidades do Backend

### Salvamento Automático de Draft:

- Quando usuário clica "Salvar Progresso"
- Status: "draft"
- Armazena:
  - Passo atual (currentStep)
  - Tipo de investidor (investorType)
  - Todos os campos preenchidos (formData)
- Atualiza draft existente se houver

### Submissão Final:

- Quando usuário finaliza e assina
- Status muda de "draft" → "pending"
- Armazena:
  - Assinatura eletrônica
  - Data/hora de assinatura (signedAt)
  - Todos os dados completos

### Atualização de Status (Admin):

- "pending" → "approved" (aprovação manual)
- "pending" → "rejected" (recusa manual)
- Gatilhos:
  - Email de notificação ao investidor
  - Atualização de acesso no portal

## Fluxograma Simplificado

```
Landing Page
    ↓
Signup → Formulário Subscrição
    ↓
[Salvar Progresso] → Draft Status
    ↓
[Continuar Depois] → Retorna ao Formulário
    ↓
[Finalizar] → Pending Status → Aguarda 2-3 semanas
    ↓
[Admin Aprova] → Approved Status
    ↓
Dashboard + Acesso Completo
```

## Mensagens Importantes ao Usuário

### No Status "Pending":

1. **Tempo de Processamento**: 2-3 semanas
2. **Notificação**: Por e-mail quando aprovado
3. **Verificações**: Compliance, PEP, AML, FATCA
4. **Suporte**: Disponível para dúvidas

### No Status "Draft":

1. **Progresso Salvo**: Dados não serão perdidos
2. **Continuar Depois**: Link para retomar
3. **Prazo**: Sem prazo para finalizar

### No Status "Approved":

1. **Acesso Liberado**: Dashboard e todas funcionalidades
2. **Bem-vindo**: Mensagem de congratulações
3. **Próximos Passos**: Instruções de uso do portal

## Integrações Futuras

### Com AWS Cognito:

- Substituir `userId` mockado por userId real do Cognito
- Implementar fluxo de signup completo
- Gerenciar sessões e tokens

### Com Sistema de Email:

- Envio automático quando status muda
- Templates para cada status
- Notificações de ações necessárias

### Com Admin Panel:

- Dashboard administrativo para aprovar/rejeitar subscrições
- Visualização de documentos enviados
- Histórico de alterações

### Com Assinatura Eletrônica:

- Integração com DropboxSign/DocuSign
- Aplicação de assinatura em coordenadas específicas do PDF
- Certificação digital

## Segurança

- ✅ Controle de acesso baseado em status
- ✅ Dados sensíveis armazenados no backend
- ✅ Documentos em storage privado
- ✅ Signed URLs com expiração
- ✅ Validação de permissões em cada rota
- ✅ Logs detalhados de todas ações

## Notas de Desenvolvimento

1. **userId Mock**: Atualmente usando "user_demo_001" - substituir por Cognito
2. **Email**: Implementar sistema de notificações por email
3. **Admin**: Criar interface administrativa para gerenciar subscrições
4. **Documentos**: Implementar upload real de arquivos
5. **Assinatura**: Integrar com serviço de assinatura eletrônica