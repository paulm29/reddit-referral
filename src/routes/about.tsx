import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">About</h1>
        <section className="mb-6 max-w-3xl">
          <h2 className="mb-2 text-2xl font-semibold">
            Why this site was created
          </h2>
          <p className="text-slate-300">
            Other subreddits have turned into time-wasting spam full of low
            value opportunities. This site prevents the same happening.
          </p>
        </section>
        <div className="max-w-3xl space-y-4 text-slate-300">
          <p>
            This site works with{' '}
            <a
              href="https://www.reddit.com/r/AussieBeerMoney"
              className="text-cyan-300 underline hover:text-cyan-200"
            >
              /r/AussieBeerMoney/
            </a>{' '}
            to facilitate sharing of referrals and referral codes without the
            spam and disorganisation found on other subreddits.
          </p>
          <p>
            As a user with an account, you can create new referrals or add your
            own code to an existing referral.
          </p>
          <p>
            Codes for a referral are shown at random as stored in the site&apos;s
            database. This eliminates the spam problem.
          </p>
          <p>
            This site is a work in progress. Send bugs and feedback to the{' '}
            <a
              href="https://www.reddit.com/r/AussieBeerMoney/"
              className="text-cyan-300 underline hover:text-cyan-200"
            >
              /r/AussieBeerMoney mods
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  )
}
