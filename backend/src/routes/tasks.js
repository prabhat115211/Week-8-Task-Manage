// Import Express to create and manage task-related routes.
const express = require('express');

// Import the Task model to perform database operations on tasks.
const Task = require('../models/Task');

// Import authentication middleware to verify the user's JWT token.
const protect = require('../middleware/auth');

// Create a new Express router for task management.
const router = express.Router();

// Apply authentication middleware to all routes in this router.
// Only authenticated users can access task management operations.
router.use(protect);

// Create a helper function to select permitted fields from the request body.
const pick = (body) => {
  // Create an empty object to store the selected task fields.
  const out = {};

  // Loop through the allowed task fields.
  for (const k of ['title', 'description', 'isCompleted', 'dueDate']) {

    // Copy a field only if it is provided in the request.
    // Convert an empty dueDate value into null.
    if (body[k] !== undefined) {
      out[k] = body[k] === '' && k === 'dueDate' ? null : body[k];
    }
  }

  // Return the filtered task data.
  return out;
};

// Define a POST route to create a new task.
router.post('/', async (req, res, next) => {
  try {
    // Create a new task using the selected request fields.
    // Associate the task with the currently authenticated user.
    const task = await Task.create({
      ...pick(req.body),
      user: req.user._id
    });

    // Return the newly created task with a 201 Created status.
    res.status(201).json(task);

  } catch (err) {
    // Pass any errors to the centralized error-handling middleware.
    next(err);
  }
});

// Define a GET route to retrieve all tasks belonging to the logged-in user.
router.get('/', async (req, res, next) => {
  try {
    // Create a filter to retrieve only the current user's tasks.
    const filter = { user: req.user._id };

    // Filter tasks to show only completed tasks when requested.
    if (req.query.completed === 'true') filter.isCompleted = true;

    // Filter tasks to show only incomplete tasks when requested.
    if (req.query.completed === 'false') filter.isCompleted = false;

    // Retrieve matching tasks and sort them by creation date, newest first.
    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    // Return the list of tasks as a JSON response.
    res.json(tasks);

  } catch (err) {
    // Pass any errors to the centralized error-handling middleware.
    next(err);
  }
});

// Define a GET route to retrieve a specific task using its ID.
router.get('/:id', async (req, res, next) => {
  try {
    // Find the task using its ID and the authenticated user's ID.
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    // Return a 404 response if the task does not exist or does not belong to the user.
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Return the requested task as a JSON response.
    res.json(task);

  } catch (err) {
    // Pass any errors to the centralized error-handling middleware.
    next(err);
  }
});

// Create a reusable asynchronous function to update an existing task.
const update = async (req, res, next) => {
  try {
    // Find the task using its ID and authenticated user's ID.
    // Update only the permitted fields from the request body.
    // Return the updated task and run schema validation.
    const task = await Task.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user._id
        },
        pick(req.body),
        {
          new: true,
          runValidators: true
        }
    );

    // Return a 404 response if the task is not found.
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Return the updated task as a JSON response.
    res.json(task);

  } catch (err) {
    // Pass any errors to the centralized error-handling middleware.
    next(err);
  }
};

// Define a PUT route to update an existing task.
router.put('/:id', update);

// Define a PATCH route to partially update an existing task.
router.patch('/:id', update);

// Define a DELETE route to remove a specific task.
router.delete('/:id', async (req, res, next) => {
  try {
    // Find and delete the task using its ID and authenticated user's ID.
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    // Return a 404 response if the task does not exist.
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Return a success message and the ID of the deleted task.
    res.json({
      message: 'Task deleted',
      id: task._id
    });

  } catch (err) {
    // Pass any errors to the centralized error-handling middleware.
    next(err);
  }
});

// Export the router so it can be used in the main Express application.
module.exports = router;