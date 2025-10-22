# OIDC (Cognito) — Setup Rápido

1) App Client (Cognito → User pool → App integration → App clients)
- Authorization flows: Authorization code grant
- Allowed scopes: openid, email
- Domain: us-east-12tppesefc.auth.us-east-1.amazoncognito.com
- Callback URLs (dev): http://localhost:3003/callback
- Sign-out URLs (dev): http://localhost:3003
- (Prod) Callback: https://d84l1y8p4kdic.cloudfront.net/callback
- (Prod) Sign-out: https://d84l1y8p4kdic.cloudfront.net
- Client sem secret (SPA)

2) Vars de ambiente
- Dev: `.env.development.local` (já incluído)
- Prod: `.env.production` (já incluído)
- Chaves relevantes: região, pool, client, domínio do Hosted UI, redirects e scopes

3) Fluxo no app
- `react-oidc-context` faz o signinRedirect ao abrir
- Callback em `/callback` via `components/OidcCallback.tsx`
- `apiFetch` injeta o `id_token` em Authorization automaticamente

4) Problemas comuns
- `redirect_mismatch`: o `redirect_uri` não bate com o cadastrado. Corrija os URLs no App Client.
- `Something went wrong` na página do Cognito: geralmente domínio ou Callback errado.
- Em localhost, sempre use `http://` (não `https://`).

5) Verificação
- Console do browser:
  - `import('./utils/aws/cognito').then(m => console.log(m.getAuthConfigSummary()))`
  - `import('./utils/aws/cognito').then(m => console.log(m.buildAuthorizeUrl()))`
- Abra a URL gerada para validar o Hosted UI.

