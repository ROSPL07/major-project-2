import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Scan from './pages/Scan'
import Login from './pages/Login'
import Register from './pages/Register'
import { AppProvider, useAppContext } from './store/AppContext'
import { AuthProvider, useAuthContext } from './store/AuthContext'

// Protected route component
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthContext();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function Layout() {
  const { elderlyMode } = useAppContext();
  
  return (
    <div className={`app ${elderlyMode ? 'elderly-on' : ''}`}>
      <Header />
      <main className="content">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

function AppWithProvider() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/scan" element={
          <ProtectedRoute>
            <Scan />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppWithProvider />
      </AppProvider>
    </AuthProvider>
  )
}

export default App