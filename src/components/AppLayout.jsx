import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import Sidebar from './Sidebar'
import { Menu, Scale, LayoutDashboard, ClipboardList, Target, BarChart2, CalendarDays, Settings } from 'lucide-react'
import { useReminder } from '../hooks/useReminder'

const mobileNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/history',   icon: ClipboardList,  label: 'History' },
  { to: '/goals',     icon: Target,         label: 'Goals' },
  { to: '/analytics', icon: BarChart2,      label: 'Analytics' },
  { to: '/calendar',  icon: CalendarDays,   label: 'Calendar' },
  { to: '/settings',  icon: Settings,       label: 'Settings' },
]

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  useReminder()

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">

      {/* Sidebar — desktop only */}
      <div className="hidden md:flex md:w-60 md:flex-shrink-0 md:flex-col">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay (for sign out / profile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-60 h-full">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-green-600 rounded-md flex items-center justify-center">
              <Scale size={14} className="text-white" />
            </div>
            <span className="font-bold text-slate-900">Weightly</span>
          </div>
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Page content — extra bottom padding on mobile so content isn't hidden behind nav bar */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 flex">
        {mobileNavItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-green-600' : 'text-slate-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
