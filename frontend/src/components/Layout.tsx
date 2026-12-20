import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Sparkles, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { api } from '../api'

const NAV = [
  { to: '/assistant', label: 'Assistant' },
  { to: '/quick-check', label: 'Quick check' },
  { to: '/schemes', label: 'Schemes' },
  { to: '/evals', label: 'Evals' },
  { to: '/roadmap', label: 'Roadmap & impact' },
  { to: '/trust', label: 'Trust & privacy' },
]

export function Logo() {
  return (
    <NavLink to="/" className="flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#0f5c55" />
        <g fill="#f6b23c">
          {[20, 32, 44].flatMap((x) => [20, 32, 44].map((y) => (x === 32 && y === 32 ? null : <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />)))}
        </g>
        <circle cx="32" cy="32" r="6" fill="#fff" />
      </svg>
      <span className="leading-tight">
        <span className="block text-[1.05rem] font-extrabold tracking-tight text-ink">Scheme Saathi</span>
        <span className="block text-[0.7rem] font-medium text-ink-soft">திட்டத் துணை · ಯೋಜನೆ ಸಂಗಾತಿ</span>
      </span>
    </NavLink>
  )
}

export function Layout() {
  const [mode, setMode] = useState<'live' | 'demo' | null>(null)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    api.health().then((h) => setMode(h.mode)).catch(() => setMode(null))
  }, [])
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="glass sticky top-0 z-40 border-b border-line/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  clsx('rounded-full px-3.5 py-2 text-sm font-semibold transition', isActive ? 'bg-teal-900 text-white' : 'text-ink-soft hover:bg-sand hover:text-ink')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {mode && (
              <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', mode === 'live' ? 'bg-ok-soft text-ok ring-ok/20' : 'bg-marigold-soft text-[#8a5a07] ring-marigold/30')}>
                <span className={clsx('h-1.5 w-1.5 rounded-full', mode === 'live' ? 'bg-ok animate-pulse' : 'bg-marigold')} />
                {mode === 'live' ? 'Claude live' : 'Demo mode'}
              </span>
            )}
          </div>
          <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t border-line px-5 py-3 md:hidden">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="rounded-xl px-3 py-2 font-semibold text-ink hover:bg-sand">
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-sand/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-ink-soft md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="max-w-2xl">
            <span className="font-semibold text-ink">Phase 1 prototype.</span> Eligibility rules are checked against public sources but not yet confirmed with government offices. Not affiliated with any government department.
          </p>
          <p className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> Built with Claude · Rules decide, Claude explains
          </p>
        </div>
      </footer>
    </div>
  )
}
