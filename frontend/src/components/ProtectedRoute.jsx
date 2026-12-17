// Import Navigate to redirect users and useLocation to access the current URL.
import { Navigate, useLocation } from 'react-router-dom';

// Import the useAuth custom hook to check the user's authentication status.
import { useAuth } from '../context/AuthContext.jsx';

// Define and export the ProtectedRoute component.
// Accept children as the components or pages that require authentication.
export default function ProtectedRoute({ children }) {

  // Get the user's authentication status from the AuthContext.
  const { isAuthenticated } = useAuth();

  // Get the current page location so it can be saved before redirecting.
  const location = useLocation();

  // Check whether the user is authenticated.
  if (!isAuthenticated) {

    // Redirect unauthenticated users to the login page.
    // The replace property prevents the protected page from remaining in browser history.
    // The state property stores the original location for possible navigation after login.
    return <Navigate
        to="/login"
        replace
        state={{ from: location }}
    />;
  }

  // Allow authenticated users to access the requested protected page.
  return children;
}