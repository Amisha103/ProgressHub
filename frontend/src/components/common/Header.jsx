
import { Menu, Sun, Moon } from 'lucide-react'
import { useLocation } from 'react-router-dom'

import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/habits': 'My Habits',
  '/steppie': 'Steppie',
  '/history': 'Task History',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
}

function Header({ onMenuClick }) {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()

  const pageTitle = pageTitles[location.pathname] || 'ProgressHub'

  const userInitial = user?.name?.charAt(0)?.toUpperCase() || 'U'

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <h1>{pageTitle}</h1>
      </div>

      <div className="header-actions">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title="Toggle theme"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <div className="header-user">
          <div className="user-avatar">{userInitial}</div>

          <div className="user-info">
            <span className="user-name">{user?.name || 'User'}</span>
            <span className="user-email">{user?.email || ''}</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
