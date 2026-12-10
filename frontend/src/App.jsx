
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import './App.css'

import ProtectedRoute from './components/common/ProtectedRoute'
import PublicRoute from './components/common/PublicRoute'
import Register from './pages/Register'
import Login from './pages/Login'

function PlaceholderPage({ title }) {
  return (
    <div className="app">
      <h1>{title}</h1>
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
            path="/dashboard"
            element={<PlaceholderPage title="Dashboard" />}
          />
          <Route
            path="/habits"
            element={<PlaceholderPage title="My Habits" />}
          />
          <Route
            path="/steppie"
            element={<PlaceholderPage title="Steppie AI" />}
          />
          <Route
            path="/history"
            element={<PlaceholderPage title="Task History" />}
          />
          <Route
            path="/analytics"
            element={<PlaceholderPage title="Analytics" />}
          />
          <Route
            path="/settings"
            element={<PlaceholderPage title="Settings" />}
          />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
