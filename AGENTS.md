# AGENTS.md — Guia Único para o Repositório

Este documento consolida as instruções de trabalho para o repositório atual, com foco exclusivo na arquitetura e nos fluxos em AWS. Não há referências nem dependências do backend antigo.

## Visão Geral

- Aplicação React + TypeScript (Vite) servindo o Portal do Investidor (frontend).
- Backend em AWS: API Gateway (HTTP API) integrado a Lambda (Node.js 20) que expõe as rotas de negócio.
- Armazenamento em AWS: S3 (uploads, templates, subscriptions), DynamoDB (KV store), Secrets Manager (credenciais de integrações), Cognito (autenticação OIDC/Hosted UI).
- Geração e preenchimento de PDFs localmente via scripts Node (pdf-lib) e integração de assinatura eletrônica via Dropbox Sign.

## Arquitetura AWS

- API Gateway HTTP API → Lambda único que roteia tudo em `backend/handler.ts` e `backend/routes.ts`.
- S3 Buckets: uploads, templates e subscriptions (privados, criptografia gerenciada, sem acesso público).
- DynamoDB: tabela Key-Value para dados de formulários, snapshots, documentos, tickets, etc.
- Cognito: User Pool + App Client (SPA) com Hosted UI para OIDC; o frontend injeta o `id_token` em chamadas à API.
- Secrets Manager: secret com credenciais do Dropbox Sign (apiKey, clientId, accountId, appSecret opcional, webhookToken opcional).

Arquivos relevantes:
- `infra/lib/app-stack.ts:1` — Stack CDK com API, Lambda, S3, DynamoDB, Cognito e Secrets.
- `backend/handler.ts:1` — Entrada do Lambda que delega para o roteador.
- `backend/routes.ts:1` — Implementação das rotas/fluxos.
- `backend/kv-store.ts:1` — Wrapper KV em DynamoDB.

Outputs úteis do CDK (variam por ambiente):
- ApiUrl, UploadsBucketName, TemplatesBucketName, SubscriptionsBucketName, KVTableName,
  UserPoolId, UserPoolClientId, DropboxSignSecretArn.

## Execução Local (Frontend)

Pré-requisitos:
- Node.js 20+
- npm

Passos:
1) `npm install`
2) Copie variáveis: `cp .env.example .env` e ajuste conforme seu ambiente.
3) `npm run dev` (Vite levanta em `http://localhost:3003`).

Arquivos e utilitários de auth e API:
- `utils/aws/init.ts:1` — Inicializa Cognito e API base a partir do `.env`.
- `utils/aws/cognito.ts:1` — Configuração Amplify Auth (Hosted UI opcional).
- `utils/aws/api-client.ts:1` — Cliente HTTP básico que anexa `Authorization: Bearer <id_token>`.
- `components/AwsAuthBridge.tsx:1` — Aplica `VITE_API_BASE_URL` ao cliente de API.
- `components/OidcBridge.tsx:1` — Expõe `id_token` do OIDC para o cliente de API e aciona redirect quando necessário.

## Variáveis de Ambiente (Frontend)

Edite `/.env` usando `/.env.example` como base. Chaves principais:

- API
  - `VITE_API_BASE_URL` (ou `VITE_API_URL`): Base da API HTTP (ex.: output `ApiUrl`).

- Cognito
  - `VITE_COGNITO_REGION` (ou `VITE_AWS_COGNITO_REGION`)
  - `VITE_COGNITO_USER_POOL_ID` (ou `VITE_AWS_COGNITO_USER_POOL_ID`)
  - `VITE_COGNITO_USER_POOL_CLIENT_ID` (ou `VITE_AWS_COGNITO_CLIENT_ID`)
  - `VITE_COGNITO_DOMAIN` (ou `VITE_AWS_COGNITO_DOMAIN`) — somente host, sem protocolo.
  - `VITE_COGNITO_REDIRECT_SIGNIN` (opcional; padrão é `origin + /callback`)
  - `VITE_COGNITO_REDIRECT_SIGNOUT` (opcional; padrão é `origin`)
  - `VITE_COGNITO_RESPONSE_TYPE` (padrão `code`)
  - `VITE_COGNITO_REDIRECT_PATH` (padrão `/callback`)
  - `VITE_COGNITO_SCOPES` (padrão `openid email phone profile`)

- Uploads (S3)
  - `VITE_USE_AWS_UPLOAD=true`
  - `VITE_UPLOADS_BUCKET` (opcional, só informativo no FE)
  - `VITE_TEMPLATES_BUCKET` (opcional, só informativo no FE)

## Deploy de Infra (AWS CDK)

Pré-requisitos:
- AWS CLI configurado com perfil/credenciais no target account/region.
- Node.js 20+.

Passos:
- `cd infra && npm install`
- Bootstrap (primeira vez na conta/região): `npx cdk bootstrap`
- Deploy: `npx cdk deploy` (ou use `deploy-cdk.bat:1`).

Pós-deploy:
- Anote os outputs: `ApiUrl`, `UserPoolId`, `UserPoolClientId`, buckets e tabela.
- Crie/atualize o secret no Secrets Manager (nome lógico: `netz-investor-portal/dropbox-sign`) com JSON:
  `{ "apiKey": "...", "clientId": "...", "accountId": "...", "appSecret": "(opcional)", "webhookToken": "(opcional)" }`.

Recomendações de segurança:
- Restrinja CORS em produção em `infra/lib/app-stack.ts:63` (permitir apenas o domínio do frontend).
- Não commitar segredos; use Secrets Manager.

## Endpoints do Backend (Resumo)

As rotas são atendidas pelo Lambda em `backend/routes.ts:1`. Alguns exemplos presentes no código:
- Saúde e utilidades
  - `GET /healthz`, `GET /health`, `GET /version`
  - `GET /auth-check` — valida `id_token` Cognito quando `AUTH_OPTIONAL` estiver desativado.
- S3 Presign
  - `POST /s3/presign` — gera URL assinada (PUT/GET) para chave S3; utilizado em `utils/upload.ts:1`.
- Dropbox Sign (credenciais/config)
  - `GET /signatures/client-id`
  - `GET /signatures/account-id`
  - `POST /webhooks/dropbox-sign` (ou variações) — recepção do webhook.
- Subscriptions (exemplos migrados parcialis)
  - `POST /subscriptions` — criar/atualizar
  - `GET /subscriptions/:id` — obter por id
  - `GET /users/:userId/subscriptions` — listar por usuário
  - `POST /subscriptions/:id/snapshot` — salvar snapshot do formulário
- Support tickets (exemplo)
  - `POST /support/tickets`
  - `GET /users/:userId/tickets`
  - `GET /support/tickets/:ticketId`

Observações:
- Há lógica de autenticação via Cognito JWT (`aws-jwt-verify`) com opção `AUTH_OPTIONAL` (env do Lambda) para habilitar/relaxar verificação.
- Alguns caminhos aceitam prefixos (ex.: `/make-server-.../`) dependendo de mapeamento no API Gateway; verifique o `ApiUrl` real do seu stage.

## Integração Dropbox Sign

- SDK: `@dropbox/sign` já incluso e inicializado em runtime com `apiKey` do Secrets Manager.
- Webhook: endpoint no Lambda processa `multipart/form-data` e/ou `form-urlencoded`, valida e persiste resultados/arquivos em S3 e KV quando aplicável.
- Configurar callback no painel do Dropbox Sign usando a URL do `ApiUrl` + caminho do webhook (use os scripts PowerShell de teste abaixo para descobrir o path exato no seu stage).

Scripts de auxílio (PowerShell):
- `test-proxy-routes.ps1:1` — Exercita paths comuns e sugere a URL que responde 200.
- `find-webhook-path.ps1:1` — Tenta várias variações de path e aponta a que responde ok.
- `test-dropbox-webhook.ps1:1` — Envia payloads de teste no formato esperado (JSON e `x-www-form-urlencoded`).

## Upload de Arquivos (Frontend via S3)

- Função utilitária em `utils/upload.ts:1` — `uploadViaAwsS3(file, { userId, subscriptionId })`:
  - Solicita presign `PUT` → envia `File` para S3 → solicita presign `GET` de download para preview.
  - Requer que o cliente de API esteja configurado com base URL e token (ver seção de Execução Local).

## PDFs — Inspeção, Mapeamento e Preenchimento Local

- Inspecionar campos de formularios dos PDFs e gerar índice:
  - `npm run inspect:templates`
  - Saída em `public/templates/_fields` (inclui `index.json` e `*.fields.json`).
- Gerar mapeamento automático (heurístico) para `ui → campos PDF`:
  - `node scripts/generate-auto-mapping.mjs`
  - Gera `public/templates/_fields/mapping.auto.json`.
- Preencher PDFs com payload de exemplo:
  - `node scripts/fill-pdfs.mjs [caminho opcional para scripts/sample-payload.json]`
  - Saída em `public/generated` (`FATCA_CRS_filled.pdf`, `KYC_Questionnaire_filled.pdf`, `Subscription_Package_filled.pdf`, `SOW_filled.pdf`).
- Inspecionar valores preenchidos:
  - `npm run inspect:values` ou `node scripts/inspect-pdf-values.mjs <path.pdf>`
  - Gera `__inspect.values.json` próximo ao PDF analisado.

Arquivos úteis:
- `scripts/inspect-pdf-fields.mjs:1`
- `scripts/generate-auto-mapping.mjs:1`
- `scripts/fill-pdfs.mjs:1`
- `scripts/inspect-pdf-values.mjs:1`
- `public/templates/_fields/Source_of_Funds_and_Wealth_Form.overlay.json:1` — sobreposições de texto (PDF sem AcroForm).

## Estrutura de Pastas (resumo)

- `components/` — UI (ShadCN + custom), páginas e auxiliares.
- `utils/aws/` — Cognito, cliente de API e inicialização.
- `backend/` — Lambda handler, rotas e KV (DynamoDB).
- `infra/` — Projeto CDK da infraestrutura AWS (TypeScript).
- `public/templates/` — PDFs de templates e metadados (`_fields`).
- `scripts/` — Ferramentas Node para inspeção/mapeamento/preenchimento de PDFs e utilitários locais.

## Padrões de Código e UI

- TypeScript, React 18, Vite.
- Lint: `npm run lint` (config em `eslint.config.js:1`).
- CSS/Tailwind: estilos globais em `styles/globals.css:1`; seguir diretrizes de tipografia, bordas e hierarquia de cores descritas em `Guidelines.md:1`.
- Componentização: preferir componentes da pasta `components/ui/` (ShadCN) e os customizados (`ActionCard`, `InfoCard`, etc.).

Princípios UI (resumo de Guidelines):
- Bordas discretas, foco/hover definidos, paleta azul institucional.
- Tipografia Inter (sem ajustar tamanhos/pesos fora do padrão, salvo exceções).
- Layout com espaçamentos consistentes (`gap-6`) e responsividade.

## CI/CD (Resumo)

- Existe documentação auxiliar para GitLab (setup, variáveis, fluxo de branches e pipeline). Adeque às necessidades do seu provedor de CI/CD.
- Antes de publicar, verifique `.gitignore`, não commit de `.env` e execução local ok.

## Boas Práticas e Notas

- Não versionar segredos; use AWS Secrets Manager para credenciais de integrações.
- Em produção, restrinja CORS no API Gateway e ative HTTPS estrito no frontend.
- Ajuste as políticas IAM do Lambda conforme a superfície de operações em S3/DynamoDB.
- Para novas rotas: implemente em `backend/routes.ts:1`, exponha via API Gateway (rota catch-all já está configurada) e documente retornos JSON consistentes.
- Para novas integrações: centralize credenciais no Secrets Manager e injete via env no Lambda.

## Scripts e Comandos (referência rápida)

- Dev server: `npm run dev` (porta 3003)
- Lint: `npm run lint`
- Inspeção de templates: `npm run inspect:templates`
- Geração de auto-mapeamento: `node scripts/generate-auto-mapping.mjs`
- Preenchimento de PDFs: `node scripts/fill-pdfs.mjs`
- Inspeção de valores: `npm run inspect:values`
- Deploy Infra: em `infra/` ⇒ `npx cdk deploy` (ou `deploy-cdk.bat`)

— Fim —

