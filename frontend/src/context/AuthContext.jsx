// Import React functions to create and manage authentication context and state.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

// Import the API functions and authentication token management functions.
import { api, setToken, setUnauthorizedHandler } from '../api.js';

// Import the useNotify custom hook to display notification messages.
import { useNotify } from './NotifyContext.jsx';

// Create an authentication context to share user authentication information across components.
const AuthContext = createContext(null);

// Create and export a custom hook to access authentication context values.
export const useAuth = () => useContext(AuthContext);

// Define and export the AuthProvider component.
// Use children to provide authentication information to all nested components.
export function AuthProvider({ children }) {

  // Initialize the notification function from the NotifyContext.
  const notify = useNotify();

  // Create state to store the currently authenticated user's information.
  const [user, setUser] = useState(null);

  // Create state to store the JWT authentication token.
  // Keep the token in memory only and never save it in localStorage.
  const [token, setTokenState] = useState(null);

  // Create a function to update the authentication information after login or signup.
  const start = (data) => {

    // Set the authentication token in the API configuration.
    setToken(data.token);

    // Update the token state in the authentication context.
    setTokenState(data.token);

    // Store the authenticated user's information in the user state.
    setUser(data.user);
  };

  // Create an asynchronous function to log in an existing user.
  // Send the login credentials to the API and update authentication information.
  const login = async (creds) =>
      start(await api.login(creds));

  // Create an asynchronous function to register a new user.
  // Send the registration information to the API and update authentication information.
  const signup = async (info) =>
      start(await api.signup(info));

  // Create a logout function using useCallback to maintain a stable function reference.
  const logout = useCallback(() => {

    // Remove the authentication token from the API configuration.
    setToken(null);

    // Clear the token from the authentication state.
    setTokenState(null);

    // Remove the authenticated user's information.
    setUser(null);

  }, []);

  // Use useEffect to register a handler for unauthorized API responses.
  useEffect(() => {

    // Set the handler to run when the API reports an unauthorized request.
    setUnauthorizedHandler(() => {

      // Log out the user and clear authentication information.
      logout();

      // Display an error notification asking the user to log in again.
      notify('Your session expired. Please log in again.', 'error');
    });

    // Re-register the handler when logout or notify changes.
  }, [logout, notify]);

  // Use useMemo to create and optimize the authentication context value.
  // Recalculate the value when the user, token, or logout function changes.
  const value = useMemo(
      () => ({
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        signup,
        logout
      }),
      [user, token, logout]
  );

  // Provide authentication information and functions to all child components.
  return (
      <AuthContext.Provider value={value}>
        {children}
      </AuthContext.Provider>
  );
}