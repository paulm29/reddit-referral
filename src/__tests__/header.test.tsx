import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import Header from '../components/Header'
import type { ReactNode } from 'react'

const authMock = vi.hoisted(() => ({ client: null as unknown }))

vi.mock('../lib/neon-auth', () => ({
  get authClient() {
    return authMock.client
  },
}))

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

describe('Header account navigation', () => {
  it('renders desktop navigation and a mobile hamburger menu', () => {
    authMock.client = null

    const html = renderToString(<Header />)

    expect(html).toContain('aria-label="Desktop navigation"')
    expect(html).toContain('lg:flex')
    expect(html).toContain('aria-label="Mobile navigation"')
    expect(html).toContain('aria-label="Open menu"')
    expect(html).toContain('lg:hidden')
  })

  it('shows Create account when the user is signed out', () => {
    authMock.client = {
      useSession: () => ({ data: null, isPending: false }),
    }

    const html = renderToString(<Header />)

    expect(html).toContain('href="/create-account"')
    expect(html).toContain('Create account')
    expect(html).not.toContain('href="/logout"')
  })

  it('shows Logout when the user is signed in', () => {
    authMock.client = {
      useSession: () => ({
        data: { user: { id: '3461851a-af73-4b2f-91a4-bec7b7208cd4' } },
        isPending: false,
      }),
    }

    const html = renderToString(<Header />)

    expect(html).toContain('href="/logout"')
    expect(html).toContain('Logout')
    expect(html).not.toContain('href="/create-account"')
  })
})
