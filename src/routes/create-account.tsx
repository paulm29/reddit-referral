import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AccountAuthForm } from '@/components/AccountAuthForm'

export const Route = createFileRoute('/create-account')({
  component: CreateAccountPage,
})

function CreateAccountPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <h1 className="mb-1 text-2xl font-semibold">
            {isAuthenticated ? 'Logged in' : 'Login'}
          </h1>
          {!isAuthenticated && (
            <p className="mb-6 text-sm text-slate-400">
              Create an account or login to create new referrals or add your own
              code to an existing referral.
            </p>
          )}
          <AccountAuthForm onAuthenticatedChange={setIsAuthenticated} />
        </section>
      </div>
    </main>
  )
}
