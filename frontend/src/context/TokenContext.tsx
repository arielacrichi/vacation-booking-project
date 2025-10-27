import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode'; // Correct import for jwt-decode

// Type definition for the token payload (this structure depends on the JWT returned by the backend)
type TokenPayload = {
  id: number;
  role: string;
};

// Define the context type to be used throughout the app
type TokenContextType = {
  token: string;               // JWT token
  setToken: (token: string) => void;  // Function to set the token
  userId: number | null;       // User ID extracted from the token
  role: string | null;         // Role extracted from the token
};

// Create the context with initial default values
const TokenContext = createContext<TokenContextType>({
  token: '',
  setToken: () => { },       // Empty function placeholder
  userId: null,             // Default to null if no token
  role: null                // Default to null if no token
});

// The provider component wraps the app and shares the context value
export const TokenProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setTokenState] = useState(localStorage.getItem('token') || '');   // **State initialized with localStorage**
  const [userId, setUserId] = useState<number | null>(null);   // State to store the user ID
  const [role, setRole] = useState<string | null>(null);       // State to store the user role

  const [loading, setLoading] = useState(true); // ⬅️ new loading state

  // Whenever the token changes, try to decode it and extract the userId and role
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode<TokenPayload>(token); // Decode the JWT token

        // Directly set the userId and role from the decoded token
        setUserId(decoded.id);  // Assuming 'id' is the only field used
        setRole(decoded.role || null);  // Set the user role from the decoded token
      } catch (err) {
        console.error("❌ Error decoding token:", err);
        setUserId(null);  // Reset on error
        setRole(null);     // Reset on error
      }
    } else {
      // If there's no token, reset the userId and role
      setUserId(null);
      setRole(null);
    }
    setLoading(false); // ⬅️ Done decoding
  }, [token]);  // Only run when the token state changes

  // Function to set the token and update the state
  const setToken = (newToken: string) => {
    setTokenState(newToken);  // Update the token state
    // Optionally store the token in localStorage for persistence across reloads
    if (newToken) {
      localStorage.setItem('token', newToken);  // **Store the token in localStorage**
    } else {
      localStorage.removeItem('token');  // **Remove token if logging out**
    }
  };

  return (
    // Provide the context value to the rest of the app
    <TokenContext.Provider value={{ token, setToken, userId, role }}>
      {children}
    </TokenContext.Provider>
  );
};

// Custom hook to use the TokenContext throughout the app
export const useToken = () => useContext(TokenContext);
