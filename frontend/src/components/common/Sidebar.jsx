
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ListChecks,
  Sparkles,
  History,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  X,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

const navigationItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Habits & Schedules', path: '/habits', icon: ListChecks },
  { name: 'Steppie', path: '/steppie', icon: Sparkles },
  { name: 'History', path: '/history', icon: History },
  { name: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
]

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="auth-logo">P</div>
        <span>ProgressHub</span>

        <button
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <div className="sidebar-section-label">MENU</div>

      <nav className="sidebar-nav">
        {navigationItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={onClose}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
          onClick={onClose}
        >
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>

        <button className="sidebar-link logout-link" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
