import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Not logged in -> /login (remembers where the person was going).
// Admin accounts are sent to /admin: user pages (chat/history/profile) are for USER accounts.
export function UserRoute() {
  const { isAuthenticated, isAdmin } = useAuth(); const loc = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <Outlet />;
}

// Admin only. A normal user is redirected to their dashboard (backend also answers 403 on every admin endpoint).
export function AdminRoute() {
  const { isAuthenticated, isAdmin } = useAuth(); const loc = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

// Login/Register are for guests: a logged-in person goes straight to their home.
export function GuestRoute() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (isAuthenticated) return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}
