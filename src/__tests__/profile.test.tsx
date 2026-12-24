import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ProfileDetails } from '../components/ProfileDetails'

describe('ProfileDetails', () => {
  it('renders the user fields read from Neon Auth', () => {
    const html = renderToString(
      <ProfileDetails
        profile={{
          id: '3461851a-af73-4b2f-91a4-bec7b7208cd4',
          name: 'Referral User',
          email: 'user@example.com',
          email_verified: true,
          image: 'https://example.com/avatar.png',
          created_at: '2026-01-01 00:00:00+00',
          updated_at: '2026-01-02 00:00:00+00',
          role: 'user',
          banned: false,
          ban_reason: null,
          ban_expires: null,
        }}
      />,
    )

    expect(html).toContain('Referral User')
    expect(html).toContain('user@example.com')
    expect(html).toContain('Email verified')
    expect(html).toContain('3461851a-af73-4b2f-91a4-bec7b7208cd4')
    expect(html).toContain('Not set')
  })
})
