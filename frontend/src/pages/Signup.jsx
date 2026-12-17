// Import useNavigate to redirect the user to another page.
import { useNavigate } from 'react-router-dom';

// Import the reusable authentication form component.
import AuthForm from '../components/AuthForm.jsx';

// Import the custom authentication hook to access the signup function.
import { useAuth } from '../context/AuthContext.jsx';


// Define and export the Signup page component.
export default function Signup() {

  // Get the signup function from AuthContext.
  // This function sends the user's registration information to the backend.
  const { signup } = useAuth();

  // Create a navigation function to move the user to another page.
  const navigate = useNavigate();

  // Display the reusable authentication form in signup mode.
  return (
      <AuthForm

          // Tell AuthForm to display the registration form.
          mode="signup"

          // Pass an asynchronous function to handle form submission.
          // The submitted form information is received through the parameter f.
          onSubmit={async (f) => {

            // Call the signup function with the submitted registration information.
            // Wait until the backend completes the registration process.
            await signup(f);

            // After successful registration, redirect the user to the home page.
            // replace: true prevents the signup page from remaining
            // as the previous history entry.
            navigate('/', { replace: true });

          }}
      />
  );
}