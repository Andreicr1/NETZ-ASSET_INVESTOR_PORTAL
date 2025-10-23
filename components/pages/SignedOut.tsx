import { useAuth } from 'react-oidc-context'

export function SignedOut() {
  const auth = useAuth()

  const handleLogin = async () => {
    try {
      await auth.signinRedirect()
    } catch (e) {
      // noop
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f4f8]">
      <div className="bg-white shadow-md rounded-xl p-8 w-[min(520px,92vw)] text-center space-y-4">
        <h1 className="text-xl font-semibold text-[#0f3c6e]">Você saiu com sucesso</h1>
        <p className="text-[#64748b] text-sm">
          Sua sessão foi encerrada. Quando quiser, você pode entrar novamente.
        </p>
        <div className="pt-2">
          <button
            onClick={handleLogin}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#154a84] text-white hover:bg-[#0f3c6e] transition-colors"
          >
            Entrar novamente
          </button>
        </div>
      </div>
    </div>
  )
}

