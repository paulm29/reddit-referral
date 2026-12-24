import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { AddReferralForm } from '../components/AddReferralForm'

const authMock = vi.hoisted(() => ({ client: null as unknown }))

vi.mock('../lib/neon-auth', () => ({
  get authClient() {
    return authMock.client
  },
}))

vi.mock('../data/referrals', () => ({
  createReferral: vi.fn(),
}))

describe('AddReferralForm', () => {
  it('does not render for signed-out users', () => {
    authMock.client = {
      useSession: () => ({ data: null, isPending: false }),
    }

    const html = renderToString(<AddReferralForm onCreated={vi.fn()} />)

    expect(html).not.toContain('Add a referral')
  })

  it('renders the new referral fields for signed-in users', () => {
    authMock.client = {
      useSession: () => ({
        data: {
          user: { id: 'user-1' },
          session: { token: 'valid-session-token' },
        },
        isPending: false,
      }),
    }

    const html = renderToString(<AddReferralForm onCreated={vi.fn()} />)

    expect(html).toContain('Add a referral')
    expect(html).toMatch(/<details[^>]*>/)
    expect(html).not.toMatch(/<details[^>]*\bopen(?:[=>\s]|$)/)
    expect(html).toContain('Company')
    expect(html).toContain('Offer title')
    expect(html).toContain('Amount')
    expect(html).not.toContain('name="code"')
  })
})
