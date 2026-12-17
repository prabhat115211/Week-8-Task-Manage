// Import useLocation to access information about the current route.
// Import useNavigate to navigate programmatically to another page.
import { useLocation, useNavigate } from 'react-router-dom';

// Import the reusable authentication form component.
import AuthForm from '../components/AuthForm.jsx';

// Import the custom authentication hook to access the login function.
import { useAuth } from '../context/AuthContext.jsx';


// Define and export the Login page component.
export default function Login() {

  // Get the login function from AuthContext.
  // This function sends the user's login information to the backend.
  const { login } = useAuth();

  // Create a navigation function to redirect the user to another page.
  const navigate = useNavigate();

  // Get information about the current route.
  // This helps identify which page the user originally wanted to access.
  const location = useLocation();

  // Determine where the user should go after successful login.
  // If the user was redirected from a protected page, return them there.
  // Otherwise, redirect them to the home page ('/').
  const dest = location.state?.from?.pathname || '/';

  // Display the reusable authentication form in login mode.
  return (
      <AuthForm
          // Tell AuthForm to display the login form instead of the signup form.
          mode="login"

          // Pass an asynchronous function to handle form submission.
          // The form data is received through the parameter f.
          onSubmit={async (f) => {

            // Call the login function with the submitted form information.
            // Wait for authentication to complete before continuing.
            await login(f);

            // After successful login, redirect the user to the destination page.
            // replace: true prevents the login page from remaining as the
            // previous history entry.
            navigate(dest, { replace: true });

          }}
      />
  );
}