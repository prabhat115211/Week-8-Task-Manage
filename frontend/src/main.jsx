// Import React to use React functionality.
import React from 'react';

// Import createRoot to create the main React rendering root.
import { createRoot } from 'react-dom/client';

// Import BrowserRouter to enable client-side navigation
// and manage application routes using the browser URL.
import { BrowserRouter } from 'react-router-dom';

// Import the main App component containing all application routes.
import App from './App.jsx';

// Import AuthProvider to make authentication information
// available throughout the application.
import { AuthProvider } from './context/AuthContext.jsx';

// Import NotifyProvider to make the notification system
// available throughout the application.
import { NotifyProvider } from './context/NotifyContext.jsx';

// Import the CSS file containing the application's styles.
import './styles.css';


// Find the HTML element with the ID "root".
// createRoot() creates the React root where the application will be displayed.
createRoot(document.getElementById('root')).render(

    // BrowserRouter enables navigation between different pages
    // without reloading the entire browser page.
    <BrowserRouter>

        {/* NotifyProvider makes the notification function available to child components. */}
        <NotifyProvider>

            {/* AuthProvider provides login, signup, logout, and user information. */}
            <AuthProvider>

                {/* Render the main application component and its routes. */}
                <App />

            </AuthProvider>
        </NotifyProvider>
    </BrowserRouter>
);