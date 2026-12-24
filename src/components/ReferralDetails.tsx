import type { Referral } from '@/data/referrals'
import { ReferralCodeForm } from '@/components/ReferralCodeForm'

export function ReferralDetails({ referral }: { referral: Referral }) {
  const isHttpOfferUrl = /^https?:\/\//i.test(referral.offer_url ?? '')

  return (
    <article className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <p className="mb-2 text-sm font-medium uppercase tracking-wide text-cyan-300">
        {referral.company}
      </p>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">
        {referral.title}
      </h1>
      <dl className="space-y-5">
        <div>
          <dt className="font-semibold text-slate-200">Referral ID</dt>
          <dd className="mt-1 text-slate-300">{referral.referral_id}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-200">Description</dt>
          <dd className="mt-1 text-slate-300">{referral.description}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-200">Instructions</dt>
          <dd className="mt-1 text-slate-300">
            {referral.instructions || 'No instructions provided.'}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-200">Referral code</dt>
          <dd className="mt-1">
            <code className="rounded bg-slate-800 px-2 py-1 text-cyan-300">
              {referral.code ?? 'No code available'}
            </code>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-200">Offer URL</dt>
          <dd className="mt-1 break-all text-slate-300">
            {referral.offer_url ? (
              isHttpOfferUrl ? (
                <a
                  href={referral.offer_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-300 underline hover:text-cyan-200"
                >
                  {referral.offer_url}
                </a>
              ) : (
                referral.offer_url
              )
            ) : (
              'No offer URL provided.'
            )}
          </dd>
        </div>
      </dl>
      <ReferralCodeForm referralId={referral.referral_id} />
    </article>
  )
}
