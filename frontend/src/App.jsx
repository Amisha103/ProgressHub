
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import './App.css'

import ProtectedRoute from './components/common/ProtectedRoute'
import PublicRoute from './components/common/PublicRoute'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import MainLayout from './layouts/MainLayout'
import Habits from './pages/Habits'
import Steppie from './pages/Steppie'
import History from './pages/History'

function PlaceholderPage({ title }) {
  return (
    <div className="page-placeholder">
      <h2>{title}</h2>
      <p>We're building something great. Stay tuned!</p>
    </div>
  )
}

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
                <PlaceholderPage title="Steppie" />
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
                <PlaceholderPage title="Analytics" />
              </MainLayout>
            }
          />

          <Route
            path="/settings"
            element={
              <MainLayout>
                <PlaceholderPage title="Settings" />
              </MainLayout>
            }
          />
        </Route>
        <Route
  path="/steppie"
  element={
    <MainLayout>
      <Steppie />
    </MainLayout>
  }
/>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
