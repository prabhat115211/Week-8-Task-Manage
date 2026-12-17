// Import the Mongoose library to connect and interact with MongoDB.
const mongoose = require('mongoose');

// Export an asynchronous function to establish the MongoDB connection.
module.exports = async function connectDB() {
  try {
    // Connect to MongoDB using the connection URL stored in the environment variable.
    await mongoose.connect(process.env.MONGO_URI);

    // Display a success message with the connected MongoDB host and database name.
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);

  } catch (err) {
    // Display an error message if the MongoDB connection fails.
    console.error('MongoDB connection failed:', err.message);

    // Stop the application because the database connection is unsuccessful.
    process.exit(1);
  }
};