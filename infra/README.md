AWS CDK infrastructure for Netz Asset Investor Portal

Stacks and resources
- HttpApi (API Gateway HTTP) integrated with a Node.js 20 Lambda (`backend/handler.ts`).
- S3 buckets: uploads and templates (private, encrypted).
- Cognito User Pool + Client (basic email sign-in).

Outputs
- `ApiUrl` — base URL for the HTTP API.
- `UploadsBucketName` — S3 bucket for user uploads.
- `TemplatesBucketName` — S3 bucket for templates.
- `UserPoolId`, `UserPoolClientId` — Cognito configuration.

Getting started
1) Install dependencies
   cd infra
   npm install

2) Bootstrap CDK (first time per account/region)
   npx cdk bootstrap

3) Deploy
   npm run deploy

Environment variables (frontend)
- VITE_API_BASE_URL = <ApiUrl>
- VITE_COGNITO_REGION = <your AWS region>
- VITE_COGNITO_USER_POOL_ID = <UserPoolId>
- VITE_COGNITO_USER_POOL_CLIENT_ID = <UserPoolClientId>

Notes
- CORS is currently set to `*` for simplicity — restrict it to your frontend domain in production.
- The Lambda handler includes `/auth-check` and `/s3/presign` routes. `/s3/presign` requires a valid Cognito ID token in `Authorization: Bearer <token>`.
- The presigned URL uses the Lambda role credentials; the function has S3 read/write on the uploads bucket.

