import { useEffect } from 'react'
import { configureApi } from '../utils/aws/api-client'

export function AwsAuthBridge() {
  useEffect(() => {
    const base = (import.meta as any).env?.VITE_API_BASE_URL as string | undefined
    if (base) configureApi({ baseUrl: base })
  }, [])
  return null
}
