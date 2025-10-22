import type { AuthProviderProps } from 'react-oidc-context'

export function buildOidcConfig(): AuthProviderProps {
  const env: any = (import.meta as any).env || {}
  const region = env?.VITE_AWS_COGNITO_REGION || env?.VITE_COGNITO_REGION
  const poolId = env?.VITE_AWS_COGNITO_USER_POOL_ID || env?.VITE_COGNITO_USER_POOL_ID
  const clientId = env?.VITE_AWS_COGNITO_CLIENT_ID || env?.VITE_COGNITO_USER_POOL_CLIENT_ID
  const domainRaw = env?.VITE_AWS_COGNITO_DOMAIN || env?.VITE_COGNITO_DOMAIN

  const domain = (() => {
    if (!domainRaw) return undefined as string | undefined
    let d = String(domainRaw).trim()
    d = d.replace(/^https\/\//i, '').replace(/^http\/\//i, '')
    return d.split('/')[0]
  })()

  const origin = (typeof window !== 'undefined' ? window.location.origin : undefined) || ''
  const redirectSignin = env?.VITE_COGNITO_REDIRECT_SIGNIN || `${origin}/callback`
  const redirectSignout = env?.VITE_COGNITO_REDIRECT_SIGNOUT || origin
  const scopes = (env?.VITE_COGNITO_SCOPES as string | undefined)?.split(/\s+|,/)?.filter(Boolean) || ['openid','email','phone']

  const authority = region && poolId
    ? `https://cognito-idp.${region}.amazonaws.com/${poolId}`
    : undefined

  const onSigninCallback = (_: unknown) => {
    if (typeof window !== 'undefined') {
      // Remove code/state e volte direto para a raiz
      window.history.replaceState({}, document.title, '/')
    }
  }

  return {
    authority: authority!,
    client_id: clientId!,
    redirect_uri: redirectSignin,
    post_logout_redirect_uri: redirectSignout,
    response_type: 'code',
    scope: scopes.join(' '),
    onSigninCallback,
    metadataSeed: domain ? {
      authorization_endpoint: `https://${domain}/oauth2/authorize`,
      token_endpoint: `https://${domain}/oauth2/token`,
      issuer: authority!,
    } : undefined,
    automaticSilentRenew: false,
    loadUserInfo: true,
  } as AuthProviderProps
}
