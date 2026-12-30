import { useState } from 'react'
import Buddy from '../components/common/Buddy'
import useReminders from '../hooks/useReminders'
import Sidebar from '../components/common/Sidebar'
import Header from '../components/common/Header'
import '../styles/layout.css'
function MainLayout({ children }) {
  useReminders()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const closeSidebar = () => setIsSidebarOpen(false)

  return (
    <div className="main-layout">
      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      <div className="main-content">
        <Header
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="page-content">
          {children}
        </main>
      </div>
      <Buddy />
    </div>
  )
}

export default MainLayout
