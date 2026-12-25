import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  addUserReferralCode,
  getUserReferralCode,
  updateUserReferralCode,
} from '@/data/referrals'
import { authClient } from '@/lib/neon-auth'

export function ReferralCodeForm({ referralId }: { referralId: number }) {
  if (!authClient) {
    return null
  }

  return (
    <AuthenticatedReferralCodeForm
      client={authClient}
      referralId={referralId}
    />
  )
}

function AuthenticatedReferralCodeForm({
  client,
  referralId,
}: {
  client: NonNullable<typeof authClient>
  referralId: number
}) {
  const { data: session, isPending } = client.useSession()
  const token = session?.session.token

  if (isPending || !session?.user || !token) {
    return null
  }

  return <ReferralCodeFormFields referralId={referralId} token={token} />
}

function ReferralCodeFormFields({
  referralId,
  token,
}: {
  referralId: number
  token: string
}) {
  const [code, setCode] = useState('')
  const [existingCode, setExistingCode] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setIsLoading(true)
    setLoadError(null)
    setError(null)
    setMessage(null)
    setCode('')
    setExistingCode(null)

    void getUserReferralCode({ data: { referralId, token } })
      .then((currentCode) => {
        if (active) {
          setExistingCode(currentCode)
          setCode(currentCode ?? '')
        }
      })
      .catch(() => {
        if (active) {
          setLoadError('Your referral code could not be loaded.')
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [referralId, token])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setError(null)
    setMessage(null)

    try {
      const result = existingCode
        ? await updateUserReferralCode({
            data: { referralId, code, token },
          })
        : await addUserReferralCode({
            data: { referralId, code, token },
          })

      if (result.status === 'added' || result.status === 'updated') {
        setExistingCode(result.code)
        setCode(result.code)
        setMessage(
          result.status === 'added'
            ? 'Your referral code was added.'
            : 'Your referral code was updated.',
        )
      } else if (result.status === 'duplicate') {
        setError('That referral code has already been added.')
      } else if (existingCode) {
        setError(
          'Your referral code could not be found. Reload the page and try again.',
        )
      } else {
        setError('This referral is no longer available.')
      }
    } catch {
      setError(
        existingCode
          ? 'Could not update your referral code. Please try again.'
          : 'Could not add your referral code. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="mt-8 border-t border-slate-700 pt-6">
      <h2 className="mb-4 text-xl font-semibold">
        {isLoading
          ? 'Your referral code'
          : existingCode
            ? 'Edit your referral code'
            : 'Add your referral code'}
      </h2>
      {isLoading ? (
        <p role="status">Loading your referral code...</p>
      ) : loadError ? (
        <p role="alert" className="text-sm text-red-300">
          {loadError} Reload the page and try again.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label
            className="sr-only"
            htmlFor={`user-referral-code-${referralId}`}
          >
            Your referral code
          </label>
          <input
            id={`user-referral-code-${referralId}`}
            name="code"
            type="text"
            maxLength={255}
            required
            value={code}
            onChange={(event) => setCode(event.currentTarget.value)}
            placeholder="Enter your referral code"
            className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={isSaving || !code.trim()}
            className="rounded-lg bg-cyan-600 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving
              ? existingCode
                ? 'Saving...'
                : 'Adding...'
              : existingCode
                ? 'Save code'
                : 'Add code'}
          </button>
        </form>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-3 text-sm text-emerald-300">
          {message}
        </p>
      )}
    </section>
  )
}
