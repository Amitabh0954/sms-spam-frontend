import { NavLink } from 'react-router-dom'
import { Shield, MessageSquare, LayoutList, BarChart3, Brain, Sun, Moon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../lib/api'

const navItems = [
  { to: '/', icon: MessageSquare, label: 'Predict', sub: 'Single message' },
  { to: '/batch', icon: LayoutList, label: 'Batch', sub: 'Multi-message' },
  { to: '/models', icon: BarChart3, label: 'Models', sub: 'Compare & metrics' },
  { to: '/explain', icon: Brain, label: 'Intelligence', sub: 'AI explain' },
]

export default function Layout({ children }) {
  const [health, setHealth] = useState(null)
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return window.localStorage.getItem('theme') || 'dark'
  })

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth({ status: 'error' }))
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className="noise-bg flex min-h-screen">
      <div className="scanline" />

      <aside className="sidebar-surface fixed z-10 flex h-full w-64 shrink-0 flex-col border-r border-border backdrop-blur-sm">
        <div className="border-b border-border p-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="glow-accent flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
                <Shield size={18} className="text-accent" />
              </div>
              <div>
                <div className="brand-title text-xl leading-tight">SpamShield</div>
                <div className="brand-meta text-xs font-mono">v3.0 · Groq LLM</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTheme(current => (current === 'dark' ? 'light' : 'dark'))}
              className="theme-switch self-start"
              data-state={theme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-pressed={theme === 'light'}
            >
              <span className="theme-switch-thumb">
                {theme === 'dark' ? <Moon size={13} /> : <Sun size={13} />}
              </span>
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ to, icon: Icon, label, sub }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 ${
                  isActive ? 'soft-button-active border text-accent' : 'soft-button border'
                }`
              }
            >
              <Icon size={16} />
              <div>
                <div className="text-sm font-medium leading-tight">{label}</div>
                <div className="text-xs text-muted transition-colors group-hover:text-text-dim">{sub}</div>
              </div>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${health?.status === 'ok' ? 'animate-pulse bg-success' : 'bg-danger'}`} />
            <span className="text-xs font-mono text-text-dim">
              {health?.status === 'ok' ? 'API Connected' : health?.status === 'error' ? 'API Offline' : 'Connecting...'}
            </span>
          </div>
          {health?.models && <div className="mt-2 text-xs font-mono text-muted">{health.models.length} models loaded</div>}
        </div>
      </aside>

      <main className="app-shell ml-64 min-h-screen flex-1">
        <div className="mx-auto max-w-5xl animate-fade-in p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
