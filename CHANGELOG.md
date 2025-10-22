# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [Não Lançado]

### Em Desenvolvimento
- Integração com AWS Cognito para autenticação
- Testes automatizados
- Logs e monitoramento
- Sistema de notificações por email

---

## [1.0.0] - 2025-01-18

### 🎉 Lançamento Inicial

#### ✨ Funcionalidades

**Autenticação e Usuários**
- Sistema de login com email e senha
- Recuperação de senha
- Redefinição de senha
- Gestão de estados do investidor (new, draft, pending, approved, rejected)
- Redirecionamento inteligente baseado no status do usuário

**Subscrição de Cotas**
- Formulário multi-step de 7 etapas
- Seleção de tipo de investidor (Pessoa Física / Pessoa Jurídica)
- Validação de dados em tempo real
- Busca automática de CEP via ViaCEP
- Upload de documentos com drag & drop
- Validação de tipos de arquivo e tamanho
- Auto-save de rascunhos
- Sistema de compliance (PEP/AML/FATCA)

**Dashboard do Investidor**
- Visão geral de investimentos
- Resumo financeiro em USD
- Histórico de subscrições
- Acesso rápido a documentos
- Navegação rápida para ações comuns

**Documentos**
- Listagem de documentos disponíveis
- Visualização de documentos
- Download de documentos
- Integração com DropboxSign para assinaturas eletrônicas
- Assinatura embedded (dentro da plataforma)
- Monitoramento de status de assinatura

**Perfil do Investidor**
- Visualização de dados pessoais
- Edição de informações
- Histórico de atividades
- Gestão de documentos

**Suporte**
- Sistema de tickets
- Chat ao vivo (preparado para integração)
- FAQ integrado
- Formulário de contato

**Páginas de Sistema**
- Confirmação de ações
- Página de espera (status pending)
- Erro 404 (página não encontrada)
- Erro 500 (erro interno)
- Landing page
- Página de exemplo de assinatura

#### 🎨 Design System

**Paleta de Cores**
- Azul Netz (#0f3c6e, #154a84, #1E3A5F)
- Hierarquia de fundos (#FAFBFC, #F5F7FA, #EDF1F5)
- Sistema de bordas (#E5E9EF, #D1D9E3)
- Cores de status (verde, vermelho, laranja)

**Tipografia**
- Fonte Inter (Google Fonts)
- Hierarquia completa (H1-H4, P, Label)
- Tamanhos e pesos definidos
- Line-heights otimizados

**Componentes**
- InfoCard (métricas e KPIs)
- ActionCard (ações rápidas)
- FormContainer (formulários)
- StepIndicator (progresso multi-step)
- FileUpload (upload de arquivos)
- Header responsivo
- Sidebar com off-canvas em mobile
- Footer
- Modal
- Toast notifications
- Loading states
- Skeleton screens

#### 🔧 Integrações

**Backend (Supabase)**
- Supabase Edge Functions
- Servidor Hono para API REST
- KV Store para dados chave-valor
- Autenticação (preparado para AWS Cognito)
- Storage para documentos

**DropboxSign**
- API de assinatura eletrônica
- Criação de documentos para assinatura
- Assinatura embedded
- Webhooks para eventos de assinatura
- Monitoramento de status

**ViaCEP**
- Busca automática de endereço por CEP brasileiro
- Preenchimento automático de campos

**FDF (Preparado)**
- Preenchimento automático de PDFs
- Geração de documentos

#### 📱 Responsividade

- Layout mobile-first
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Sidebar off-canvas em mobile
- Grids responsivos
- Tabelas com scroll horizontal em mobile
- Otimização de padding e espaçamentos

#### ♿ Acessibilidade

- Labels em todos os inputs
- Foco visível em elementos interativos
- Contraste mínimo WCAG AA
- Navegação por teclado
- Alt text em imagens
- Estrutura semântica HTML5

#### 🔒 Segurança

- SUPABASE_SERVICE_ROLE_KEY protegida (apenas backend)
- Validação de inputs no backend
- Sanitização de dados
- HTTPS obrigatório
- Autenticação JWT (preparado)

#### 📚 Documentação

- README.md completo
- Guidelines.md com diretrizes de design
- COMPONENT_LIBRARY.md com componentes ShadCN
- DROPBOX_SIGN_INTEGRATION.md
- SUPABASE_INTEGRATION.md
- INTEGRATION_GUIDE.md (AWS Cognito)
- FLUXO_INVESTIDOR.md
- Múltiplos guias de design e tipografia
- README_GITLAB.md (instruções de deploy)
- CONTRIBUTING.md (guia de contribuição)
- CHANGELOG.md (este arquivo)

#### 🗂️ Estrutura do Projeto

```
├── App.tsx (Componente principal com roteamento)
├── components/
│   ├── pages/ (12 páginas principais)
│   ├── ui/ (Componentes ShadCN)
│   ├── Componentes reutilizáveis
├── supabase/functions/server/ (Backend)
├── utils/ (Utilitários e helpers)
├── types/ (Definições TypeScript)
├── styles/ (CSS global)
├── imports/ (Assets importados do Figma)
└── Documentação (*.md)
```

#### 🌐 Idioma e Localização

- Todo o portal em português (Brasil)
- Valores monetários em USD
- Formatos de data brasileiros
- Validação de CPF/CNPJ

### 🐛 Correções de Bugs

- Nenhum bug conhecido no lançamento inicial

### 🚀 Melhorias de Performance

- Lazy loading de rotas
- Debounce em buscas e auto-saves
- Skeleton screens durante carregamento
- Cache de dados do Supabase

### 🔄 Mudanças Breaking

- Nenhuma (primeira versão)

### 🗑️ Removido

- Nada removido (primeira versão)

### 🔐 Segurança

- Implementação de autenticação segura
- Proteção de chaves API
- Validação de uploads
- Sanitização de inputs

---

## Como Ler Este Changelog

### Tipos de Mudanças

- **✨ Funcionalidades (Added)**: Novas funcionalidades
- **🔄 Mudanças (Changed)**: Alterações em funcionalidades existentes
- **🗑️ Removido (Removed)**: Funcionalidades removidas
- **🐛 Correções (Fixed)**: Correções de bugs
- **🔒 Segurança (Security)**: Correções de segurança
- **🚀 Performance (Performance)**: Melhorias de performance
- **📚 Documentação (Documentation)**: Mudanças na documentação

### Versionamento Semântico

Formato: `MAJOR.MINOR.PATCH`

- **MAJOR**: Mudanças incompatíveis na API
- **MINOR**: Novas funcionalidades compatíveis
- **PATCH**: Correções de bugs compatíveis

Exemplo:
- `1.0.0` → `1.1.0`: Nova funcionalidade
- `1.1.0` → `1.1.1`: Correção de bug
- `1.1.1` → `2.0.0`: Mudança breaking

---

## Links Úteis

- [Repositório GitLab](https://gitlab.com/seu-usuario/netz-asset-investor-portal)
- [Documentação](./README.md)
- [Guidelines](./guidelines/Guidelines.md)
- [Contribuindo](./CONTRIBUTING.md)

---

**Legenda:**
- 🎉 Lançamento
- ✨ Novo
- 🔄 Mudança
- 🐛 Correção
- 🗑️ Removido
- 🔒 Segurança
- 🚀 Performance
- 📚 Documentação
- 🎨 Design
- 🔧 Configuração
