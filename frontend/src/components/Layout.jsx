import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'

const navItems = [
  { to: '/admin', icon: 'dashboard', label: 'Dashboard' },
  { to: '/admin/approvals', icon: 'fact_check', label: 'Approvals' },
  { to: '/admin/leads', icon: 'group', label: 'Leads' },
  { to: '/admin/map', icon: 'map', label: 'Map View' },
  { to: '/admin/calls', icon: 'call', label: 'Call Log' },
  { to: '/admin/whatsapp', icon: 'chat', label: 'WhatsApp' },
]

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === '/admin'}
      className={({ isActive }) =>
        `flex items-center gap-3 py-3 px-6 mx-2 rounded-full transition-all cursor-pointer ${
          isActive
            ? 'bg-secondary-container text-on-secondary-container font-semibold'
            : 'text-on-surface-variant hover:bg-surface-container-high'
        }`
      }
    >
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
      <span className="font-[var(--font-body)] text-[15px]">{label}</span>
    </NavLink>
  )
}

function MobileNavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === '/admin'}
      className={({ isActive }) =>
        `flex flex-col items-center justify-center transition-transform active:scale-90 ${
          isActive
            ? 'bg-primary-container text-on-primary-container rounded-xl px-4 py-1'
            : 'text-on-surface-variant'
        }`
      }
    >
      <span className="material-symbols-outlined text-[22px]">{icon}</span>
      <span className="font-[var(--font-label)] text-[11px] font-semibold tracking-wider mt-0.5">{label}</span>
    </NavLink>
  )
}

export default function Layout() {
  const navigate = useNavigate()
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 w-full bg-surface border-b-2 border-outline-variant shadow-sm">
        <div className="flex items-center justify-between px-4 md:px-8 h-16">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[24px]">carpenter</span>
            <h1 className="font-[var(--font-headline)] text-[20px] font-semibold text-primary tracking-tight">
              WoodCraft CRM
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <NavLink
              to="/quote"
              className="hidden md:flex items-center gap-2 deep-wood-btn px-4 py-2 rounded-xl text-[13px] font-semibold tracking-wide"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              New Lead
            </NavLink>
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden">
              <span className="material-symbols-outlined text-on-secondary-container">person</span>
            </div>
            <button
              onClick={handleLogout}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
              title="Log Out"
            >
              <span className="material-symbols-outlined text-[22px]">logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col py-6 gap-1 w-64 bg-surface-container-low border-r border-outline-variant sticky top-16 h-[calc(100vh-4rem)]">
          <div className="px-6 mb-6">
            <p className="font-[var(--font-headline)] text-[11px] font-bold uppercase tracking-[0.15em] text-on-surface-variant/60">
              Main Menu
            </p>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map(item => (
              <NavItem key={item.to} {...item} />
            ))}
          </nav>
          
          <div className="mt-auto px-2">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 py-3 px-6 mx-2 w-[calc(100%-1rem)] rounded-full transition-all text-on-surface-variant hover:bg-error-container/10 hover:text-error cursor-pointer font-medium"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              <span className="font-[var(--font-body)] text-[15px]">Log Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 md:px-8 py-6 pb-28 md:pb-8">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-2 pb-1 pt-1 bg-surface border-t-2 border-outline-variant z-50 h-16 shadow-[0px_-4px_12px_rgba(62,39,35,0.08)]">
        {navItems.slice(0, 5).map(item => (
          <MobileNavItem key={item.to} {...item} />
        ))}
      </nav>
    </div>
  )
}
