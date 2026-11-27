import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'
import { getOfferStatus } from '../types'
import { ResetDemoButton } from './ResetDemoButton'

export function Layout({ children }: { children: ReactNode }) {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const reservations = useSokoSafiStore((s) => s.reservations)

  const activeCount = offers.filter((o) => getOfferStatus(o, now) === 'active').length
  const pendingPickups = reservations.filter((r) => r.status === 'reserved').length

  const navLinks = [
    { to: '/', label: 'Home', end: true, count: null },
    { to: '/browse', label: 'Browse Offers', end: false, count: activeCount > 0 ? activeCount : null },
    { to: '/shop', label: 'Shop Portal', end: false, count: pendingPickups > 0 ? pendingPickups : null },
    { to: '/impact', label: 'Impact', end: false, count: null },
  ]

  return (
    <>
      <a href="#main-content" className="visually-hidden">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="site-header__bar">
          <NavLink to="/" className="brand">
            <span className="brand__name">SokoSafi</span>
            <span className="brand__tagline">Good food, rescued in time</span>
          </NavLink>
          <nav className="main-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `main-nav__link${isActive ? ' is-active' : ''}`}
              >
                <span>{link.label}</span>
                {link.count !== null && <span className="nav-pill">{link.count}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <ResetDemoButton />
          </div>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="site-footer">
        <p style={{ margin: 0 }}>
          SokoSafi is a prototype built for the GDG Pwani Builders Challenge. Demo data is stored only in this
          browser and is not shared across devices or with real shops.
        </p>
      </footer>
    </>
  )
}
