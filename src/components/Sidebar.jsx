import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, Target,
  BarChart2, CalendarDays, Settings, LogOut, Scale,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/history',   icon: ClipboardList,  label: 'Weight History' },
  { to: '/goals',     icon: Target,         label: 'Goals' },
  { to: '/analytics', icon: BarChart2,      label: 'Analytics' },
  { to: '/calendar',  icon: CalendarDays,   label: 'Calendar' },
  { to: '/settings',  icon: Settings,       label: 'Settings' },
]

export default function Sidebar({ onClose }) {
  const navigate = useNavigate()
  const { profile, goal, signOut } = useApp()
  const initials = (profile.username ?? 'U').slice(0, 1).toUpperCase()
  const phase = goal?.goal_type ? (goal.goal_type.charAt(0).toUpperCase() + goal.goal_type.slice(1) + ' phase') : 'No active goal'

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <aside className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-slate-100">
        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Scale size={16} className="text-white" />
        </div>
        <span className="text-lg font-bold text-slate-900 tracking-tight">Weightly</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-green-50 text-green-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-green-600' : 'text-slate-400'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-semibold text-sm flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{profile.username}</p>
            <p className="text-xs text-slate-400 truncate">{phase}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
        >
          <LogOut size={18} className="text-slate-400" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
