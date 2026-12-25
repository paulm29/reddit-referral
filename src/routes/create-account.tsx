import { createFileRoute } from '@tanstack/react-router'
import { AccountAuthForm } from '@/components/AccountAuthForm'

export const Route = createFileRoute('/create-account')({
  component: CreateAccountPage,
})

function CreateAccountPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <h1 className="mb-1 text-2xl font-semibold">Create account</h1>
          <p className="mb-6 text-sm text-slate-400">
            Create an account or login to manage your own referrals
          </p>
          <AccountAuthForm />
        </section>
      </div>
    </main>
  )
}
