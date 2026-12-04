import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import NotificationBell from '../NotificationBell'
import GlobalSearchModal from '../GlobalSearchModal'
import { calculateProfileCompleteness } from '../ProfileCompletionWidget'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/alumni', label: 'Alumni Directory', icon: '🎓' },
  { to: '/mentorship', label: 'Mentorship', icon: '🤝' },
  { to: '/feed', label: 'Feed', icon: '📰' },
  { to: '/community/discussions', label: 'Community', icon: '💬' },
  { to: '/events', label: 'Events', icon: '📅' },
  { to: '/connections', label: 'Connections', icon: '👥' },
  { to: '/chat', label: 'Messages', icon: '✉️' },
]

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Vidyapith' },
  { to: '/alumni', label: 'Explore Alumni' },
  { to: '/events', label: 'Events' },
]

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Admin Console', icon: '🛡️' },
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/alumni', label: 'Alumni Directory', icon: '🎓' },
  { to: '/feed', label: 'Feed', icon: '📰' },
  { to: '/events', label: 'Events', icon: '📅' },
]

export default function Header() {
  const { isAuthenticated, user, profile, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  const navItems = !isAuthenticated
    ? PUBLIC_NAV_ITEMS
    : user?.role === 'ADMIN'
    ? ADMIN_NAV_ITEMS
    : NAV_ITEMS

  const { percentage } = calculateProfileCompleteness(user, profile)

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close mobile menu on route change
  const handleLogout = async () => {
    await logout()
    setUserDropdownOpen(false)
    setMenuOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `relative text-xs sm:text-sm font-semibold transition-all py-1 px-2.5 rounded-lg flex items-center gap-1.5 ${
      isActive
        ? 'text-primary bg-primary-subtle font-bold shadow-2xs'
        : 'text-text-muted hover:text-text hover:bg-surface-alt/70'
    }`

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/95 backdrop-blur-md transition-all">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
          {/* Logo Brand */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white font-serif font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
                A
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight text-primary font-serif leading-none">
                  ALUMORA
                </span>
                <span className="text-[10px] font-medium tracking-wider uppercase text-text-subtle mt-0.5">
                  Gujarat Vidyapith Network
                </span>
              </div>
            </Link>

            {/* Desktop Quick Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="hidden lg:flex items-center gap-2.5 rounded-xl border border-border/80 bg-surface-alt/60 px-3.5 py-1.5 text-xs text-text-muted hover:bg-surface-alt hover:text-text transition-all cursor-pointer w-64"
            >
              <svg className="h-4 w-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="flex-1 text-left">Search network...</span>
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-mono text-text-subtle">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Primary">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.icon && <span className="text-xs">{item.icon}</span>}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Action Area */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search icon button for tablets / mobile */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl text-text-muted hover:bg-surface-alt hover:text-text transition-colors"
              aria-label="Search"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {isAuthenticated ? (
              <>
                <NotificationBell />

                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen((o) => !o)}
                    aria-expanded={userDropdownOpen}
                    aria-haspopup="true"
                    className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-surface-alt transition-colors cursor-pointer"
                  >
                    <Avatar
                      name={user?.fullName}
                      src={profile?.avatarUrl}
                      size="sm"
                      verified={profile?.verified}
                      bordered
                    />
                    <div className="hidden sm:flex flex-col text-left">
                      <span className="text-xs font-bold text-text truncate max-w-[120px]">
                        {user?.fullName?.split(' ')[0]}
                      </span>
                      <span className="text-[10px] font-medium text-text-subtle uppercase tracking-wider">
                        {user?.role}
                      </span>
                    </div>
                    <svg className="hidden sm:block h-3.5 w-3.5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-border bg-surface shadow-xl py-2 z-50 animate-scaleUp">
                      {/* User Bio Header */}
                      <div className="px-4 py-3 border-b border-border/80">
                        <p className="text-sm font-bold text-text truncate">{user?.fullName}</p>
                        <p className="text-xs text-text-muted truncate">{user?.email}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <Badge
                            variant={user?.role === 'STUDENT' ? 'student' : user?.role === 'ALUMNI' ? 'alumni' : 'admin'}
                            size="sm"
                          >
                            {user?.role === 'STUDENT' ? '🎓 Student' : user?.role === 'ALUMNI' ? '🏛️ Alumni' : '🛡️ Admin'}
                          </Badge>
                          {user?.role !== 'ADMIN' && (
                            <span className="text-[11px] font-semibold text-primary">
                              {percentage}% profile
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dropdown Links */}
                      <div className="py-1">
                        <Link
                          to="/dashboard"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
                        >
                          <span>🏠</span>
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
                        >
                          <span>👤</span>
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to="/connections"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
                        >
                          <span>👥</span>
                          <span>Connections</span>
                        </Link>
                        <Link
                          to="/notifications/preferences"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text hover:bg-surface-alt transition-colors"
                        >
                          <span>⚙️</span>
                          <span>Settings &amp; Email</span>
                        </Link>
                        {user?.role === 'ADMIN' && (
                          <Link
                            to="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-primary hover:bg-surface-alt transition-colors"
                          >
                            <span>🛡️</span>
                            <span>Admin Console</span>
                          </Link>
                        )}
                      </div>

                      {/* Logout */}
                      <div className="border-t border-border/80 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-semibold text-error hover:bg-error-light/50 transition-colors text-left cursor-pointer"
                        >
                          <span>🚪</span>
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button as={Link} to="/login" variant="ghost" size="sm">
                  Log in
                </Button>
                <Button as={Link} to="/register" variant="primary" size="sm">
                  Join Alumora
                </Button>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              className="xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl text-text hover:bg-surface-alt transition-colors"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-border bg-surface px-4 py-5 xl:hidden shadow-lg animate-fadeIn"
          >
            <nav className="flex flex-col gap-1.5" aria-label="Mobile">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.icon && <span className="text-base mr-1">{item.icon}</span>}
                  <span className="text-sm font-semibold">{item.label}</span>
                </NavLink>
              ))}

              {!isAuthenticated && (
                <div className="mt-4 flex flex-col gap-2 pt-3 border-t border-border">
                  <Button as={Link} to="/login" variant="outline" size="md" onClick={() => setMenuOpen(false)}>
                    Log in
                  </Button>
                  <Button as={Link} to="/register" variant="primary" size="md" onClick={() => setMenuOpen(false)}>
                    Join Alumora
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />
    </>
  )
}
