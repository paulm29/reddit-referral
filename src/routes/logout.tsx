import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { authClient } from '@/lib/neon-auth'

export const Route = createFileRoute('/logout')({
  component: LogoutPage,
})

function LogoutPage() {
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (!authClient) {
      setLogoutError('Neon Auth is not configured.')
      return
    }

    const controller = new AbortController()

    void (async () => {
      try {
        const sessionResult = await authClient.getSession()

        if (sessionResult.error) {
          throw new Error(sessionResult.error.message)
        }

        if (sessionResult.data?.user) {
          const result = await authClient.signOut()

          if (result.error) {
            throw new Error(result.error.message)
          }
        }

        if (!controller.signal.aborted) {
          setIsComplete(true)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLogoutError(
            error instanceof Error ? error.message : 'Unable to sign out',
          )
        }
      }
    })()

    return () => {
      controller.abort()
    }
  }, [attempt])

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <h1 className="mb-4 text-2xl font-semibold">Logout</h1>
          {logoutError ? (
            <>
              <p role="alert" className="mb-4 text-red-300">
                {logoutError}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLogoutError(null)
                  setIsComplete(false)
                  setAttempt((currentAttempt) => currentAttempt + 1)
                }}
                className="rounded-lg bg-cyan-600 px-4 py-2 font-semibold hover:bg-cyan-500"
              >
                Try again
              </button>
            </>
          ) : isComplete ? (
            <p role="status" className="text-slate-300">
              You have been signed out.
            </p>
          ) : (
            <p role="status" className="text-slate-300">
              Signing you out...
            </p>
          )}
          <Link to="/" className="mt-6 block text-cyan-300 hover:text-cyan-200">
            Back to home
          </Link>
        </section>
      </div>
    </main>
  )
}
