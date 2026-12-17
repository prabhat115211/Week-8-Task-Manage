// Import React Router components used to manage application navigation.
// Navigate redirects users to another route.
// Route defines an individual application route.
// Routes contains all the routes of the application.
import { Navigate, Route, Routes } from 'react-router-dom';

// Import the component that protects pages from unauthorized access.
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Import the Login page component.
import Login from './pages/Login.jsx';

// Import the Signup page component.
import Signup from './pages/Signup.jsx';

// Import the Dashboard page component.
import Dashboard from './pages/Dashboard.jsx';

// Import the custom authentication hook to check the user's login status.
import { useAuth } from './context/AuthContext.jsx';


// Define and export the main App component.
export default function App() {

    // Get the authentication status from AuthContext.
    // isAuthenticated is true when the user has a valid login token.
    const { isAuthenticated } = useAuth();

    // Return all application routes.
    return (

        // Routes contains the different pages available in the application.
        <Routes>

            {/* Login page route. */}
            <Route
                path="/login"

                // If the user is already authenticated, redirect them to the Dashboard.
                // Otherwise, display the Login page.
                element={
                    isAuthenticated
                        ? <Navigate to="/" replace />
                        : <Login />
                }
            />


            {/* Signup page route. */}
            <Route
                path="/signup"

                // If the user is already authenticated, redirect them to the Dashboard.
                // Otherwise, display the Signup page.
                element={
                    isAuthenticated
                        ? <Navigate to="/" replace />
                        : <Signup />
                }
            />


            {/* Dashboard route. */}
            <Route
                path="/"

                // Protect the Dashboard using ProtectedRoute.
                // Only authenticated users are allowed to access this page.
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />


            {/* Catch-all route for URLs that do not match any defined route. */}
            <Route
                path="*"

                // Redirect users to the home page when they visit an unknown URL.
                // replace prevents the invalid URL from remaining in browser history.
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}