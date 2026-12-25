import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { App } from '../routes/index'

const authMock = vi.hoisted(() => ({ client: null as unknown }))

vi.mock('../lib/neon-auth', () => ({
  get authClient() {
    return authMock.client
  },
}))

vi.mock('../data/neon', () => ({
  getNeonDatabaseStatus: () =>
    Promise.resolve({
      database: 'neondb',
      serverTime: '2026-01-01 00:00:00+00',
    }),
}))

describe('Home route', () => {
  it('renders account management without the Postgres section', () => {
    authMock.client = {
      getSession: () => Promise.resolve({ data: null, error: null }),
      useSession: () => ({ data: null, isPending: false }),
      signIn: { email: () => Promise.resolve({ data: null, error: null }) },
      signUp: { email: () => Promise.resolve({ data: null, error: null }) },
      signOut: () => Promise.resolve({ data: null, error: null }),
    }

    const html = renderToString(
      <App
        referralResult={{
          status: 'loaded',
          referrals: [
            {
              referral_id: 7,
              company: 'Example Company',
              title: 'First referral',
              amount: 10,
              description: 'A discount for new customers',
              instructions: 'Use code WELCOME7 at checkout.',
              offer_url: 'https://example.com/offers/welcome',
              code: 'WELCOME7',
            },
          ],
        }}
      />,
    )

    expect(html).toContain('Home')
    expect(html).toContain('WELCOME7')
    expect(html.indexOf('Available referrals')).toBeLessThan(
      html.indexOf('Login'),
    )
    expect(html).toContain('Login')
    expect(html).not.toContain('Neon Postgres')
  })

  it('renders the page with an explicit warning when Neon Auth is unconfigured', () => {
    authMock.client = null

    const html = renderToString(<App referralResult={{ status: 'error' }} />)

    expect(html).toContain('Neon Auth is not configured')
    expect(html).toContain('VITE_NEON_AUTH_URL')
    expect(html).toContain('Referral data could not be loaded')
    expect(html).not.toContain('Neon Postgres')
  })
})
