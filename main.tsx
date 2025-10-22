import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'
import { initAwsFromEnv } from './utils/aws/init'
import { AwsAuthBridge } from './components/AwsAuthBridge'
import { AuthProvider } from 'react-oidc-context'
import { buildOidcConfig } from './auth/oidc-config'
import { OidcBridge } from './components/OidcBridge'

initAwsFromEnv()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider {...buildOidcConfig()}>
      <OidcBridge />
      <AwsAuthBridge />
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
