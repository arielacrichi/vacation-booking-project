import { Navigate } from 'react-router-dom';
import { useToken } from '../context/TokenContext';

const AdminProtectedRoute = ({ children }: { children: React.ReactNode }) => {

  const { token, role } = useToken();

  if (!token) {
    console.error('unauthorized access!')
    return <Navigate to="/login" replace />;
  }
  if (role === null) return <div>Loading...</div>; // Still waiting for role to be decoded
  if (role !== 'admin') return <Navigate to="/login" replace />;
  return children;
}

export default AdminProtectedRoute;