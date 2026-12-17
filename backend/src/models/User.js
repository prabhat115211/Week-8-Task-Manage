// Import the Mongoose library to define the user schema and interact with MongoDB.
const mongoose = require('mongoose');

// Import bcryptjs to securely hash and compare user passwords.
const bcrypt = require('bcryptjs');

// Create a new Mongoose schema to define the structure of user documents.
const userSchema = new mongoose.Schema(
    {
        // Store the user's name as a string.
        // Make it required, remove extra spaces, and limit it to 60 characters.
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: 60
        },

        // Store the user's email address.
        // Make it required and unique, convert it to lowercase, and remove extra spaces.
        // Validate the email format before saving it to the database.
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },

        // Store the user's password.
        // Make it required, set a minimum length of 6 characters,
        // and prevent it from appearing in query results by default.
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 6,
            select: false
        },
    },

    // Automatically create createdAt and updatedAt timestamps for each user.
    { timestamps: true }
);

// Create a pre-save middleware to hash the user's password before saving.
userSchema.pre('save', async function (next) {

    // Skip password hashing if the password has not been modified.
    if (!this.isModified('password')) return next();

    // Hash the password using bcrypt with 10 salt rounds for security.
    this.password = await bcrypt.hash(this.password, 10);

    // Continue with the save operation after hashing the password.
    next();
});

// Create a custom method to compare the entered password with the stored hashed password.
userSchema.methods.matches = function (plain) {

    // Use bcrypt to compare the plain-text password with the hashed password.
    return bcrypt.compare(plain, this.password);
};

// Create and export the User model using the defined user schema.
module.exports = mongoose.model('User', userSchema);