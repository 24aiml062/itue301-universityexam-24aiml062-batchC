import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps protected routes. Redirects unauthenticated users to /.
// Optionally restricts to specific roles (e.g. 'doctor').
export default function ProtectedRoute({ children, allowRole }) {
  const { token, role } = useAuth();

  if (!token) return <Navigate to="/" replace />;

  // Non-doctors trying to open /doctor are sent to /my-appointments
  if (allowRole && role !== allowRole) return <Navigate to="/my-appointments" replace />;

  return children;
}
