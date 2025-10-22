import { Amplify } from 'aws-amplify';
import { fetchAuthSession, signIn, signInWithRedirect, signOut } from 'aws-amplify/auth';

export type CognitoConfig = {
  region: string;
  userPoolId: string;
  userPoolClientId: string;
  oauth?: {
    domain?: string;
    redirectSignIn?: string;
    redirectSignOut?: string;
    responseType?: 'code' | 'token';
    scopes?: string[];
  };
};

let configured = false;
let hasOauth = false;
let lastConfig: CognitoConfig | null = null;

export function configureCognito(config: CognitoConfig) {
  if (configured) return;
  const oauth = config.oauth;
  hasOauth = Boolean(oauth?.domain && oauth?.redirectSignIn && oauth?.redirectSignOut);
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: config.userPoolId,
        userPoolClientId: config.userPoolClientId,
        // region: config.region, // Not needed for Cognito config
        ...(hasOauth
          ? {
              loginWith: {
                oauth: {
                  domain: oauth!.domain!,
                  scopes: oauth!.scopes ?? ['openid', 'email', 'phone', 'profile'],
                  redirectSignIn: [oauth!.redirectSignIn!],
                  redirectSignOut: [oauth!.redirectSignOut!],
                  responseType: (oauth!.responseType as 'code' | 'token') ?? 'code',
                },
              },
            }
          : {}),
      },
    },
  });
  configured = true;
  lastConfig = config;
}

export async function getIdToken(): Promise<string | null> {
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    return token || null;
  } catch {
    return null;
  }
}

export { signIn, signOut };

// Convenience start for Hosted UI when oauth is configured
export async function startHostedUi() {
  if (!hasOauth) {
    const error = new Error('Hosted UI is not configured (missing domain/redirect URLs).');
    throw error;
  }
  try {
    await signInWithRedirect({ provider: 'COGNITO' as any });
  } catch (e) {
    // Fallback: manual authorize URL
    const url = buildAuthorizeUrl();
    if (url) {
      window.location.href = url;
      return;
    }
    throw e;
  }
}

export function buildAuthorizeUrl(): string | null {
  if (!lastConfig || !lastConfig.oauth?.domain) return null;
  const domain = lastConfig.oauth.domain.replace(/^https?:\/\//i, '').replace(/\/+$/,'');
  const responseType = (lastConfig.oauth.responseType as 'code' | 'token') || 'code';
  const scopes = (lastConfig.oauth.scopes && lastConfig.oauth.scopes.length)
    ? lastConfig.oauth.scopes
    : ['openid','email','phone','profile'];
  const redirect = encodeURIComponent(lastConfig.oauth.redirectSignIn || (window?.location?.origin ?? '') + '/');
  const qp = new URLSearchParams({
    client_id: lastConfig.userPoolClientId,
    response_type: responseType,
    redirect_uri: decodeURIComponent(redirect),
    scope: scopes.join(' '),
  });
  const loginPath = (import.meta as any).env?.VITE_COGNITO_LOGIN_PATH || '/oauth2/authorize';
  return `https://${domain}${loginPath}?${qp.toString()}`;
}

export function getAuthConfigSummary() {
  return {
    configured,
    hasOauth,
    userPoolId: lastConfig?.userPoolId,
    userPoolClientId: lastConfig?.userPoolClientId,
    domain: lastConfig?.oauth?.domain,
    redirectSignIn: lastConfig?.oauth?.redirectSignIn,
    redirectSignOut: lastConfig?.oauth?.redirectSignOut,
    responseType: lastConfig?.oauth?.responseType,
    scopes: lastConfig?.oauth?.scopes,
  };
}
