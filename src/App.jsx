import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout'
import { AuthProvider, useAuth } from './AuthContext'
import Dashboard from './pages/Dashboard'
import DesignSystem from './pages/DesignSystem'
import PlaceholderPage from './pages/PlaceholderPage'
import Transactions from "./pages/Transactions";
import Prediction from './pages/Prediction'
import Analytics from './pages/Analytics'
import Budgets from './pages/Budgets'
import Goals from './pages/Goals'
import Help from './pages/Help'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Logout from './pages/Logout'

function RequireAuth() {
  const { session, ready } = useAuth()
  const location = useLocation()
  if (!ready) {
    return <main className="grid min-h-screen place-items-center text-small text-muted">Checking your session…</main>
  }
  return session
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location }} />
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/logout" element={<Logout />} />
        <Route element={<RequireAuth />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="prediction" element={<Prediction />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="budgets" element={<Budgets />} />
            <Route path="goals" element={<Goals />} />
            <Route path="help" element={<Help />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="design-system" element={<DesignSystem />} />
            <Route path="*" element={<PlaceholderPage title="Page not found" hint="Check the address or pick a section from the sidebar." />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  )
}
