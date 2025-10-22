AWS Migration Plan — Implementation Skeleton

What’s included in this PR
- infra/ (AWS CDK, TypeScript) creating:
  - API Gateway HTTP API with a Node.js 20 Lambda (`backend/handler.ts`).
  - S3 buckets: uploads and templates (private, encrypted).
  - Cognito User Pool + Client.
- backend/handler.ts with minimal routes:
  - GET /healthz — health check
  - GET /auth-check — verifies Cognito ID token (Authorization: Bearer)
  - POST /s3/presign — generates presigned URL for uploads (PUT) or downloads (GET)
- utils/aws/api-client.ts and utils/aws/cognito.ts — non-breaking stubs for future frontend integration.

Next steps
1) Deploy infra
   cd infra
   npm install
   npx cdk bootstrap
   npm run deploy

2) Capture outputs
   - ApiUrl, UserPoolId, UserPoolClientId, UploadsBucketName

3) Frontend environment
   Add variables to your `.env`:
   VITE_API_BASE_URL=<ApiUrl>
   VITE_COGNITO_REGION=<your-region>
   VITE_COGNITO_USER_POOL_ID=<UserPoolId>
   VITE_COGNITO_USER_POOL_CLIENT_ID=<UserPoolClientId>
   # Optional: enable S3 uploads on the client (uses /s3/presign)
   VITE_USE_AWS_UPLOAD=true

4) Frontend integration (follow-up)
   - Amplify Auth is wired via `utils/aws/cognito.ts`; initialization happens in `main.tsx` through `initAwsFromEnv()`.
   - API client is wired via `utils/aws/api-client.ts` using `getIdToken`.
   - First flow switched: in `components/pages/SubscriptionExtended.tsx` uploads will use S3 when `VITE_USE_AWS_UPLOAD=true` (fallback to Supabase otherwise).

Security notes
- Restrict CORS in infra/lib/app-stack.ts to your frontend domain before production cutover.
- The Lambda has S3 read/write on the uploads bucket to sign URLs. Adjust IAM if you split operations by path/prefix.
