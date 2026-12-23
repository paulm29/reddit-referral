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
  it('renders the Neon Auth setup without the Postgres section', () => {
    authMock.client = {
      getSession: () => Promise.resolve({ data: null, error: null }),
      signIn: { email: () => Promise.resolve({ data: null, error: null }) },
      signUp: { email: () => Promise.resolve({ data: null, error: null }) },
      signOut: () => Promise.resolve({ data: null, error: null }),
    }

    const html = renderToString(<App />)

    expect(html).toContain('Neon services are ready to connect')
    expect(html).toContain('Neon Auth')
    expect(html).not.toContain('Neon Postgres')
  })

  it('renders the page with an explicit warning when Neon Auth is unconfigured', () => {
    authMock.client = null

    const html = renderToString(<App />)

    expect(html).toContain('Neon Auth is not configured')
    expect(html).toContain('VITE_NEON_AUTH_URL')
    expect(html).not.toContain('Neon Postgres')
  })
})
