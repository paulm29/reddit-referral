import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { authClient } from '@/lib/neon-auth'

type AuthMode = 'sign-in' | 'sign-up'

export function AccountAuthForm({
  onAuthenticatedChange,
}: {
  onAuthenticatedChange?: (authenticated: boolean) => void
}) {
  const [authMode, setAuthMode] = useState<AuthMode>('sign-in')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authMessage, setAuthMessage] = useState<string | null>(null)

  useEffect(() => {
    onAuthenticatedChange?.(userEmail !== null)
  }, [onAuthenticatedChange, userEmail])

  useEffect(() => {
    if (!authClient) {
      setAuthLoading(false)
      return
    }

    let active = true

    void authClient
      .getSession()
      .then((result) => {
        if (result.error) {
          throw new Error(result.error.message)
        }

        if (active) {
          setUserEmail(result.data?.user.email ?? null)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(
            error instanceof Error
              ? error.message
              : 'Unable to restore the Neon Auth session',
          )
        }
      })
      .finally(() => {
        if (active) {
          setAuthLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!authClient) {
      setAuthError('Neon Auth is not configured')
      return
    }

    setAuthBusy(true)
    setAuthError(null)
    setAuthMessage(null)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    try {
      const result =
        authMode === 'sign-up'
          ? await authClient.signUp.email({
              name: email.split('@')[0] || 'Reddit Referral user',
              email,
              password,
            })
          : await authClient.signIn.email({ email, password })

      if (result.error) {
        throw new Error(result.error.message)
      }

      const sessionResult = await authClient.getSession()

      if (sessionResult.error) {
        throw new Error(sessionResult.error.message)
      }

      setUserEmail(sessionResult.data?.user.email ?? null)

      if (!sessionResult.data?.user && authMode === 'sign-up') {
        setAuthMessage(
          'Account created. Check your email if verification is enabled, then sign in.',
        )
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Neon Auth request failed',
      )
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleSignOut() {
    if (!authClient) {
      setAuthError('Neon Auth is not configured')
      return
    }

    setAuthBusy(true)
    setAuthError(null)
    setAuthMessage(null)

    try {
      const result = await authClient.signOut()

      if (result.error) {
        throw new Error(result.error.message)
      }

      setUserEmail(null)
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to sign out',
      )
    } finally {
      setAuthBusy(false)
    }
  }

  return (
    <>
      {!authClient ? (
        <p role="alert" className="text-sm text-red-300">
          Neon Auth is not configured. Set VITE_NEON_AUTH_URL in the Netlify
          production build environment.
        </p>
      ) : authLoading ? (
        <p role="status">Restoring session...</p>
      ) : userEmail ? (
        <div className="space-y-4">
          <p>
            Signed in as{' '}
            <span className="font-medium text-cyan-300">{userEmail}</span>
          </p>
          <button
            type="button"
            disabled={authBusy}
            onClick={handleSignOut}
            className="rounded-lg bg-slate-700 px-4 py-2 font-medium hover:bg-slate-600 disabled:opacity-50"
          >
            {authBusy ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <label className="block text-sm">
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              Password
              <input
                name="password"
                type="password"
                autoComplete={
                  authMode === 'sign-up' ? 'new-password' : 'current-password'
                }
                minLength={8}
                required
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2"
              />
            </label>
            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-lg bg-cyan-600 px-4 py-2 font-semibold hover:bg-cyan-500 disabled:opacity-50"
            >
              {authBusy
                ? 'Working…'
                : authMode === 'sign-up'
                  ? 'Create account'
                  : 'Login'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === 'sign-up' ? 'sign-in' : 'sign-up')
              setAuthError(null)
              setAuthMessage(null)
            }}
            className="mt-4 text-sm text-cyan-300 hover:text-cyan-200"
          >
            {authMode === 'sign-up'
              ? 'Already have an account? Login'
              : "Don't have an account? Create account"}
          </button>
        </>
      )}

      {authClient && authError && (
        <p role="alert" className="mt-4 text-sm text-red-300">
          {authError}
        </p>
      )}
      {authClient && authMessage && (
        <p role="status" className="mt-4 text-sm text-emerald-300">
          {authMessage}
        </p>
      )}
    </>
  )
}
