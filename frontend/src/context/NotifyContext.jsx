// Import React functions used to create and manage the notification context.
import { createContext, useCallback, useContext, useState } from 'react';

// Create a context to share the notification function across components.
// The initial value is null because no notification function is provided yet.
const NotifyContext = createContext(null);

// Create a custom hook to access the notification function.
// Other components can call useNotify() to display notifications.
export const useNotify = () => useContext(NotifyContext);

// Create the NotifyProvider component.
// It makes the notification function available to all child components.
export function NotifyProvider({ children }) {

  // Create a state variable to store all active notifications.
  // Each notification contains an id, message, and type.
  const [notes, setNotes] = useState([]);

  // Create a function to remove a notification using its unique ID.
  // filter() keeps every notification except the one being dismissed.
  // useCallback prevents the function from being recreated unnecessarily.
  const dismiss = useCallback(
      (id) => setNotes((n) => n.filter((x) => x.id !== id)),
      []
  );

  // Create a function to display a new notification.
  // It accepts a message and a type.
  // The default notification type is 'error'.
  const notify = useCallback((message, type = 'error') => {

    // Generate a unique ID for the notification.
    // Date.now() provides the current timestamp.
    // Math.random() helps reduce the chance of duplicate IDs.
    const id = Date.now() + Math.random();

    // Add the new notification to the existing notification list.
    // The spread operator (...) keeps the previous notifications.
    setNotes((n) => [...n, { id, message, type }]);

    // Automatically remove the notification after 5 seconds.
    setTimeout(() => dismiss(id), 5000);

    // Recreate notify only if the dismiss function changes.
  }, [dismiss]);

  // Return the context provider and notification display area.
  return (
      // Provide the notify function to all child components.
      <NotifyContext.Provider value={notify}>

        {/* Render the components wrapped by NotifyProvider. */}
        {children}

        {/* Container that displays all active notifications. */}
        {/* aria-live helps screen readers announce new notifications. */}
        <div className="notify-stack" aria-live="polite">

          {/* Loop through the notification list and display each notification. */}
          {notes.map((n) => (

              // Display one notification.
              // The unique ID helps React identify each notification.
              // The class name includes the notification type for styling.
              <div
                  key={n.id}
                  className={`notify ${n.type}`}

                  // Use alert for errors and status for other notification types.
                  role={n.type === 'error' ? 'alert' : 'status'}
              >

                {/* Display the notification message. */}
                <span>{n.message}</span>

                {/* Button that allows the user to close the notification manually. */}
                <button
                    onClick={() => dismiss(n.id)}
                    aria-label="Dismiss notification"
                >
                  ×
                </button>

              </div>
          ))}
        </div>

      </NotifyContext.Provider>
  );
}