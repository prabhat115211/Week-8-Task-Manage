// Import useState to manage form data, loading state, and validation errors.
import { useState } from 'react';

// Import Link from React Router to navigate between login and signup pages.
import { Link } from 'react-router-dom';

// Import the useNotify custom hook to display notification messages.
import { useNotify } from '../context/NotifyContext.jsx';

// Define and export the AuthForm component.
// Accept mode to identify login or signup and onSubmit to handle form submission.
export default function AuthForm({ mode, onSubmit }) {

  // Initialize the notification function from the NotifyContext.
  const notify = useNotify();

  // Check whether the current form is used for user registration.
  const isSignup = mode === 'signup';

  // Create state to store the user's name, email, and password.
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  // Create state to track whether the form is being submitted.
  const [busy, setBusy] = useState(false);

  // Create state to store validation error messages for each field.
  const [errors, setErrors] = useState({});

  // Create a reusable function to update individual form fields.
  // Use the field name and entered value to update the form state.
  const set = (k) => (e) =>
      setForm({ ...form, [k]: e.target.value });

  // Create a function to validate the form before submission.
  const validate = () => {

    // Create an empty object to store validation errors.
    const e = {};

    // Check whether the name field is empty during signup.
    if (isSignup && !form.name.trim()) {
      e.name = 'Name is required';
    }

    // Check whether the email address follows a valid email format.
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      e.email = 'Enter a valid email address';
    }

    // Check whether the password contains at least six characters.
    if (form.password.length < 6) {
      e.password = 'Password must be at least 6 characters';
    }

    // Update the state with the validation errors.
    setErrors(e);

    // Return true if there are no validation errors.
    return Object.keys(e).length === 0;
  };

  // Create an asynchronous function to handle form submission.
  const submit = async (e) => {

    // Prevent the browser from refreshing the page when the form is submitted.
    e.preventDefault();

    // Validate the form and stop submission if errors are found.
    if (!validate()) return;

    // Set the loading state to true while processing the request.
    setBusy(true);

    try {
      // Call the onSubmit function and pass the form data to the parent component.
      await onSubmit(form);

    } catch (err) {
      // Display an error notification if the submission fails.
      notify(err.message);

    } finally {
      // Reset the loading state after the submission process finishes.
      setBusy(false);
    }
  };

  // Return the authentication form interface.
  return (
      // Main container for the authentication page.
      <main className="auth-page">

        {/* Create the authentication form and connect it to the submit function. */}
        {/* noValidate disables the browser's default validation because custom validation is used. */}
        <form className="card auth-card" onSubmit={submit} noValidate>

          {/* Display a heading based on whether the user is signing up or logging in. */}
          <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>

          {/* Display a short description based on the authentication mode. */}
          <p className="muted">
            {isSignup
                ? 'Sign up to start managing tasks.'
                : 'Log in to see your tasks.'}
          </p>

          {/* Display the name field only when the user is creating a new account. */}
          {isSignup && (
              <label>Name

                {/* Input field for entering the user's name. */}
                {/* Update the name state whenever the user types. */}
                <input
                    value={form.name}
                    onChange={set('name')}
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                />

                {/* Display the name validation error if one exists. */}
                {errors.name && (
                    <span className="field-error">{errors.name}</span>
                )}
              </label>
          )}

          {/* Create the email input field. */}
          <label>Email

            {/* Accept the user's email address and update the email state. */}
            <input
                type="email"
                value={form.email}
                onChange={set('email')}
                autoComplete="email"
                aria-invalid={!!errors.email}
            />

            {/* Display the email validation error if one exists. */}
            {errors.email && (
                <span className="field-error">{errors.email}</span>
            )}
          </label>

          {/* Create the password input field. */}
          <label>Password

            {/* Accept the user's password and hide the entered characters. */}
            <input
                type="password"
                value={form.password}
                onChange={set('password')}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                aria-invalid={!!errors.password}
            />

            {/* Display the password validation error if one exists. */}
            {errors.password && (
                <span className="field-error">{errors.password}</span>
            )}
          </label>

          {/* Create the form submission button. */}
          {/* Disable the button while processing the request. */}
          {/* Change the button text based on loading state and authentication mode. */}
          <button className="btn primary" disabled={busy}>
            {busy
                ? 'Please wait…'
                : isSignup
                    ? 'Sign up'
                    : 'Log in'}
          </button>

          {/* Display a navigation link to switch between signup and login pages. */}
          <p className="muted center">
            {isSignup ? (
                <>
                  {/* Show the login link for users who already have an account. */}
                  Already registered? <Link to="/login">Log in</Link>
                </>
            ) : (
                <>
                  {/* Show the signup link for users who need a new account. */}
                  New here? <Link to="/signup">Create an account</Link>
                </>
            )}
          </p>

        </form>
      </main>
  );
}