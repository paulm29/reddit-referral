import { Link } from '@tanstack/react-router'

import { useState } from 'react'
import {
  Gift,
  Home,
  Info,
  LogOut,
  Menu,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { authClient } from '@/lib/neon-auth'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const closeMenu = () => setIsOpen(false)

  return (
    <>
      <header className="flex items-center bg-gray-800 p-4 text-white shadow-lg">
        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg p-2 transition-colors hover:bg-gray-700 lg:hidden"
          aria-label="Open menu"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          <Menu size={24} />
        </button>
        <h1 className="ml-4 text-xl font-semibold lg:ml-0">
          <Link to="/">
            <img
              src="/beer-money-logo.svg"
              alt="Beer Money"
              className="h-10 w-auto"
            />
          </Link>
        </h1>
        <nav
          aria-label="Desktop navigation"
          className="ml-auto hidden items-center gap-1 lg:flex"
        >
          <NavigationItems variant="horizontal" onNavigate={closeMenu} />
        </nav>
      </header>

      <aside
        className={`fixed top-0 left-0 h-full w-80 bg-gray-900 text-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:hidden`}
        id="mobile-navigation"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Navigation</h2>
          <button
            onClick={closeMenu}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex-1 overflow-y-auto p-4"
        >
          <NavigationItems variant="vertical" onNavigate={closeMenu} />
        </nav>
      </aside>
    </>
  )
}

type NavigationVariant = 'horizontal' | 'vertical'
type NavigationPath =
  | '/'
  | '/about'
  | '/create-account'
  | '/logout'
  | '/profile'
  | '/referrals'

function NavigationItems({
  variant,
  onNavigate,
}: {
  variant: NavigationVariant
  onNavigate: () => void
}) {
  return (
    <>
      <NavigationItem
        to="/"
        icon={<Home size={20} />}
        variant={variant}
        onNavigate={onNavigate}
      >
        Home
      </NavigationItem>
      <NavigationItem
        to="/referrals"
        icon={<Gift size={20} />}
        variant={variant}
        onNavigate={onNavigate}
      >
        Referrals
      </NavigationItem>
      <NavigationItem
        to="/about"
        icon={<Info size={20} />}
        variant={variant}
        onNavigate={onNavigate}
      >
        About
      </NavigationItem>
      <SessionNavigationLinks variant={variant} onNavigate={onNavigate} />
    </>
  )
}

function NavigationItem({
  to,
  icon,
  variant,
  onNavigate,
  children,
}: {
  to: NavigationPath
  icon: ReactNode
  variant: NavigationVariant
  onNavigate: () => void
  children: string
}) {
  const className =
    variant === 'horizontal'
      ? 'flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-gray-700'
      : 'mb-2 flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-800'
  const activeClassName =
    variant === 'horizontal'
      ? 'flex items-center gap-2 rounded-lg bg-cyan-600 px-3 py-2 transition-colors hover:bg-cyan-700'
      : 'mb-2 flex items-center gap-3 rounded-lg bg-cyan-600 p-3 transition-colors hover:bg-cyan-700'

  return (
    <Link
      to={to}
      onClick={onNavigate}
      className={className}
      activeProps={{ className: activeClassName }}
    >
      {icon}
      <span className="font-medium">{children}</span>
    </Link>
  )
}

function SessionNavigationLinks({
  variant,
  onNavigate,
}: {
  variant: NavigationVariant
  onNavigate: () => void
}) {
  if (!authClient) {
    return (
      <CreateAccountNavigationLink variant={variant} onNavigate={onNavigate} />
    )
  }

  return (
    <AuthenticatedNavigationLinks
      client={authClient}
      variant={variant}
      onNavigate={onNavigate}
    />
  )
}

function AuthenticatedNavigationLinks({
  client,
  variant,
  onNavigate,
}: {
  client: NonNullable<typeof authClient>
  variant: NavigationVariant
  onNavigate: () => void
}) {
  const { data: session, isPending } = client.useSession()

  if (isPending) {
    return null
  }

  if (!session?.user) {
    return (
      <CreateAccountNavigationLink variant={variant} onNavigate={onNavigate} />
    )
  }

  return (
    <>
      <NavigationItem
        to="/profile"
        icon={<UserRound size={20} />}
        variant={variant}
        onNavigate={onNavigate}
      >
        Profile
      </NavigationItem>
      <NavigationItem
        to="/logout"
        icon={<LogOut size={20} />}
        variant={variant}
        onNavigate={onNavigate}
      >
        Logout
      </NavigationItem>
    </>
  )
}

function CreateAccountNavigationLink({
  variant,
  onNavigate,
}: {
  variant: NavigationVariant
  onNavigate: () => void
}) {
  return (
    <NavigationItem
      to="/create-account"
      icon={<UserPlus size={20} />}
      variant={variant}
      onNavigate={onNavigate}
    >
      Create account
    </NavigationItem>
  )
}
