import { CalendarClock, LayoutDashboard, Stethoscope, Users, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const linkBase =
  'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-50'

function NavItem({
  to,
  label,
  icon,
  onClick,
}: {
  to: string
  label: string
  icon: React.ReactNode
  onClick?: () => void
}) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          linkBase,
          isActive
            ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-100'
            : 'text-slate-700 hover:text-slate-900',
        ].join(' ')
      }
    >
      <span className="text-slate-500">{icon}</span>
      <span>{label}</span>
    </NavLink>
  )
}

export function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean
  onClose: () => void
}) {
  const content = (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Stethoscope className="size-4" />
          </div>
          <div className="text-sm font-semibold text-slate-900">Navigation</div>
        </div>
        <button
          type="button"
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav className="space-y-1">
        <NavItem to="/" label="Dashboard" icon={<LayoutDashboard className="size-4" />} onClick={onClose} />
        <NavItem to="/patients" label="Patients" icon={<Users className="size-4" />} onClick={onClose} />
        <NavItem to="/doctors" label="Doctors" icon={<Stethoscope className="size-4" />} onClick={onClose} />
        <NavItem
          to="/appointments"
          label="Appointments"
          icon={<CalendarClock className="size-4" />}
          onClick={onClose}
        />
      </nav>

      <div className="mt-4 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 p-3">
        <div className="text-xs font-semibold text-slate-700">Tip</div>
        <div className="mt-1 text-xs text-slate-600">
          This is a frontend-only demo. Data is stored in your browser and seeded automatically.
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-72 flex-none lg:block">{content}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
          <div className="absolute left-4 top-4 h-[calc(100vh-2rem)] w-[min(20rem,calc(100vw-2rem))]">
            {content}
          </div>
        </div>
      ) : null}
    </>
  )
}

