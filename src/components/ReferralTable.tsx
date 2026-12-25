import { useState } from 'react'
import type { Referral } from '@/data/referrals'
import { CopyableCode } from '@/components/CopyableCode'

type SortKey =
  | 'referral_id'
  | 'company'
  | 'title'
  | 'amount'
  | 'description'
  | 'code'
type SortDirection = 'ascending' | 'descending'

const columns: Array<{ key: SortKey; label: string }> = [
  { key: 'referral_id', label: 'ID' },
  { key: 'company', label: 'Company' },
  { key: 'title', label: 'Offer' },
  { key: 'amount', label: 'Amount' },
  { key: 'description', label: 'Description' },
  { key: 'code', label: 'Code' },
]

export function sortReferrals(
  referrals: Array<Referral>,
  key: SortKey,
  direction: SortDirection,
) {
  return [...referrals].sort((left, right) => {
    const leftValue = left[key]
    const rightValue = right[key]

    if (leftValue === null) {
      return rightValue === null ? 0 : 1
    }

    if (rightValue === null) {
      return -1
    }

    const comparison =
      typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue))

    return direction === 'ascending' ? comparison : -comparison
  })
}

export function ReferralTable({ referrals }: { referrals: Array<Referral> }) {
  const [sort, setSort] = useState<{
    key: SortKey
    direction: SortDirection
  }>({ key: 'amount', direction: 'descending' })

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

  const sortedReferrals = sortReferrals(referrals, sort.key, sort.direction)

  function toggleSort(key: SortKey) {
    setSort((currentSort) => ({
      key,
      direction:
        currentSort.key === key && currentSort.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }))
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900">
      <table className="w-full min-w-[760px] divide-y divide-slate-700 text-left">
        <caption className="sr-only">Referral records</caption>
        <thead className="bg-slate-800 text-sm uppercase tracking-wide text-slate-300">
          <tr>
            {columns.map(({ key, label }) => (
              <th
                key={key}
                scope="col"
                aria-sort={sort.key === key ? sort.direction : 'none'}
                className="px-5 py-4"
              >
                <button
                  type="button"
                  onClick={() => toggleSort(key)}
                  className="inline-flex items-center gap-2 text-left font-semibold text-inherit hover:text-cyan-200"
                >
                  {label}
                  {sort.key === key && (
                    <span aria-hidden="true">
                      {sort.direction === 'ascending' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {sortedReferrals.map((referral) => (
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
              <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                {referral.amount}
              </td>
              <td className="px-5 py-4 text-slate-300">
                {referral.description}
              </td>
              <td className="px-5 py-4">
                <CopyableCode code={referral.code} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
