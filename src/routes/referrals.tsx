import { createFileRoute, useRouter } from '@tanstack/react-router'
import { AddReferralForm } from '@/components/AddReferralForm'
import { ReferralTable } from '@/components/ReferralTable'
import { getReferrals } from '@/data/referrals'

export const Route = createFileRoute('/referrals')({
  component: ReferralsPage,
  loader: () => getReferrals(),
  errorComponent: ({ reset }) => (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-3 text-3xl font-bold">Referrals</h1>
        <p role="alert" className="mb-5 text-red-300">
          Referral data could not be loaded. Confirm that the public.referral
          table exists and DATABASE_URL is configured for the server.
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-cyan-600 px-4 py-2 font-semibold hover:bg-cyan-500"
        >
          Try again
        </button>
      </div>
    </main>
  ),
})

function ReferralsPage() {
  const referrals = Route.useLoaderData()
  const router = useRouter()

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <h1 className="mb-3 text-3xl font-bold tracking-tight">Referrals</h1>
        <p className="mb-8 max-w-2xl text-slate-300">
          All referral offers sorted by highest amount to lowest. Click column
          headers to sort another way.
        </p>
        <p className="mb-8 max-w-2xl text-slate-300">
          A random referral code is displayed. Create an account to add your own
          code.
        </p>
        <AddReferralForm onCreated={() => router.invalidate()} />
        <ReferralTable referrals={referrals} />
      </div>
    </main>
  )
}
