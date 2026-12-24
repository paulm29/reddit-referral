import { useState } from 'react'
import type { FormEvent } from 'react'
import { addUserReferralCode } from '@/data/referrals'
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
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setError(null)
    setMessage(null)

    try {
      const result = await addUserReferralCode({
        data: { referralId, code, token },
      })

      if (result.status === 'added') {
        setCode('')
        setMessage('Your referral code was added.')
      } else if (result.status === 'duplicate') {
        setError('That referral code has already been added.')
      } else {
        setError('This referral is no longer available.')
      }
    } catch {
      setError('Could not add your referral code. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="mt-8 border-t border-slate-700 pt-6">
      <h2 className="mb-4 text-xl font-semibold">Add your referral code</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={`user-referral-code-${referralId}`}>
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
          {isSaving ? 'Adding...' : 'Add code'}
        </button>
      </form>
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
