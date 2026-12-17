// Load environment variables from the .env file into process.env.
require('dotenv').config();

// Import Express to create and configure the backend application.
const express = require('express');

// Import CORS to allow communication between the frontend and backend.
const cors = require('cors');

// Import the database connection function.
const connectDB = require('./src/config/db');

// Import authentication routes for user registration and login.
const authRoutes = require('./src/routes/auth');

// Import task routes for creating, retrieving, updating, and deleting tasks.
const taskRoutes = require('./src/routes/tasks');

// Import middleware to handle routes that do not exist and application errors.
const { notFound, errorHandler } = require('./src/middleware/error');

// Check whether the JWT secret key is configured in the environment variables.
if (!process.env.JWT_SECRET) {

  // Display an error message if the JWT secret key is missing.
  console.error('JWT_SECRET is missing. Copy .env.example to .env and set it.');

  // Stop the application because the JWT secret key is required for authentication.
  process.exit(1);
}

// Create an instance of the Express application.
const app = express();

// Configure CORS to allow requests from the frontend application.
// Use the CLIENT_ORIGIN environment variable or the default Vite development URL.
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
}));

// Enable JSON middleware to parse incoming JSON request bodies.
app.use(express.json());

// Define a health-check route to verify whether the API is running.
app.get('/api/health', (req, res) =>
    // Return a JSON response indicating that the API is working.
    res.json({ status: 'ok' })
);

// Register authentication routes under the /api/auth endpoint.
app.use('/api/auth', authRoutes);

// Register task management routes under the /api/tasks endpoint.
app.use('/api/tasks', taskRoutes);

// Register middleware to handle requests to undefined routes.
app.use(notFound);

// Register centralized error-handling middleware for application errors.
app.use(errorHandler);

// Set the server port using the environment variable or default to port 5001.
const PORT = process.env.PORT || 5001;

// Connect to MongoDB before starting the Express server.
connectDB().then(() => {

  // Start the server and display its address in the console.
  app.listen(PORT, () =>
      console.log(`API running on http://localhost:${PORT}`)
  );
});