import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AuroraBackground } from './components/aurora/AuroraBackground'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import SubjectView from './pages/SubjectView'
import AiExplainer from './pages/AiExplainer'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 relative z-10">
      <div className="loader-aurora" />
      <p className="text-aurora-muted text-sm tracking-wide">Loading your space…</p>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (!user.onboarded) return <Navigate to="/onboarding" replace />
  return children
}

function OnboardRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.onboarded) return <Navigate to="/dashboard" replace />
  return children
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to={user.onboarded ? '/dashboard' : '/onboarding'} replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <AuroraBackground />
      <div className="relative z-10 min-h-screen">
        <Routes>
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
          <Route path="/onboarding" element={<OnboardRoute><Onboarding /></OnboardRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/subject/:id" element={<PrivateRoute><SubjectView /></PrivateRoute>} />
          <Route path="/subject/:id/explainer" element={<PrivateRoute><AiExplainer /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  )
}
