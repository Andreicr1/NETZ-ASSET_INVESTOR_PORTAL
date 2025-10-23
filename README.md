# Investor Portal

Modern React + TypeScript application for investor onboarding, subscription flows, and document management. The frontend runs on Vite and communicates with an AWS-native backend (API Gateway HTTP API + Lambda). Storage relies on S3 for files and DynamoDB for structured data, with Cognito providing authentication.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, ShadCN UI primitives, custom hooks.
- **Backend:** AWS Lambda (Node 20) behind API Gateway HTTP API.
- **Identity:** Amazon Cognito (Hosted UI / OIDC).
- **Storage:** Amazon S3 (uploads, templates, generated files) and DynamoDB (key-value store).
- **Secrets:** AWS Secrets Manager (Dropbox Sign credentials).
- **PDF tooling:** `pdf-lib` scripts for inspection and filling.
- **Signatures:** Dropbox Sign embedded signing with webhook processing.

## Getting Started

```bash
npm install
cp .env.example .env   # update with your environment
npm run dev            # http://localhost:3003
```

The helper `utils/aws/init.ts` reads environment variables and wires the API client and Cognito. `components/OidcBridge.tsx` ensures the Cognito ID token is forwarded to API calls.

## Environment Variables

| Key | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL from the API Gateway deployment |
| `VITE_COGNITO_REGION` | Cognito region |
| `VITE_COGNITO_USER_POOL_ID` | Cognito user pool ID |
| `VITE_COGNITO_USER_POOL_CLIENT_ID` | Cognito app client ID |
| `VITE_COGNITO_DOMAIN` | Hosted UI domain (without protocol) |
| `VITE_COGNITO_REDIRECT_SIGNIN` / `VITE_COGNITO_REDIRECT_SIGNOUT` | Optional overrides for redirect URIs |
| `VITE_COGNITO_SCOPES` | Scopes for Hosted UI (default `openid email phone profile`) |
| `VITE_UPLOADS_BUCKET` / `VITE_TEMPLATES_BUCKET` | Optional labels for FE display |
| `VITE_DROPBOX_SIGN_CLIENT_ID` | Dropbox Sign client ID for embedded signing |

## Backend Layout

`backend/handler.ts` wires the Lambda entry point to `backend/routes.ts`, which still provides all business endpoints. Key routes:

- `GET /healthz`, `/health`, `/version` ? diagnostics
- `POST /s3/presign` ? presigned PUT/GET URLs for S3
- Subscription flow (`/subscriptions`, `/users/:id/subscriptions`, snapshots)
- Dropbox Sign helpers (`/signatures/...`, `/webhooks/dropbox-sign`)
- Support tickets (`/support/tickets`, `/users/:id/tickets`)

> **Note:** The handler keeps the Supabase migration logic but now runs fully on AWS infrastructure.

## Frontend Highlights

- `hooks/use-app-flow.ts` centralises the application state machine (loading, subscription steps, authenticated shell).
- `App.tsx` renders a trimmed layout that branches to:
  - Subscription wizard (`SubscriptionExtended`)
  - Status screens (`SubscriptionStatus`, `Waiting`, `Confirmation`)
  - Authenticated shell (`Sidebar`, `Header`, `Dashboard`, `Documents`, `Profile`, `Support`).
- Dropbox Sign embedding (`components/DropboxSignEmbed.tsx`) now uses guarded hooks and a shared API helper.
- Legacy Figma dumps and duplicated Supabase shims were removed.

## Scripts

Only the active tooling remains:

- `npm run lint` ? ESLint (flat config)
- `npm run build` ? TypeScript check + Vite build
- `npm run inspect:templates` ? inspect PDF form fields
- `npm run inspect:values` ? inspect filled PDF values

Legacy Supabase upload scripts were deleted to avoid confusion.

## Deployment Notes

1. Deploy the CDK stack under `infra/` (`npm install`, `npx cdk deploy`).
2. Capture outputs for API URL, Cognito IDs, S3 buckets, DynamoDB table, and Secrets Manager ARN.
3. Store Dropbox Sign credentials in Secrets Manager using the provided JSON structure.
4. Update `.env` and redeploy the frontend.

## Outstanding Items / Follow-up Ideas

- `backend/routes.ts` remains monolithic; consider future modularisation (per-domain router, validation with zod).
- Several UI strings still carry legacy Portuguese text without consistent translation; decide on localisation strategy.
- Lint warnings remain for deliberate empty `try/catch` blocks (Dropbox Sign helpers) and hook dependency trade-offs; revisit once the backend is modularised.

---

Need help? Check `GUIDELINES.md` for UI conventions or ping the team.


## Templates (S3)

- Os PDFs e JSON de mapping vivem no bucket configurado em `TEMPLATES_BUCKET`. Execute `node scripts/templates-sync.mjs` com `AWS_REGION`, `TEMPLATES_BUCKET` e, opcionalmente, `TEMPLATES_SOURCE_DIR` (padrão `templates-source/`) para publicar arquivos a partir de uma pasta local.
- O endpoint `GET /templates/manifest` deve referenciar `templates/_manifest.json` e listar `templateKey`, `fieldsKey`, `downloadFileName`, `dropboxTemplateId` e `dropboxSignerRole`.
- O frontend consome esse manifesto ao carregar e usa `POST /subscriptions/:id/fill` para gerar o pacote preenchido diretamente no bucket de subscriptions.