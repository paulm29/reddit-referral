import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getNeonDatabaseStatus } from '@/data/neon'
import { authClient } from '@/lib/neon-auth'

export const Route = createFileRoute('/')({ component: App })

type AuthMode = 'sign-in' | 'sign-up'
type DatabaseStatus = Awaited<ReturnType<typeof getNeonDatabaseStatus>>

export function App() {
  const [authMode, setAuthMode] = useState<AuthMode>('sign-up')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authMessage, setAuthMessage] = useState<string | null>(null)
  const [databaseStatus, setDatabaseStatus] = useState<DatabaseStatus | null>(
    null,
  )
  const [databaseLoading, setDatabaseLoading] = useState(false)
  const [databaseError, setDatabaseError] = useState<string | null>(null)

  useEffect(() => {
    if (!authClient) {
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

  async function handleDatabaseCheck() {
    setDatabaseLoading(true)
    setDatabaseError(null)
    setDatabaseStatus(null)

    try {
      setDatabaseStatus(await getNeonDatabaseStatus())
    } catch (error) {
      setDatabaseError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to Neon Postgres',
      )
    } finally {
      setDatabaseLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <h1 className="mb-3 text-4xl font-bold tracking-tight">
          Neon services are ready to connect
        </h1>
        <p className="mb-10 max-w-2xl text-slate-300">
          Create an account with Neon Auth and check the server-side Postgres
          connection.
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-1 text-xl font-semibold">Neon Auth</h2>
            <p className="mb-6 text-sm text-slate-400">
              Managed Better Auth account and session
            </p>

            {!authClient ? (
              <p role="alert" className="text-sm text-red-300">
                Neon Auth is not configured. Set VITE_NEON_AUTH_URL in the
                Netlify production build environment.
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
                        authMode === 'sign-up'
                          ? 'new-password'
                          : 'current-password'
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
                        : 'Sign in'}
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
                    ? 'Already have an account? Sign in'
                    : 'Need an account? Sign up'}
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
          </section>

          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-1 text-xl font-semibold">Neon Postgres</h2>
            <p className="mb-6 text-sm text-slate-400">
              Server-side query using the pooled connection
            </p>
            <button
              type="button"
              onClick={handleDatabaseCheck}
              disabled={databaseLoading}
              className="rounded-lg bg-cyan-600 px-4 py-2 font-semibold hover:bg-cyan-500 disabled:opacity-50"
            >
              {databaseLoading ? 'Checking…' : 'Check database connection'}
            </button>
            {databaseError && (
              <p role="alert" className="mt-4 text-sm text-red-300">
                {databaseError}
              </p>
            )}
            {databaseStatus && (
              <div role="status" className="mt-4 space-y-1 text-sm">
                <p>
                  Connected to{' '}
                  <span className="font-medium text-emerald-300">
                    {databaseStatus.database}
                  </span>
                </p>
                <p className="break-all text-slate-400">
                  Server time: {databaseStatus.serverTime}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
