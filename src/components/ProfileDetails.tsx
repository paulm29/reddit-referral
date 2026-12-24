import type { UserProfile } from '@/data/profile'

export function ProfileDetails({ profile }: { profile: UserProfile }) {
  const details: Array<[string, string]> = [
    ['User ID', profile.id],
    ['Name', profile.name],
    ['Email', profile.email],
    ['Email verified', profile.email_verified ? 'Yes' : 'No'],
    ['Profile image', profile.image ?? 'Not set'],
    ['Created', profile.created_at],
    ['Updated', profile.updated_at],
    ['Role', profile.role ?? 'Not set'],
    [
      'Banned',
      profile.banned === null ? 'Not set' : profile.banned ? 'Yes' : 'No',
    ],
    ['Ban reason', profile.ban_reason ?? 'Not set'],
    ['Ban expires', profile.ban_expires ?? 'Not set'],
  ]

  return (
    <dl className="divide-y divide-slate-700 rounded-2xl border border-slate-700 bg-slate-900 px-6">
      {details.map(([label, value]) => (
        <div
          key={label}
          className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4"
        >
          <dt className="font-semibold text-slate-200">{label}</dt>
          <dd className="break-all text-slate-300">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
