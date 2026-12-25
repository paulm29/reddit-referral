import { useEffect, useState } from 'react'
import type { Referral, UserReferralTableData } from '@/data/referrals'
import { CopyableCode } from '@/components/CopyableCode'
import { getUserReferralTableData, setUserReferralDone } from '@/data/referrals'
import { authClient } from '@/lib/neon-auth'

type SortKey =
  | 'referral_id'
  | 'company'
  | 'title'
  | 'amount'
  | 'description'
  | 'code'
  | 'my_code'
  | 'done'
type SortDirection = 'ascending' | 'descending'
type SortableReferral = Referral & {
  my_code?: string | null
  done?: boolean
}

const baseColumns: Array<{ key: SortKey; label: string }> = [
  { key: 'title', label: 'Offer' },
  { key: 'amount', label: 'Amount' },
  { key: 'description', label: 'Description' },
  { key: 'code', label: 'Code' },
]
const trailingColumns: Array<{ key: SortKey; label: string }> = [
  { key: 'company', label: 'Company' },
  { key: 'referral_id', label: 'Details' },
]
const pageSizeOptions = [10, 20, 50]

export function getReferralTableColumns(signedIn: boolean) {
  return signedIn
    ? [
        ...baseColumns,
        { key: 'my_code' as const, label: 'My code' },
        { key: 'done' as const, label: 'Done' },
        ...trailingColumns,
      ]
    : [...baseColumns, ...trailingColumns]
}

export function sortReferrals(
  referrals: Array<SortableReferral>,
  key: SortKey,
  direction: SortDirection,
) {
  return [...referrals].sort((left, right) => {
    const leftValue = left[key]
    const rightValue = right[key]

    if (leftValue === null || leftValue === undefined) {
      return rightValue === null || rightValue === undefined ? 0 : 1
    }

    if (rightValue === null || rightValue === undefined) {
      return -1
    }

    const comparison =
      typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : typeof leftValue === 'boolean' && typeof rightValue === 'boolean'
          ? Number(leftValue) - Number(rightValue)
          : String(leftValue).localeCompare(String(rightValue))

    return direction === 'ascending' ? comparison : -comparison
  })
}

export function ReferralTable({ referrals }: { referrals: Array<Referral> }) {
  if (referrals.length === 0 || !authClient) {
    return <ReferralTableContent referrals={referrals} />
  }

  return (
    <AuthenticatedReferralTable client={authClient} referrals={referrals} />
  )
}

function AuthenticatedReferralTable({
  client,
  referrals,
}: {
  client: NonNullable<typeof authClient>
  referrals: Array<Referral>
}) {
  const { data: session, isPending } = client.useSession()
  const token = session?.session.token

  if (isPending || !session?.user || !token) {
    return <ReferralTableContent referrals={referrals} />
  }

  return <SignedInReferralTable referrals={referrals} token={token} />
}

function SignedInReferralTable({
  referrals,
  token,
}: {
  referrals: Array<Referral>
  token: string
}) {
  const [userData, setUserData] = useState<Array<UserReferralTableData> | null>(
    null,
  )
  const [loadError, setLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [savingReferralIds, setSavingReferralIds] = useState<Array<number>>([])
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setUserData(null)
    setLoadError(false)

    void getUserReferralTableData({ data: { token } })
      .then((result) => {
        if (active) {
          setUserData(result)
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
  }, [token, loadAttempt])

  async function handleDoneChange(referralId: number, done: boolean) {
    setSavingReferralIds((currentIds) => [...currentIds, referralId])
    setSaveError(null)

    try {
      const result = await setUserReferralDone({
        data: { referralId, done, token },
      })

      if (result.status === 'not-found') {
        setSaveError('This referral is no longer available.')
        return
      }

      setUserData(
        (currentData) =>
          currentData?.map((row) =>
            row.referral_id === referralId
              ? { ...row, done: result.done }
              : row,
          ) ?? null,
      )
    } catch {
      setSaveError('Could not update the Done status. Please try again.')
    } finally {
      setSavingReferralIds((currentIds) =>
        currentIds.filter((id) => id !== referralId),
      )
    }
  }

  if (loadError) {
    return (
      <div role="alert" className="space-y-3 text-red-300">
        <p>Your referral codes and Done statuses could not be loaded.</p>
        <button
          type="button"
          onClick={() => setLoadAttempt((attempt) => attempt + 1)}
          className="rounded-lg bg-slate-700 px-3 py-2 text-white hover:bg-slate-600"
        >
          Try again
        </button>
      </div>
    )
  }

  if (!userData) {
    return <p role="status">Loading your referral codes and Done statuses...</p>
  }

  return (
    <>
      {saveError && (
        <p role="alert" className="mb-3 text-red-300">
          {saveError}
        </p>
      )}
      <ReferralTableContent
        referrals={referrals}
        userData={userData}
        savingReferralIds={savingReferralIds}
        onDoneChange={handleDoneChange}
      />
    </>
  )
}

function ReferralTableContent({
  referrals,
  userData,
  savingReferralIds = [],
  onDoneChange,
}: {
  referrals: Array<Referral>
  userData?: Array<UserReferralTableData>
  savingReferralIds?: Array<number>
  onDoneChange?: (referralId: number, done: boolean) => void
}) {
  const [sort, setSort] = useState<{
    key: SortKey
    direction: SortDirection
  }>({ key: 'amount', direction: 'descending' })
  const [pageSize, setPageSize] = useState(10)
  const [pageIndex, setPageIndex] = useState(0)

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

  const userDataByReferralId = new Map(
    userData?.map((row) => [row.referral_id, row]),
  )
  const sortableReferrals: Array<SortableReferral> = referrals.map(
    (referral) => ({
      ...referral,
      my_code: userDataByReferralId.get(referral.referral_id)?.code ?? null,
      done: userDataByReferralId.get(referral.referral_id)?.done ?? false,
    }),
  )
  const sortedReferrals = sortReferrals(
    sortableReferrals,
    sort.key,
    sort.direction,
  )
  const columns = getReferralTableColumns(userData !== undefined)
  const pageCount = Math.ceil(sortedReferrals.length / pageSize)
  const currentPageIndex = Math.min(pageIndex, pageCount - 1)
  const pageReferrals = sortedReferrals.slice(
    currentPageIndex * pageSize,
    (currentPageIndex + 1) * pageSize,
  )
  const firstRow = currentPageIndex * pageSize + 1
  const lastRow = Math.min((currentPageIndex + 1) * pageSize, referrals.length)

  function toggleSort(key: SortKey) {
    setSort((currentSort) => ({
      key,
      direction:
        currentSort.key === key && currentSort.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }))
    setPageIndex(0)
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900">
      <table className="w-full min-w-[960px] divide-y divide-slate-700 text-left">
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
          {pageReferrals.map((referral) => (
            <tr key={referral.referral_id} className="align-top">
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
              {userData && (
                <>
                  <td className="px-5 py-4">
                    <CopyableCode
                      code={
                        userDataByReferralId.get(referral.referral_id)?.code ??
                        null
                      }
                    />
                  </td>
                  <td className="px-5 py-4">
                    <input
                      type="checkbox"
                      aria-label={`Done: ${referral.title}`}
                      checked={
                        userDataByReferralId.get(referral.referral_id)?.done ??
                        false
                      }
                      disabled={savingReferralIds.includes(
                        referral.referral_id,
                      )}
                      onChange={(event) =>
                        onDoneChange?.(
                          referral.referral_id,
                          event.currentTarget.checked,
                        )
                      }
                      className="h-4 w-4 accent-cyan-500"
                    />
                  </td>
                </>
              )}
              <th scope="row" className="px-5 py-4 font-medium text-slate-100">
                {referral.company}
              </th>
              <td className="whitespace-nowrap px-5 py-4">
                <a
                  href={`/referrals/${referral.referral_id}`}
                  className="text-cyan-300 hover:text-cyan-200"
                >
                  View
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-col gap-4 border-t border-slate-700 px-5 py-4 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="referral-page-size">Rows per page</label>
          <select
            id="referral-page-size"
            aria-label="Rows per page"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.currentTarget.value))
              setPageIndex(0)
            }}
            className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-slate-100"
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span>
            Showing {firstRow}–{lastRow} of {referrals.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPageIndex(currentPageIndex - 1)}
            disabled={currentPageIndex === 0}
            className="rounded px-2 py-1 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span>
            Page {currentPageIndex + 1} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPageIndex(currentPageIndex + 1)}
            disabled={currentPageIndex >= pageCount - 1}
            className="rounded px-2 py-1 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
