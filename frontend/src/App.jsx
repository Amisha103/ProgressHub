
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import './App.css'

import ProtectedRoute from './components/common/ProtectedRoute'
import PublicRoute from './components/common/PublicRoute'

import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import Habits from './pages/Habits'
import Steppie from './pages/Steppie'
import History from './pages/History'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

import MainLayout from './layouts/MainLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/dashboard"
            element={
              <MainLayout>
                <Dashboard />
              </MainLayout>
            }
          />

          <Route
            path="/habits"
            element={
              <MainLayout>
                <Habits />
              </MainLayout>
            }
          />

          <Route
            path="/steppie"
            element={
              <MainLayout>
                <Steppie />
              </MainLayout>
            }
          />

          <Route
            path="/history"
            element={
              <MainLayout>
                <History />
              </MainLayout>
            }
          />

          <Route
            path="/analytics"
            element={
              <MainLayout>
                <Analytics />
              </MainLayout>
            }
          />

          <Route
            path="/settings"
            element={
              <MainLayout>
                <Settings />
              </MainLayout>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
