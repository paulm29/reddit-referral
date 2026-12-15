import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { App } from '../routes/index'

vi.mock('../lib/neon-auth', () => ({
  authClient: {
    getSession: () => Promise.resolve({ data: null, error: null }),
    signIn: { email: () => Promise.resolve({ data: null, error: null }) },
    signUp: { email: () => Promise.resolve({ data: null, error: null }) },
    signOut: () => Promise.resolve({ data: null, error: null }),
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
  it('renders the Neon Auth and Postgres setup', () => {
    const html = renderToString(<App />)

    expect(html).toContain('Neon services are ready to connect')
    expect(html).toContain('Neon Auth')
    expect(html).toContain('Neon Postgres')
  })
})
