import {Navigate, Outlet} from 'react-router-dom';
import {useAuth} from './AuthProvider.jsx';
import SessionStatus from './SessionStatus.jsx';

export default function RequireAuth() {
  const {user, status} = useAuth();

  if (status !== 'ready') {
    return <SessionStatus />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
