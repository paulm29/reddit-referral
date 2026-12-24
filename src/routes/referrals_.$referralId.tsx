import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ReferralDetails } from '@/components/ReferralDetails'
import { getReferralById } from '@/data/referrals'

export const Route = createFileRoute('/referrals_/$referralId')({
  params: {
    parse: (params) => ({
      referralId: z.coerce.number().int().positive().parse(params.referralId),
    }),
    stringify: (params) => ({ referralId: String(params.referralId) }),
  },
  loader: ({ params }) =>
    getReferralById({ data: { referralId: params.referralId } }),
  component: ReferralPage,
  errorComponent: ({ reset }) => (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-3 text-3xl font-bold">
          Referral could not be loaded
        </h1>
        <p role="alert" className="mb-5 text-red-300">
          Referral data could not be loaded. Check that the ID is valid, the
          public.referral table exists, and DATABASE_URL is configured for the
          server.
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

function ReferralPage() {
  const referral = Route.useLoaderData()

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        {referral ? (
          <ReferralDetails referral={referral} />
        ) : (
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h1 className="mb-3 text-3xl font-bold">Referral not found</h1>
            <p className="text-slate-300">No referral exists with this ID.</p>
          </section>
        )}
        <a
          href="/referrals"
          className="mt-6 inline-block text-cyan-300 hover:text-cyan-200"
        >
          Back to all referrals
        </a>
      </div>
    </main>
  )
}
