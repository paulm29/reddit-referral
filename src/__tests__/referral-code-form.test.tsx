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
  getUserReferralCode: vi.fn(),
  updateUserReferralCode: vi.fn(),
}))

describe('ReferralCodeForm', () => {
  it('does not render for signed-out users', () => {
    authMock.client = {
      useSession: () => ({ data: null, isPending: false }),
    }

    const html = renderToString(<ReferralCodeForm referralId={7} />)

    expect(html).not.toContain('Add your referral code')
  })

  it('loads the signed-in user code before showing the add or edit form', () => {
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

    expect(html).toContain('Your referral code')
    expect(html).toContain('Loading your referral code...')
    expect(html).not.toContain('name="code"')
  })
})
