import { Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { RequireAuth, RequireAdmin } from './components/RouteGuards';
import Topbar from './components/Topbar';
import Auth from './pages/Auth';
import Search from './pages/Search';
import Dashboard from './pages/Dashboard';
import Alerts from './pages/Alerts';
import Plans from './pages/Plans';
import Admin from './pages/Admin';

function Shell() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="page" style={{ paddingTop: 80, textAlign: 'center', color: 'var(--muted-light)' }}>Loading RiskGlass…</div>;
  }
  return (
    <>
      <Topbar />
      <Routes>
        <Route path="/" element={user ? <Search /> : <Auth />} />
        <Route path="/search" element={<RequireAuth><Search /></RequireAuth>} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/alerts" element={<RequireAuth><Alerts /></RequireAuth>} />
        <Route path="/plans" element={<RequireAuth><Plans /></RequireAuth>} />
        <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </AuthProvider>
  );
}
