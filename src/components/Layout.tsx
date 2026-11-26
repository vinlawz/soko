import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { ResetDemoButton } from './ResetDemoButton'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/browse', label: 'Browse Offers' },
  { to: '/shop', label: 'Shop Portal' },
  { to: '/impact', label: 'Impact' },
]

export function Layout({ children }: { children: ReactNode }) {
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
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `main-nav__link${isActive ? ' is-active' : ''}`}
              >
                {link.label}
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
