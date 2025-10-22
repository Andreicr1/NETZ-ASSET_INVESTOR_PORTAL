import { useEffect } from 'react'
import { useAuth } from 'react-oidc-context'
import { setTokenProvider } from '../utils/aws/api-client'

function hasAuthParams() {
  if (typeof window === 'undefined') return false
  const qs = new URLSearchParams(window.location.search || '')
  const hashQs = new URLSearchParams((window.location.hash || '').replace(/^#/, '?'))
  return qs.has('code') || hashQs.has('id_token') || hashQs.has('access_token')
}

export function OidcBridge() {
  const auth = useAuth()

  // Always expose the current OIDC id_token to the API client
  useEffect(() => {
    setTokenProvider(() => auth.user?.id_token || null)
  }, [auth.user])

  // Minimal auto-redirect logic
  useEffect(() => {
    if (!auth.isAuthenticated && !auth.isLoading && !hasAuthParams()) {
      auth.signinRedirect().catch(() => {})
    }
  }, [auth.isAuthenticated, auth.isLoading])

  return null
}
