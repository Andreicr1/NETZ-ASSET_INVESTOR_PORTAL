# Investor Portal

Production‑grade web application for managing investor onboarding, subscriptions and documents. The project ships a modern React + TypeScript frontend and an AWS‑native backend (API Gateway + Lambda) with secure storage and signing workflows.

## Overview

- Frontend: React 18, TypeScript, Vite, component library (ShadCN‑style components) and custom UI.
- Backend: AWS API Gateway (HTTP API) + Lambda (Node.js 20) implementing all routes in a single handler.
- Storage and state: Amazon S3 for files (uploads, templates, finalized subscriptions) and DynamoDB as a key‑value store.
- Authentication: Amazon Cognito (Hosted UI/OIDC). The frontend sends the Cognito ID token as `Authorization: Bearer` to the API.
- Secrets: AWS Secrets Manager for third‑party credentials (e.g., Dropbox Sign).
- PDFs: Local scripts to inspect fields, generate mappings, and fill PDFs using pdf‑lib.
- Signatures: Dropbox Sign integration driven by credentials in Secrets Manager and a webhook endpoint in the API.

## Architecture

- API Gateway HTTP API → Lambda (`backend/handler.ts`) → router (`backend/routes.ts`).
- S3 buckets: `uploads`, `templates`, and `subscriptions` (private, SSL enforced, versioned, no public access).
- DynamoDB KV table for subscriptions, snapshots, documents, tickets, and related metadata.
- Cognito User Pool + App Client (SPA). Hosted UI optional; the frontend injects the ID token into API calls.
- Secrets Manager entry for Dropbox Sign credentials (API key, Client ID, Account ID, optional app secret and webhook token).

Infrastructure as code is defined in `infra/lib/app-stack.ts` (AWS CDK, TypeScript). The stack outputs the API URL, bucket names, table name, user pool identifiers, and the the secrets ARN.

## Prerequisites

- Node.js 20+
- npm
- AWS account with credentials configured in your environment (AWS CLI)
- Dropbox Sign account (only if enabling signature flows)

## Quick Start (Local)

1) Install dependencies
```
npm install
```

2) Configure environment
```
cp .env.example .env
# Edit .env with your API base URL and Cognito values
```

3) Run the app
```
npm run dev
# available at http://localhost:3003
```

The frontend initializes the API client and Cognito configuration from the `.env` file via `utils/aws/init.ts`. When the Hosted UI is enabled, the OIDC bridge component attaches the current ID token to outgoing API requests.

## Environment Variables

Use `.env.example` as a reference. Key entries:

- API
  - `VITE_API_BASE_URL` (or `VITE_API_URL`): base URL of the HTTP API output by the CDK stack.

- Cognito
  - `VITE_COGNITO_REGION` (or `VITE_AWS_COGNITO_REGION`)
  - `VITE_COGNITO_USER_POOL_ID` (or `VITE_AWS_COGNITO_USER_POOL_ID`)
  - `VITE_COGNITO_USER_POOL_CLIENT_ID` (or `VITE_AWS_COGNITO_CLIENT_ID`)
  - `VITE_COGNITO_DOMAIN` (host only, no protocol)
  - `VITE_COGNITO_REDIRECT_SIGNIN`, `VITE_COGNITO_REDIRECT_SIGNOUT` (optional; sensible defaults)
  - `VITE_COGNITO_RESPONSE_TYPE` (default `code`)
  - `VITE_COGNITO_REDIRECT_PATH` (default `/callback`)
  - `VITE_COGNITO_SCOPES` (default `openid email phone profile`)

- Uploads (S3)
  - `VITE_USE_AWS_UPLOAD=true`
  - `VITE_UPLOADS_BUCKET`, `VITE_TEMPLATES_BUCKET` (optional, informational)

## Deploying Infrastructure (AWS CDK)

1) Bootstrap and deploy the stack
```
cd infra
npm install
npx cdk bootstrap
npx cdk deploy
```

2) Capture outputs

- API endpoint (ApiUrl)
- UserPoolId and UserPoolClientId
- UploadsBucketName, TemplatesBucketName, SubscriptionsBucketName
- KVTableName
- DropboxSignSecretArn

3) Configure Dropbox Sign credentials in Secrets Manager

Update the secret created by the stack (use the ARN output):
```
aws secretsmanager put-secret-value \
  --secret-id <YOUR_SECRET_ARN_OR_NAME> \
  --secret-string '{
    "apiKey": "<YOUR_API_KEY>",
    "clientId": "<YOUR_CLIENT_ID>",
    "accountId": "<YOUR_ACCOUNT_ID>",
    "appSecret": "<OPTIONAL_APP_SECRET>",
    "webhookToken": "<OPTIONAL_WEBHOOK_TOKEN>"
  }'
```

4) Set frontend environment

Populate `.env` with the API URL and Cognito values from the stack outputs and run `npm run dev`.

## Backend Endpoints (Representative)

Implemented in `backend/routes.ts` and served by the Lambda handler.

- Health and diagnostics
  - `GET /healthz`, `GET /health`, `GET /version`
  - `GET /auth-check` — verifies the Cognito ID token when auth is required

- S3 presigned URLs
  - `POST /s3/presign` → `{ url, method, headers? }` for `put` and `get`

- Subscriptions and snapshots (sample subset)
  - `POST /subscriptions` — create/update subscription
  - `GET /subscriptions/:id` — fetch by id
  - `GET /users/:userId/subscriptions` — list by user
  - `POST /subscriptions/:id/snapshot` — store form snapshot

- Dropbox Sign (configuration endpoints)
  - `GET /signatures/client-id`
  - `GET /signatures/account-id`
  - Webhook endpoint under `/webhooks/dropbox-sign` (exact path depends on deployed stage mapping)

Notes
- Authentication is validated with Cognito JWTs (`aws-jwt-verify`). A Lambda env var can allow optional auth for selected environments.
- Routes may be reachable with or without a stage prefix depending on the API Gateway configuration. Use the exact URL from the stack output.

## Frontend Integration

- API client: `utils/aws/api-client.ts` — attaches `Authorization: Bearer <id_token>` when available.
- Cognito: `utils/aws/cognito.ts` — Amplify‑based configuration; Hosted UI optional.
- Initialization: `utils/aws/init.ts` — reads `.env` and wires both API and Cognito.
- OIDC bridge: `components/OidcBridge.tsx` — propagates the active ID token to the API client and triggers redirect when unauthenticated.
- Uploads: `utils/upload.ts` — presigned S3 upload and optional presigned download URL generation.

## PDF Tooling

Scripts for local inspection and filling of PDFs (Node, pdf‑lib):

- Inspect form fields and generate index
```
npm run inspect:templates
# writes to public/templates/_fields
```

- Generate heuristic auto‑mapping (`ui → PDF fields`)
```
node scripts/generate-auto-mapping.mjs
```

- Fill PDFs from a sample payload
```
node scripts/fill-pdfs.mjs [scripts/sample-payload.json]
# outputs to public/generated
```

- Inspect values in a filled PDF
```
npm run inspect:values
# or: node scripts/inspect-pdf-values.mjs <path-to-pdf>
```

Overlay configuration for non‑fillable PDFs is supported via `public/templates/_fields/*.overlay.json`.

## Dropbox Sign Integration

- Credentials are loaded from AWS Secrets Manager at runtime and cached in the Lambda execution environment.
- The webhook handler accepts JSON, `application/x-www-form-urlencoded`, or multipart payloads depending on the provider.
- Use the API base URL from stack outputs to compose the final callback path. Validation scripts are available in the repository to probe paths and send test events.

## Security

- Enforce least‑privilege IAM policies for Lambda access to S3, DynamoDB, and Secrets Manager.
- Keep CORS restrictive in production; allow only the frontend origin in the API configuration.
- Never commit secrets. Store third‑party credentials exclusively in Secrets Manager.
- Treat PII and financial data carefully: minimize logging, scrub sensitive fields, and rotate credentials regularly.

## Directory Structure (Abbreviated)

- `components/` — UI components, pages, and helpers
- `utils/aws/` — API client, Cognito configuration, initialization
- `backend/` — Lambda handler, router, DynamoDB KV wrapper
- `infra/` — AWS CDK app and stack definition
- `public/templates/` — PDF templates and derived metadata (`_fields`)
- `scripts/` — PDF inspection/mapping/filling utilities and local tools

## Development

- Lint: `npm run lint` (ESLint flat config)
- TypeScript: prefer explicit types and avoid `any`
- UI: follow the existing component patterns and the guidelines in the repository for typography, borders, and spacing

## Troubleshooting

- Authentication
  - Confirm `VITE_COGNITO_*` variables and Hosted UI domain are correct
  - Inspect `utils/aws/cognito.ts` helpers to verify configuration

- API connectivity
  - Verify `VITE_API_BASE_URL` points to the deployed API endpoint
  - Check API Gateway logs and Lambda CloudWatch logs for errors

- File uploads
  - Ensure the presign route is reachable and that the upload PUT uses the exact `content-type`
  - Confirm the Lambda role has S3 read/write access on the target bucket

