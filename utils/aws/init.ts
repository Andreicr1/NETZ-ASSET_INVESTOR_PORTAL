import { configureApi } from './api-client';
import { configureCognito, getIdToken } from './cognito';

export function initAwsFromEnv() {
  const env: any = (import.meta as any).env || {};
  const apiBase = (env?.VITE_API_BASE_URL as string | undefined) || (env?.VITE_API_URL as string | undefined);
  if (apiBase) configureApi({ baseUrl: apiBase, tokenProvider: getIdToken });

  const region = (env?.VITE_COGNITO_REGION as string | undefined) || (env?.VITE_AWS_COGNITO_REGION as string | undefined);
  const userPoolId = (env?.VITE_COGNITO_USER_POOL_ID as string | undefined) || (env?.VITE_AWS_COGNITO_USER_POOL_ID as string | undefined);
  const clientId = (env?.VITE_COGNITO_USER_POOL_CLIENT_ID as string | undefined) || (env?.VITE_AWS_COGNITO_CLIENT_ID as string | undefined);

  // Normalize domain: handle with/without protocol, accidental duplicates and paths
  const domainRaw = (env?.VITE_COGNITO_DOMAIN as string | undefined) || (env?.VITE_AWS_COGNITO_DOMAIN as string | undefined);
  const domain = ((): string | undefined => {
    if (!domainRaw) return undefined;
    let d = String(domainRaw).trim();
    // Fix common typos like 'https//example'
    d = d.replace(/^https\/\//i, 'https://').replace(/^http\/\//i, 'http://');
    // If looks like a URL, parse and take host
    if (/^https?:\/\//i.test(d)) {
      try { return new URL(d).host; } catch { /* fallthrough */ }
    }
    // Strip possible protocol-like leftovers and path
    d = d.replace(/^https?\/?\/?/i, '');
    d = d.replace(/^\/+/, '');
    return d.split('/')[0];
  })();

  // Defaults for redirects: use '/callback' for sign-in; origin for sign-out
  const redirectPath = (env?.VITE_COGNITO_REDIRECT_PATH as string | undefined) || '/callback';
  const origin = (typeof window !== 'undefined') ? window.location.origin : undefined;
  const redirectSignIn = (env?.VITE_COGNITO_REDIRECT_SIGNIN as string | undefined) || (origin ? `${origin}${redirectPath.startsWith('/') ? redirectPath : '/'+redirectPath}` : undefined);
  const redirectSignOut = (env?.VITE_COGNITO_REDIRECT_SIGNOUT as string | undefined) || origin;
  const responseType = (env?.VITE_COGNITO_RESPONSE_TYPE as 'code' | 'token' | undefined) || 'code';
  const scopes = (env?.VITE_COGNITO_SCOPES as string | undefined)?.split(/\s+|,/)?.filter(Boolean) || ['openid', 'email', 'phone', 'profile'];
  if (region && userPoolId && clientId) {
    try {
      configureCognito({
        region,
        userPoolId,
        userPoolClientId: clientId,
        oauth: domain && redirectSignIn && redirectSignOut ? {
          domain,
          redirectSignIn,
          redirectSignOut,
          responseType,
          scopes,
        } : undefined,
      });
      if (env?.VITE_DEBUG_AUTH === 'true') {
        // Basic debug to help verify envs; safe values only
        // eslint-disable-next-line no-console
        console.info('[Auth] Cognito configured', { region, userPoolId: userPoolId?.slice(0,6)+'…', clientId: clientId?.slice(0,6)+'…', domain, redirectSignIn, redirectSignOut, responseType, scopes });
      }
    } catch {}
  }
}
