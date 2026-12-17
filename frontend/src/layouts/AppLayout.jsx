import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { BarChart3, FileText, FolderOpen, LayoutDashboard, Moon, Rss, Search, Settings, Sun } from 'lucide-react'
import useTheme from '../hooks/useTheme.js'

const nav = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/cari', 'Cari', Search],
  ['/sumber', 'Sumber', Rss],
  ['/intelligence', 'Intelligence', BarChart3],
  ['/studio', 'Studio', FileText],
  ['/riset', 'Riset', FolderOpen],
  ['/admin', 'Admin', Settings],
]

export default function AppLayout() {
  const [theme, toggle] = useTheme()
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  function submit(e) {
    e.preventDefault()
    navigate(`/cari?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <div className="min-h-screen md:pl-56">
      <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-56 md:flex-col md:border-r md:border-t-0 md:p-3">
        <p className="hidden px-3 py-4 font-serif text-lg font-bold leading-tight md:block">News Intelligence Portal</p>
        {nav.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
            `flex min-w-18 flex-1 flex-col items-center gap-1 px-2 py-2 text-xs md:flex-none md:flex-row md:gap-3 md:rounded-md md:px-3 md:py-2.5 md:text-base ${isActive ? 'font-bold text-accent md:bg-bg' : 'text-muted'}`}>
            <Icon size={20} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <header className="flex items-center gap-2 border-b border-line bg-surface p-3 md:px-8">
        <form onSubmit={submit} role="search" className="flex-1">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari berita" placeholder="Cari judul, tokoh, lembaga" className="field max-w-xl" />
        </form>
        <button type="button" onClick={toggle} className="btn" aria-label={theme === 'dark' ? 'Pakai mode terang' : 'Pakai mode gelap'}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      <main className="mx-auto max-w-6xl p-4 pb-24 md:p-8">
        <Outlet />
      </main>
    </div>
  )
}
