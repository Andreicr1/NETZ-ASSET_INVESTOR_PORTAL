import { useAuth } from 'react-oidc-context'

type AuthUser = { userId: string | null; email: string | null }

export function useAuthUser(): AuthUser & { loading: boolean } {
  const auth = useAuth()
  
  // Extract user info from OIDC context
  const userId = auth.user?.profile?.sub || null
  const email = auth.user?.profile?.email || null
  const loading = auth.isLoading
  
  return { userId, email, loading }
}

