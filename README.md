# 🏦 Portal do Investidor - Netz Asset Offshore

Portal digital completo e profissional para gerenciar subscrições de cotas no **Netz Private Credit Fund**.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-18.2-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178c6.svg)
![Tailwind](https://img.shields.io/badge/Tailwind-4.0-38bdf8.svg)

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Páginas Principais](#páginas-principais)
- [Integrações](#integrações)
- [Design System](#design-system)
- [Deployment](#deployment)
- [Contribuindo](#contribuindo)

---

## 🎯 Visão Geral

O **Portal do Investidor Netz Asset Offshore** é uma plataforma digital exclusiva para investidores gerenciarem suas subscrições no Netz Private Credit Fund. O portal oferece uma experiência completa, desde o cadastro inicial até o acompanhamento de investimentos.

### Características Principais

- ✅ **12 Páginas Completas**: Login, Dashboard, Formulário de Subscrição Multi-Step, Documentos, Perfil, Suporte e mais
- ✅ **Sistema de Estados**: Fluxo completo do investidor (new → draft → pending → approved/rejected)
- ✅ **Formulário Avançado**: 7 etapas com validação, auto-save e indicador de progresso
- ✅ **Integrações Robustas**: Supabase, DropboxSign, AWS Cognito, ViaCEP
- ✅ **Design Profissional**: Paleta corporativa, tipografia Inter, layout responsivo
- ✅ **Compliance**: PEP, AML, FATCA checks integrados

---

## 🚀 Funcionalidades

### Autenticação e Cadastro
- Login seguro com AWS Cognito
- Recuperação de senha
- Verificação de e-mail
- Redirecionamento inteligente baseado no status do investidor

### Formulário de Subscrição (7 Etapas)
1. **Tipo de Investidor**: Seleção entre Pessoa Física ou Jurídica
2. **Informações Pessoais/Empresariais**: Dados básicos do investidor
3. **Endereço**: Busca automática por CEP (ViaCEP)
4. **Documentação**: Upload drag & drop de documentos
5. **Informações Financeiras**: Valor de investimento, origem dos recursos
6. **Compliance**: Declarações PEP, AML, FATCA
7. **Revisão e Assinatura**: Preenchimento de PDF e assinatura via DropboxSign

### Dashboard do Investidor
- Resumo de investimentos
- Gráficos de performance (Recharts)
- Documentos para download
- Ações rápidas (Nova subscrição, Visualizar documentos, Contato)

### Gerenciamento de Documentos
- Visualização de todos os documentos
- Download de contratos e relatórios
- Upload de documentos adicionais
- Status de cada documento (Pendente, Aprovado, Rejeitado)

### Sistema de Suporte
- Formulário de contato
- FAQs
- Status de tickets
- Notificações por e-mail

---

## 🛠️ Tecnologias

### Frontend
- **React 18.2** - Framework UI
- **TypeScript 5.3** - Type safety
- **Vite 5.0** - Build tool
- **Tailwind CSS 4.0** - Styling
- **React Router 6** - Navegação
- **React Hook Form 7.55** - Formulários
- **Zod 3.22** - Validação de schemas

### Backend & Infraestrutura
- **Supabase** - Backend as a Service (Database, Auth, Storage)
- **AWS Cognito** - Gerenciamento de usuários e autenticação
- **Deno** - Runtime para Edge Functions

### Integrações Externas
- **DropboxSign (HelloSign)** - Assinatura eletrônica de documentos
- **FDF (PDF Form Data)** - Preenchimento automático de PDFs
- **ViaCEP** - Busca de endereços por CEP

### UI Components
- **Heroicons** - Ícones (24/outline)
- **Recharts** - Gráficos e visualizações
- **Sonner** - Toast notifications
- **ShadCN UI** - Biblioteca de componentes

---

## 📦 Instalação

### Pré-requisitos

- Node.js 20+ instalado
- npm ou yarn
- Conta no Supabase
- Conta no DropboxSign (opcional)
- Conta AWS (para Cognito - opcional)

### Passos

```bash
# 1. Clone o repositório
git clone https://gitlab.com/andreirachadel07/netz-asset-investor-portal.git
cd netz-asset-investor-portal

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas credenciais

# 4. Execute o projeto
npm run dev

# O portal estará disponível em http://localhost:3000
```

---

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Supabase (OBRIGATÓRIO)
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua-chave-publica
SUPABASE_SERVICE_ROLE_KEY=sua-chave-privada

# DropboxSign (OBRIGATÓRIO para assinaturas)
DROPBOX_SIGN_API_KEY=sua-api-key

# AWS Cognito (OPCIONAL)
AWS_COGNITO_USER_POOL_ID=us-east-1_XXXXXXXX
AWS_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
AWS_COGNITO_REGION=us-east-1
```

### Configuração do Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Execute as migrations em `supabase/migrations/`
3. Configure as políticas RLS (Row Level Security)
4. Crie os buckets de storage: `make-df2ec3d6-documents`, `make-df2ec3d6-signatures`

### Configuração do DropboxSign

1. Crie uma conta no [DropboxSign](https://www.hellosign.com/)
2. Obtenha a API Key em Settings → API
3. Configure os webhooks (opcional)

---

## 📁 Estrutura do Projeto

```
netz-asset-investor-portal/
├── components/              # Componentes React
│   ├── pages/              # Páginas completas
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Subscription.tsx
│   │   └── ...
│   ├── ui/                 # Componentes ShadCN
│   ├── ActionCard.tsx      # Card de ação
│   ├── InfoCard.tsx        # Card de informação
│   ├── Header.tsx          # Header do portal
│   ├── Sidebar.tsx         # Menu lateral
│   └── ...
├── supabase/
│   └── functions/
│       └── server/         # Edge Functions
│           ├── index.tsx   # Servidor Hono
│           └── kv_store.tsx # KV Store utilities
├── utils/
│   ├── supabase/
│   │   ├── client.tsx      # Cliente Supabase
│   │   └── info.tsx        # Informações do projeto
│   └── dropbox-sign.ts     # Integração DropboxSign
├── styles/
│   └── globals.css         # Estilos globais + tokens
├── types/
│   └── dropbox-sign.d.ts   # Type definitions
├── App.tsx                 # Componente principal
├── main.tsx                # Entry point
└── package.json
```

---

## 📄 Páginas Principais

### 1. Login (`/login`)
- Autenticação com e-mail/senha
- Link para recuperação de senha
- Redirecionamento baseado no status do usuário

### 2. Dashboard (`/dashboard`)
- Visão geral dos investimentos
- Gráficos de performance
- Ações rápidas
- **Acesso**: Apenas investidores aprovados

### 3. Nova Subscrição (`/subscription`)
- Formulário multi-step de 7 etapas
- Auto-save em drafts
- Indicador de progresso
- Validação por etapa

### 4. Documentos (`/documents`)
- Lista de todos os documentos
- Download de contratos
- Upload de documentos adicionais
- Status de aprovação

### 5. Perfil (`/profile`)
- Informações pessoais/empresariais
- Edição de dados
- Troca de senha
- Preferências

### 6. Suporte (`/support`)
- Formulário de contato
- FAQs
- Histórico de tickets

### 7. Página de Espera (`/waiting`)
- Exibida para status "pending"
- Informações sobre o processo de análise
- Tempo estimado: 2-3 semanas

### 8. Confirmação (`/confirmation`)
- Exibida após submissão do formulário
- Próximos passos
- Link para dashboard (se aprovado)

### 9-11. Erros (`/404`, `/500`)
- Páginas de erro personalizadas
- Link de retorno ao portal

### 12. Recuperação de Senha (`/forgot-password`, `/reset-password`)
- Fluxo completo de reset de senha

---

## 🔗 Integrações

### Supabase
```typescript
import { createClient } from './utils/supabase/client'

const supabase = createClient()
```

**Funcionalidades:**
- ✅ Autenticação de usuários
- ✅ Database (KV Store)
- ✅ Storage (documentos e assinaturas)
- ✅ Edge Functions (servidor backend)

### DropboxSign
```typescript
import { createSignatureRequest } from './utils/dropbox-sign'

await createSignatureRequest({
  signers: [{ name: 'João', email: 'joao@example.com' }],
  files: [pdfBuffer]
})
```

**Funcionalidades:**
- ✅ Criação de pedidos de assinatura
- ✅ Webhook para status updates
- ✅ Download de documentos assinados

### ViaCEP
```typescript
const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
const address = await response.json()
```

**Funcionalidades:**
- ✅ Busca automática de endereço por CEP
- ✅ Preenchimento automático de campos

---

## 🎨 Design System

### Paleta de Cores

```css
--netz-blue-dark: #1E3A5F;        /* Bordas fortes */
--netz-blue-sidebar: #0f3c6e;     /* Sidebar */
--netz-blue-button: #154a84;      /* Botões primários */
--netz-bg-primary: #FAFBFC;       /* Fundo principal */
--netz-text-primary: #1a2332;     /* Texto principal */
--netz-border-medium: #D1D9E3;    /* Bordas padrão */
```

### Tipografia

- **Fonte**: Inter (Google Fonts)
- **H1**: 36px, Bold (700)
- **H2**: 18px, Bold (700)
- **P**: 14px, Regular (400)

### Componentes

Todos os componentes seguem as diretrizes em `Guidelines.md`:
- Bordas sutis (1px)
- Border radius de 12px para cards
- Sombras leves (shadow-sm)
- Design limpo e minimalista

---

## 🚢 Deployment

### GitLab CI/CD

O projeto inclui pipeline configurado (`.gitlab-ci.yml`):

```yaml
stages:
  - test
  - build
  - deploy
```

**Stages:**
1. **Test**: Lint e security check
2. **Build**: Build de produção
3. **Deploy**: Deploy manual para staging/production

### Configuração GitLab

1. **Variables** (Settings → CI/CD → Variables):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Masked)
   - `DROPBOX_SIGN_API_KEY` (Masked)

2. **Protected Branches**:
   - Branch `main` protegida
   - Merge Requests obrigatórios

### Deploy Manual

```bash
# Build de produção
npm run build

# Preview local
npm run preview

# Deploy (configure seu comando)
# Exemplo: scp -r dist/* user@server:/var/www/portal
```

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Merge Request

### Guidelines de Código

- Siga o ESLint configurado
- Use TypeScript com tipos explícitos
- Siga as diretrizes de design em `Guidelines.md`
- Adicione testes quando possível
- Documente funções complexas

---

## 📚 Documentação Adicional

- [Guidelines.md](./Guidelines.md) - Diretrizes completas de design e desenvolvimento
- [FLUXO_INVESTIDOR.md](./FLUXO_INVESTIDOR.md) - Fluxo de estados do investidor
- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - Guia de integração AWS Cognito
- [SUPABASE_INTEGRATION.md](./SUPABASE_INTEGRATION.md) - Guia de integração Supabase
- [DROPBOX_SIGN_INTEGRATION.md](./DROPBOX_SIGN_INTEGRATION.md) - Guia de integração DropboxSign

---

## 📞 Suporte

Para suporte, entre em contato:

- **Email**: suporte@netzasset.com
- **Website**: https://netzasset.com
- **GitLab Issues**: https://gitlab.com/andreirachadel07/netz-asset-investor-portal/issues

---

## 📝 Licença

Este projeto é propriedade privada da **Netz Asset Offshore**.  
Todos os direitos reservados © 2025 Netz Asset Offshore.

---

## 🏆 Créditos

Desenvolvido com ❤️ para a Netz Asset Offshore.

**Tecnologias principais:**
- React + TypeScript
- Tailwind CSS 4.0
- Supabase
- Vite

---

**Versão**: 1.0.0  
**Última atualização**: Janeiro 2025
#   N E T Z - A S S E T _ I N V E S T O R _ P O R T A L  
 