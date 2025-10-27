import { Navigate } from 'react-router-dom';
import { useToken } from '../context/TokenContext';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {

  const { token, role } = useToken();

  if (!token) {
    console.error('unauthorized login please')
    return <Navigate to="/login" replace />;
  }
  if (role === 'admin') {
    return <Navigate to="/admin/homepage" replace />;
  }
  return children;
}

export default ProtectedRoute;