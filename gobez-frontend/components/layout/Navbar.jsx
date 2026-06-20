'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingBag, Menu, X, User, LogOut } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/lib/auth'

const links = [
  { href: '/shop',     label: 'Shop' },
  { href: '/creators', label: 'Creators' },
  { href: '/winners',  label: 'Winners' },
  { href: '/track',    label: 'Track order' },
]

const adminLinks = [
  { href: '/admin',    label: 'Admin' },
]

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { user, logout, isAuthenticated } = useAuth()

  const handleLogout = () => {
    logout()
    setOpen(false)
  }

  return (
    <nav className="sticky top-0 z-50 bg-bg border-b border-border">
      <div className="flex items-center justify-between px-6 py-5">
        <Link href="/" className="text-bright tracking-[0.4em] uppercase font-medium text-lg">
          Gobez
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-xs tracking-widest uppercase transition-colors ${
                pathname.startsWith(l.href) ? 'text-bright' : 'text-subtle hover:text-light'
              }`}
            >
              {l.label}
            </Link>
          ))}
          {isAuthenticated && adminLinks.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-xs tracking-widest uppercase transition-colors ${
                pathname.startsWith(l.href) ? 'text-bright' : 'text-subtle hover:text-light'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <span className="bg-red text-white text-[10px] tracking-widest px-2 py-1 rounded-sm uppercase font-medium animate-pulse-badge">
            Live
          </span>
          
          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-xs tracking-widest uppercase text-subtle hover:text-light transition-colors"
                >
                  <User size={16} />
                  {user?.first_name || 'Profile'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-xs tracking-widest uppercase text-subtle hover:text-light transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs tracking-widest uppercase text-subtle hover:text-light transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="bg-bright text-bg px-4 py-2 text-xs tracking-widest uppercase rounded-sm hover:bg-light transition-colors"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu */}
          <button
            className="md:hidden text-subtle"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-border bg-surface px-6 py-4 flex flex-col gap-4">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`text-xs tracking-widest uppercase ${
                pathname.startsWith(l.href) ? 'text-bright' : 'text-subtle'
              }`}
            >
              {l.label}
            </Link>
          ))}
          {isAuthenticated && adminLinks.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`text-xs tracking-widest uppercase ${
                pathname.startsWith(l.href) ? 'text-bright' : 'text-subtle'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <div className="border-t border-border pt-4 flex flex-col gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 text-xs tracking-widest uppercase text-subtle"
                >
                  <User size={16} />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-xs tracking-widest uppercase text-subtle text-left"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="text-xs tracking-widest uppercase text-subtle"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="bg-bright text-bg px-4 py-2 text-xs tracking-widest uppercase rounded-sm text-center"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
