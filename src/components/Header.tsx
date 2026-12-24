import { Link } from '@tanstack/react-router'

import { useState } from 'react'
import { Gift, Home, Info, Menu, UserRound, X } from 'lucide-react'
import { authClient } from '@/lib/neon-auth'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <header className="p-4 flex items-center bg-gray-800 text-white shadow-lg">
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <h1 className="ml-4 text-xl font-semibold">
          <Link to="/">
            <img
              src="/beer-money-logo.svg"
              alt="Beer Money"
              className="h-10 w-auto"
            />
          </Link>
        </h1>
      </header>

      <aside
        className={`fixed top-0 left-0 h-full w-80 bg-gray-900 text-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Navigation</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 transition-colors mb-2',
            }}
          >
            <Home size={20} />
            <span className="font-medium">Home</span>
          </Link>

          <Link
            to="/referrals"
            onClick={() => setIsOpen(false)}
            className="mb-2 flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-800"
            activeProps={{
              className:
                'mb-2 flex items-center gap-3 rounded-lg bg-cyan-600 p-3 transition-colors hover:bg-cyan-700',
            }}
          >
            <Gift size={20} />
            <span className="font-medium">Referrals</span>
          </Link>

          <ProfileNavigationLink onClick={() => setIsOpen(false)} />

          <Link
            to="/about"
            onClick={() => setIsOpen(false)}
            className="mb-2 flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-800"
            activeProps={{
              className:
                'mb-2 flex items-center gap-3 rounded-lg bg-cyan-600 p-3 transition-colors hover:bg-cyan-700',
            }}
          >
            <Info size={20} />
            <span className="font-medium">About</span>
          </Link>
        </nav>
      </aside>
    </>
  )
}

function ProfileNavigationLink({ onClick }: { onClick: () => void }) {
  if (!authClient) {
    return null
  }

  return (
    <AuthenticatedProfileNavigationLink client={authClient} onClick={onClick} />
  )
}

function AuthenticatedProfileNavigationLink({
  client,
  onClick,
}: {
  client: NonNullable<typeof authClient>
  onClick: () => void
}) {
  const { data: session, isPending } = client.useSession()

  if (isPending || !session?.user) {
    return null
  }

  return (
    <Link
      to="/profile"
      onClick={onClick}
      className="mb-2 flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-800"
      activeProps={{
        className:
          'mb-2 flex items-center gap-3 rounded-lg bg-cyan-600 p-3 transition-colors hover:bg-cyan-700',
      }}
    >
      <UserRound size={20} />
      <span className="font-medium">Profile</span>
    </Link>
  )
}
