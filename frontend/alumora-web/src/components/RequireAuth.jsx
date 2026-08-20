import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
