// Import the jsonwebtoken library to verify authentication tokens.
const jwt = require('jsonwebtoken');

// Import the User model to retrieve user information from MongoDB.
const User = require('../models/User');

// Export an asynchronous middleware function to protect routes from unauthorized access.
module.exports = async function protect(req, res, next) {
  try {
    // Get the Authorization header from the incoming request.
    const header = req.headers.authorization || '';

    // Split the header into the authentication scheme and the token.
    const [scheme, token] = header.split(' ');

    // Check whether the Bearer authentication scheme and token are provided.
    if (scheme !== 'Bearer' || !token) {
      // Return a 401 Unauthorized response if authentication details are missing.
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Verify the JWT token using the secret key stored in the environment variable.
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user in the database using the user ID stored in the token.
    const user = await User.findById(payload.id);

    // Check whether the user still exists in the database.
    if (!user) {
      // Return a 401 Unauthorized response if the user does not exist.
      return res.status(401).json({ message: 'User no longer exists' });
    }

    // Attach the authenticated user's information to the request object.
    req.user = user;

    // Pass control to the next middleware or route handler.
    next();

  } catch (err) {
    // Check whether the JWT token has expired and set the appropriate error message.
    const message = err.name === 'TokenExpiredError'
        ? 'Session expired, please log in again'
        : 'Invalid token';

    // Return a 401 Unauthorized response with the authentication error message.
    res.status(401).json({ message });
  }
};