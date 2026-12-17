// Import Express to create authentication routes.
const express = require('express');

// Import jsonwebtoken to generate authentication tokens.
const jwt = require('jsonwebtoken');

// Import the User model to create and retrieve user records from MongoDB.
const User = require('../models/User');

// Import authentication middleware to protect routes that require login.
const protect = require('../middleware/auth');

// Create a new Express router to manage authentication endpoints.
const router = express.Router();

// Create a function to generate a JWT token for an authenticated user.
// Include the user's ID and set the token expiration time using an environment variable.
const sign = (user) =>
    jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

// Create a function to return only public user information.
// Exclude sensitive information such as the user's password.
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email
});

// Define a POST route for user registration.
router.post('/signup', async (req, res, next) => {
  try {
    // Extract the user's name, email, and password from the request body.
    const { name, email, password } = req.body;

    // Check whether all required registration fields are provided.
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      });
    }

    // Create a new user in the database with the provided information.
    // The User model automatically hashes the password before saving.
    const user = await User.create({ name, email, password });

    // Return a success response with a JWT token and public user information.
    res.status(201).json({
      token: sign(user),
      user: publicUser(user)
    });

  } catch (err) {
    // Pass any registration errors to the centralized error-handling middleware.
    next(err);
  }
});

// Define a POST route for user login.
router.post('/login', async (req, res, next) => {
  try {
    // Extract the user's email and password from the request body.
    const { email, password } = req.body;

    // Check whether both email and password are provided.
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    // Find the user by email after converting the email address to lowercase.
    // Explicitly include the password field because it is hidden by default.
    const user = await User.findOne({
      email: String(email).toLowerCase()
    }).select('+password');

    // Check whether the user exists and whether the entered password matches.
    if (!user || !(await user.matches(password))) {

      // Return a 401 Unauthorized response if the login credentials are incorrect.
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Generate a JWT token and return the authenticated user's public information.
    res.json({
      token: sign(user),
      user: publicUser(user)
    });

  } catch (err) {
    // Pass any login errors to the centralized error-handling middleware.
    next(err);
  }
});

// Define a GET route to retrieve the currently authenticated user's information.
// The protect middleware verifies the JWT token before allowing access.
router.get('/me', protect, (req, res) =>
    // Return the authenticated user's public information.
    res.json({ user: publicUser(req.user) })
);

// Export the router so it can be used in the main Express application.
module.exports = router;