import { useState } from 'react'
import type { FormEvent } from 'react'
import { createReferral } from '@/data/referrals'
import { authClient } from '@/lib/neon-auth'

export function AddReferralForm({
  onCreated,
}: {
  onCreated: () => Promise<void>
}) {
  if (!authClient) {
    return null
  }

  return (
    <AuthenticatedAddReferralForm client={authClient} onCreated={onCreated} />
  )
}

function AuthenticatedAddReferralForm({
  client,
  onCreated,
}: {
  client: NonNullable<typeof authClient>
  onCreated: () => Promise<void>
}) {
  const { data: session, isPending } = client.useSession()
  const token = session?.session.token

  if (isPending || !session?.user || !token) {
    return null
  }

  return <AddReferralFormFields token={token} onCreated={onCreated} />
}

function AddReferralFormFields({
  token,
  onCreated,
}: {
  token: string
  onCreated: () => Promise<void>
}) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setIsSaving(true)
    setError(null)
    setMessage(null)

    try {
      const result = await createReferral({
        data: {
          token,
          company: String(formData.get('company') ?? ''),
          title: String(formData.get('title') ?? ''),
          amount: String(formData.get('amount') ?? ''),
          description: String(formData.get('description') ?? ''),
          instructions: String(formData.get('instructions') ?? ''),
          offerUrl: String(formData.get('offerUrl') ?? ''),
          code: String(formData.get('code') ?? ''),
        },
      })

      if (result.status === 'duplicate') {
        setError('That referral code is already in use.')
        return
      }

      form.reset()
      setMessage('Referral added.')

      try {
        await onCreated()
      } catch {
        setError(
          'Referral added, but the list could not refresh. Reload the page.',
        )
      }
    } catch {
      setError('Could not add this referral. Check the details and try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <details className="mb-8 rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <summary className="cursor-pointer text-xl font-semibold marker:text-cyan-400">
        Add a referral
      </summary>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Company
          <input
            name="company"
            type="text"
            maxLength={255}
            required
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Offer title
          <input
            name="title"
            type="text"
            maxLength={255}
            required
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Amount
          <input
            name="amount"
            type="number"
            min={0}
            step={1}
            required
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Referral code
          <input
            name="code"
            type="text"
            maxLength={255}
            required
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Description
          <textarea
            name="description"
            maxLength={5000}
            required
            rows={3}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Instructions (optional)
          <textarea
            name="instructions"
            maxLength={5000}
            rows={3}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Offer URL (optional)
          <input
            name="offerUrl"
            type="url"
            maxLength={2048}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-cyan-600 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? 'Adding...' : 'Add referral'}
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-300">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-4 text-sm text-emerald-300">
          {message}
        </p>
      )}
    </details>
  )
}
