import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AccountAuthForm } from '@/components/AccountAuthForm'
import { ReferralTable } from '@/components/ReferralTable'
import { getReferrals } from '@/data/referrals'

type ReferralLoadResult =
  | { status: 'loaded'; referrals: Awaited<ReturnType<typeof getReferrals>> }
  | { status: 'error' }

export const Route = createFileRoute('/')({
  component: HomeRoute,
  loader: async () => {
    const [result] = await Promise.allSettled([getReferrals()])

    return result.status === 'fulfilled'
      ? { status: 'loaded' as const, referrals: result.value }
      : { status: 'error' as const }
  },
})

function HomeRoute() {
  return <App referralResult={Route.useLoaderData()} />
}

export function App({
  referralResult,
}: {
  referralResult: ReferralLoadResult
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <h1 className="mb-3 text-4xl font-bold tracking-tight">Home</h1>

        <section className="mb-10">
          <h2 className="mb-4 text-2xl font-semibold">Available referrals</h2>
          {referralResult.status === 'loaded' ? (
            <ReferralTable referrals={referralResult.referrals} />
          ) : (
            <p role="alert" className="text-red-300">
              Referral data could not be loaded. Confirm that the
              public.referral table exists and DATABASE_URL is configured for
              the server.
            </p>
          )}
        </section>

        <div className="max-w-xl">
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-1 text-xl font-semibold">
              {isAuthenticated ? 'Logged in' : 'Login'}
            </h2>
            {!isAuthenticated && (
              <p className="mb-6 text-sm text-slate-400">
                Create an account or login to create new referrals or add your
                own code to an existing referral.
              </p>
            )}
            <AccountAuthForm onAuthenticatedChange={setIsAuthenticated} />
          </section>
        </div>
      </div>
    </main>
  )
}
