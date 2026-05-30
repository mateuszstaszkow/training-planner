import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  AppleIcon,
  CalendarIcon,
  DumbbellIcon,
  HeartIcon,
  HomeIcon,
  TargetIcon,
} from './Icons'

const nav = [
  { to: '/', label: 'Start', icon: HomeIcon, end: true },
  { to: '/treningi', label: 'Treningi', icon: DumbbellIcon },
  { to: '/harmonogram', label: 'Plan', icon: CalendarIcon },
  { to: '/cele', label: 'Cele', icon: TargetIcon },
  { to: '/cialo', label: 'Ciało', icon: HeartIcon },
  { to: '/odzywianie', label: 'Dieta', icon: AppleIcon },
]

const titles: Record<string, string> = {
  '/': 'Twój dzień',
  '/treningi': 'Treningi',
  '/harmonogram': 'Harmonogram',
  '/cele': 'Cele długoterminowe',
  '/cialo': 'Parametry ciała',
  '/odzywianie': 'Odżywianie',
  '/profil': 'Profil',
}

export default function Layout() {
  const { pathname } = useLocation()
  const title = titles[pathname] ?? 'Trening Planner'

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col bg-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-brand-600">
              Trening Planner
            </p>
            <h1 className="text-lg font-extrabold leading-tight">{title}</h1>
          </div>
          <NavLink
            to="/profil"
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"
            aria-label="Profil"
          >
            <span className="text-sm font-bold">JA</span>
          </NavLink>
        </div>
      </header>

      <main className="flex-1 px-4 pb-28 pt-4">
        <Outlet />
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="grid grid-cols-6">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition ${
                  isActive ? 'text-brand-600' : 'text-slate-400'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
