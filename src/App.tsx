import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/useAuth'
import { WorkspaceProvider } from './workspace/WorkspaceProvider'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'

function RequireAuth() {
  const { status } = useAuth()
  if (status === 'loading') return <p>Loading…</p>
  if (status === 'signedOut') return <Navigate to="/login" replace />
  return (
    <WorkspaceProvider>
      <Outlet />
    </WorkspaceProvider>
  )
}

function PublicOnly() {
  const { status } = useAuth()
  if (status === 'loading') return <p>Loading…</p>
  if (status === 'signedIn') return <Navigate to="/" replace />
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<Login />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
