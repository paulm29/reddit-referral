import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ReferralCodeForm } from '../components/ReferralCodeForm'

const authMock = vi.hoisted(() => ({ client: null as unknown }))

vi.mock('../lib/neon-auth', () => ({
  get authClient() {
    return authMock.client
  },
}))

vi.mock('../data/referrals', () => ({
  addUserReferralCode: vi.fn(),
}))

describe('ReferralCodeForm', () => {
  it('does not render for signed-out users', () => {
    authMock.client = {
      useSession: () => ({ data: null, isPending: false }),
    }

    const html = renderToString(<ReferralCodeForm referralId={7} />)

    expect(html).not.toContain('Add your referral code')
  })

  it('renders for signed-in users with a session token', () => {
    authMock.client = {
      useSession: () => ({
        data: {
          user: { id: 'user-1' },
          session: { token: 'valid-session-token' },
        },
        isPending: false,
      }),
    }

    const html = renderToString(<ReferralCodeForm referralId={7} />)

    expect(html).toContain('Add your referral code')
    expect(html).toContain('Enter your referral code')
  })
})
