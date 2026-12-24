import { useEffect, useState } from 'react'
import type { UserReferralCode } from '@/data/profile'
import { getCurrentUserReferralCodes } from '@/data/profile'

export function UserReferralCodes({ token }: { token: string }) {
  const [referralCodes, setReferralCodes] =
    useState<Array<UserReferralCode> | null>(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let active = true
    setReferralCodes(null)
    setLoadError(false)

    void getCurrentUserReferralCodes({ data: { token } })
      .then((result) => {
        if (active) {
          setReferralCodes(result)
        }
      })
      .catch(() => {
        if (active) {
          setLoadError(true)
        }
      })

    return () => {
      active = false
    }
  }, [token])

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-2xl font-semibold">Your referral codes</h2>
      {loadError ? (
        <p role="alert" className="text-red-300">
          Your referral codes could not be loaded. Try again.
        </p>
      ) : referralCodes === null ? (
        <p role="status">Loading your referral codes...</p>
      ) : (
        <UserReferralCodesTable referralCodes={referralCodes} />
      )}
    </section>
  )
}

export function UserReferralCodesTable({
  referralCodes,
}: {
  referralCodes: Array<UserReferralCode>
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900">
      <table className="w-full min-w-[360px] divide-y divide-slate-700 text-left">
        <caption className="sr-only">Your referral codes</caption>
        <thead className="bg-slate-800 text-sm uppercase tracking-wide text-slate-300">
          <tr>
            <th scope="col" className="px-5 py-4">
              Company
            </th>
            <th scope="col" className="px-5 py-4">
              Your code
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {referralCodes.length > 0 ? (
            referralCodes.map((referralCode) => (
              <tr key={referralCode.referral_code_id}>
                <th
                  scope="row"
                  className="px-5 py-4 font-medium text-slate-100"
                >
                  <a
                    href={`/referrals/${referralCode.referral_id}`}
                    className="text-cyan-300 hover:text-cyan-200"
                  >
                    {referralCode.company}
                  </a>
                </th>
                <td className="px-5 py-4">
                  <code className="rounded bg-slate-800 px-2 py-1 text-cyan-300">
                    {referralCode.code}
                  </code>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={2} className="px-5 py-4 text-slate-300">
                You have not entered any referral codes yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
