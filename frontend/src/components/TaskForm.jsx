// Import useState to manage the task form data, loading state, and error messages.
import { useState } from 'react';

// Create an empty object containing the default values for a new task.
const empty = {
    title: '',
    description: '',
    dueDate: ''
};

// Define and export the TaskForm component.
// Receive onCreate as a prop to handle creating new tasks.
export default function TaskForm({ onCreate }) {

    // Create state to store the task title, description, and due date.
    const [form, setForm] = useState(empty);

    // Create state to track whether the task is being submitted.
    const [busy, setBusy] = useState(false);

    // Create state to store task validation error messages.
    const [error, setError] = useState('');

    // Create a reusable function to update individual form fields.
    // Update the selected field whenever the user enters a new value.
    const set = (k) => (e) =>
        setForm({ ...form, [k]: e.target.value });

    // Create an asynchronous function to handle task form submission.
    const submit = async (e) => {

        // Prevent the browser from refreshing the page after form submission.
        e.preventDefault();

        // Check whether the task title is empty or contains only spaces.
        // Display an error message if the title is missing.
        if (!form.title.trim()) {
            return setError('Title is required');
        }

        // Check whether the task title exceeds the maximum allowed length of 100 characters.
        if (form.title.length > 100) {
            return setError('Title cannot exceed 100 characters');
        }

        // Clear any previous validation error messages.
        setError('');

        // Set the loading state to true while the task is being created.
        setBusy(true);

        // Call the onCreate function and pass the task information.
        // Remove unnecessary spaces from the task title.
        const ok = await onCreate({
            ...form,
            title: form.title.trim()
        });

        // Reset the loading state after the creation process finishes.
        setBusy(false);

        // Clear all form fields if the task is successfully created.
        if (ok) setForm(empty);
    };

    // Return the task creation form interface.
    return (
        // Create a form container and connect it to the submit function.
        // noValidate disables default browser validation in favor of custom validation.
        <form className="card task-form" onSubmit={submit} noValidate>

            {/* Display the heading for the task creation form. */}
            <h2>Add a task</h2>

            {/* Create the task title input field. */}
            <label>Title

                {/* Allow the user to enter a task title. */}
                {/* Update the title state whenever the input changes. */}
                <input
                    value={form.title}
                    onChange={set('title')}
                    maxLength={110}
                    aria-invalid={!!error}
                />

                {/* Display the validation error message if one exists. */}
                {error && (
                    <span className="field-error">{error}</span>
                )}
            </label>

            {/* Create the task description field. */}
            <label>Description

                {/* Allow the user to enter a task description using a textarea. */}
                {/* Display two rows of text and update the description state. */}
                <textarea
                    rows={2}
                    value={form.description}
                    onChange={set('description')}
                />
            </label>

            {/* Create the task due date field. */}
            <label>Due date

                {/* Allow the user to select a deadline using a date input. */}
                {/* Update the dueDate state whenever a date is selected. */}
                <input
                    type="date"
                    value={form.dueDate}
                    onChange={set('dueDate')}
                />
            </label>

            {/* Create the task submission button. */}
            {/* Disable the button while the task is being created. */}
            {/* Change the button text based on the loading state. */}
            <button className="btn primary" disabled={busy}>
                {busy ? 'Adding…' : 'Add task'}
            </button>

        </form>
    );
}