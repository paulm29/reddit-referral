import type { Referral } from '@/data/referrals'

export function ReferralTable({ referrals }: { referrals: Array<Referral> }) {
  if (referrals.length === 0) {
    return (
      <p
        role="status"
        className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300"
      >
        No referrals are available yet.
      </p>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900">
      <table className="w-full min-w-[640px] divide-y divide-slate-700 text-left">
        <caption className="sr-only">Referral records</caption>
        <thead className="bg-slate-800 text-sm uppercase tracking-wide text-slate-300">
          <tr>
            <th scope="col" className="px-5 py-4">
              ID
            </th>
            <th scope="col" className="px-5 py-4">
              Company
            </th>
            <th scope="col" className="px-5 py-4">
              Offer
            </th>
            <th scope="col" className="px-5 py-4">
              Description
            </th>
            <th scope="col" className="px-5 py-4">
              Code
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {referrals.map((referral) => (
            <tr key={referral.referral_id} className="align-top">
              <td className="whitespace-nowrap px-5 py-4">
                <a
                  href={`/referrals/${referral.referral_id}`}
                  className="text-cyan-300 hover:text-cyan-200"
                >
                  {referral.referral_id}
                </a>
              </td>
              <th scope="row" className="px-5 py-4 font-medium text-slate-100">
                {referral.company}
              </th>
              <td className="px-5 py-4">
                <a
                  href={`/referrals/${referral.referral_id}`}
                  className="text-cyan-300 hover:text-cyan-200"
                >
                  {referral.title}
                </a>
              </td>
              <td className="px-5 py-4 text-slate-300">
                {referral.description}
              </td>
              <td className="px-5 py-4">
                <code className="rounded bg-slate-800 px-2 py-1 text-cyan-300">
                  {referral.code ?? 'No code available'}
                </code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
