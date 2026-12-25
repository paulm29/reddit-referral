import { Navigate, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ProfileDetails } from '@/components/ProfileDetails'
import { UserReferralCodes } from '@/components/UserReferralCodes'
import { getCurrentUserProfile } from '@/data/profile'
import { authClient } from '@/lib/neon-auth'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  if (!authClient) {
    return (
      <ProfilePageLayout>
        <p role="alert" className="text-red-300">
          Neon Auth is not configured.
        </p>
      </ProfilePageLayout>
    )
  }

  return <AuthenticatedProfilePage client={authClient} />
}

function AuthenticatedProfilePage({
  client,
}: {
  client: NonNullable<typeof authClient>
}) {
  const { data: session, isPending } = client.useSession()
  const userId = session?.user.id
  const sessionToken = session?.session.token
  const [profile, setProfile] = useState<Awaited<
    ReturnType<typeof getCurrentUserProfile>
  > | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    if (!sessionToken) {
      setProfile(null)
      setProfileError(
        userId ? 'No authenticated session token is available.' : null,
      )
      setProfileLoading(false)

      return () => {
        active = false
      }
    }

    setProfile(null)
    setProfileError(null)
    setProfileLoading(true)

    void getCurrentUserProfile({ data: { token: sessionToken } })
      .then((result) => {
        if (active) {
          setProfile(result)
        }
      })
      .catch(() => {
        if (active) {
          setProfileError('Profile details could not be loaded. Try again.')
        }
      })
      .finally(() => {
        if (active) {
          setProfileLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [userId, sessionToken])

  if (isPending) {
    return (
      <ProfilePageLayout>
        <p role="status">Checking your session...</p>
      </ProfilePageLayout>
    )
  }

  if (!session?.user) {
    return <Navigate to="/" />
  }

  return (
    <ProfilePageLayout>
      {profileLoading ? (
        <p role="status">Loading your profile...</p>
      ) : profileError ? (
        <p role="alert" className="text-red-300">
          {profileError}
        </p>
      ) : profile ? (
        <>
          {sessionToken && <UserReferralCodes token={sessionToken} />}
          <div className="mt-8">
            <ProfileDetails profile={profile} />
          </div>
        </>
      ) : (
        <p role="alert" className="text-red-300">
          Profile details are unavailable.
        </p>
      )}
    </ProfilePageLayout>
  )
}

function ProfilePageLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Reddit Referral
        </p>
        <h1 className="mb-8 text-3xl font-bold tracking-tight">Your profile</h1>
        {children}
      </div>
    </main>
  )
}
