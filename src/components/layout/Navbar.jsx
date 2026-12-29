import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, ShieldCheck, X } from 'lucide-react'
import { SITE_CONFIG } from '../../config/siteConfig'
import { useAuth } from '../../context/AuthContext'

const NAV_LINKS = [
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Education', href: '/#education' },
  { label: 'Contact', href: '/#contact' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { user, isAdmin } = useAuth()

  const isAdminArea = location.pathname.startsWith('/admin')

  const handleNavClick = () => {
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-navy-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={handleNavClick}
          className="group flex items-center gap-2.5 text-white focus:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-navy-800 text-xs font-bold tracking-tight text-electric-300 transition-colors group-hover:border-electric-400/60">
            {SITE_CONFIG.shortName}
          </span>
          <span className="text-sm font-semibold tracking-tight sm:text-base">
            {SITE_CONFIG.name}
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {!isAdminArea &&
            NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800/80 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          {isAdminArea && (
            <>
              <Link
                to="/"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800/80 hover:text-white"
              >
                View Portfolio
              </Link>
              <Link
                to="/admin/upload"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800/80 hover:text-white"
              >
                Upload Project
              </Link>
            </>
          )}
          <div className="ml-2 h-5 w-px bg-slate-800" aria-hidden="true" />
          <Link
            to={user && isAdmin ? '/admin' : '/admin/login'}
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-navy-800/70 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-all hover:border-electric-400/50 hover:text-electric-300"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-electric-400" />
            {user && isAdmin ? 'Dashboard' : 'Admin'}
          </Link>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-navy-900/80 text-slate-200 transition-colors hover:border-electric-400/40 hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-800/70 bg-navy-950/95 px-4 py-4 backdrop-blur-xl animate-fade-in md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {!isAdminArea &&
              NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={handleNavClick}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            {isAdminArea && (
              <>
                <Link
                  to="/"
                  onClick={handleNavClick}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
                >
                  View Portfolio
                </Link>
                <Link
                  to="/admin/upload"
                  onClick={handleNavClick}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
                >
                  Upload Project
                </Link>
              </>
            )}
            <Link
              to={user && isAdmin ? '/admin' : '/admin/login'}
              onClick={handleNavClick}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-electric-400/30 bg-electric-500/15 px-3 py-2.5 text-sm font-semibold text-electric-300 transition-colors hover:bg-electric-500/25"
            >
              <ShieldCheck className="h-4 w-4" />
              {user && isAdmin ? 'Admin Dashboard' : 'Admin Login'}
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
