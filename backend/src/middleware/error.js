// Export a middleware function to handle requests to routes that do not exist.
exports.notFound = (req, res) =>
    // Return a 404 Not Found response with the requested HTTP method and URL.
    res.status(404).json({
      message: `Route not found: ${req.method} ${req.originalUrl}`
    });

// Export a centralized error-handling middleware for the application.
exports.errorHandler = (err, req, res, next) => {

  // Check whether the error is caused by Mongoose schema validation.
  if (err.name === 'ValidationError') {

    // Collect all validation error messages and combine them into one message.
    const message = Object.values(err.errors)
        .map((e) => e.message)
        .join('. ');

    // Return a 400 Bad Request response with the validation error details.
    return res.status(400).json({ message });
  }

  // Check whether the provided ID has an invalid MongoDB format.
  if (err.name === 'CastError') {
    // Return a 400 Bad Request response for an invalid ID.
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  // Check whether a duplicate value violates a unique database constraint.
  if (err.code === 11000) {
    // Return a 409 Conflict response if the email is already registered.
    return res.status(409).json({
      message: 'That email is already registered'
    });
  }

  // Display unexpected errors in the server console for debugging.
  console.error(err);

  // Return a 500 Internal Server Error response for other errors.
  res.status(500).json({ message: 'Internal server error' });
};