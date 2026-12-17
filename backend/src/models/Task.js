// Import the Mongoose library to define the task schema and interact with MongoDB.
const mongoose = require('mongoose');

// Create a new Mongoose schema to define the structure of task documents.
const taskSchema = new mongoose.Schema(
    {
        // Store the ID of the user who owns the task.
        // Reference the User model, require this field, and create an index for faster queries.
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        // Store the task title as a string.
        // Make it required, remove extra spaces, and limit it to 100 characters.
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            maxlength: [100, 'Title cannot exceed 100 characters']
        },

        // Store the task description as a string.
        // Remove extra spaces, use an empty string by default, and limit it to 500 characters.
        description: {
            type: String,
            trim: true,
            default: '',
            maxlength: [500, 'Description cannot exceed 500 characters']
        },

        // Store the task completion status as a Boolean value.
        // Set the default value to false when a new task is created.
        isCompleted: {
            type: Boolean,
            default: false
        },

        // Store the task deadline as a date.
        // Set the default value to null if no due date is provided.
        dueDate: {
            type: Date,
            default: null
        },
    },

    // Automatically create createdAt and updatedAt timestamps for each task.
    { timestamps: true }
);

// Create and export the Task model using the defined task schema.
module.exports = mongoose.model('Task', taskSchema);
