import { useToken } from '../context/TokenContext';

const LogoutButton = () => {
  const { setToken } = useToken();

  const handleLogout = () => {
    setToken('');             // Clear token from context
    localStorage.removeItem('token'); // Optional: Clear from storage if you're using it
  };

  return (
    <button onClick={handleLogout}>
      Logout
    </button>
  );
};

export default LogoutButton;