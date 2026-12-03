import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/useAuth'
import { useWorkspace } from './workspace/useWorkspace'
import { WorkspaceProvider } from './workspace/WorkspaceProvider'
import Dashboard from './pages/Dashboard'
import Inbox from './pages/Inbox'
import ForgotPassword from './pages/ForgotPassword'
import Login from './pages/Login'
import SetPassword from './pages/SetPassword'
import OrganizationAdmin from './pages/OrganizationAdmin'
import PlatformAdmin from './pages/PlatformAdmin'
import PlatformLocationDetail from './pages/PlatformLocationDetail'
import PlatformUserDetail from './pages/PlatformUserDetail'
import PlatformOrganizationDetail from './pages/PlatformOrganizationDetail'
import { FullScreenLoader } from './components/FullScreenLoader'
import AccountSettings from './pages/settings/AccountSettings'
import OrganizationSettings from './pages/settings/OrganizationSettings'

// Dev-only component catalogue; tree-shaken out of production builds.
const DesignSystemPreview = import.meta.env.DEV
  ? lazy(() => import('./pages/DesignSystemPreview'))
  : null

function RequireAuth() {
  const { status } = useAuth()
  if (status === 'loading') return <FullScreenLoader />
  if (status === 'signedOut') return <Navigate to="/login" replace />
  return (
    <WorkspaceProvider>
      <Outlet />
    </WorkspaceProvider>
  )
}

function RequireOrganizationAdmin() {
  const { status, organization } = useWorkspace()
  if (status === 'loading') return <FullScreenLoader />
  if (organization?.role !== 'ADMIN') return <Navigate to="/" replace />
  return <Outlet />
}

function RequirePlatformAdmin() {
  const { isPlatformAdmin } = useWorkspace()
  if (isPlatformAdmin === undefined) return <FullScreenLoader />
  if (!isPlatformAdmin) return <Navigate to="/" replace />
  return <Outlet />
}

function PublicOnly() {
  const { status } = useAuth()
  if (status === 'loading') return <FullScreenLoader />
  if (status === 'signedIn') return <Navigate to="/" replace />
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/set-password" element={<SetPassword />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/settings" element={<Navigate to="/settings/account" replace />} />
        <Route path="/settings/account" element={<AccountSettings />} />
        <Route element={<RequireOrganizationAdmin />}>
          <Route path="/organization" element={<OrganizationAdmin />} />
          <Route path="/settings/organization" element={<OrganizationSettings />} />
        </Route>
        <Route element={<RequirePlatformAdmin />}>
          <Route path="/platform" element={<PlatformAdmin />} />
          <Route
            path="/platform/organizations/:organizationId"
            element={<PlatformOrganizationDetail />}
          />
          <Route
            path="/platform/organizations/:organizationId/locations/:locationId"
            element={<PlatformLocationDetail />}
          />
          <Route path="/platform/users/:userId" element={<PlatformUserDetail />} />
        </Route>
      </Route>
      {DesignSystemPreview && (
        <Route
          path="/design-system"
          element={
            <Suspense fallback={<FullScreenLoader />}>
              <DesignSystemPreview />
            </Suspense>
          }
        />
      )}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
