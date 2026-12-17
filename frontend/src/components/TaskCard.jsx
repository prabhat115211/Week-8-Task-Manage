// Import useState to manage the editing form and loading state.
import { useState } from 'react';

// Create a helper function to convert a date into YYYY-MM-DD format.
// Return an empty string if no due date is provided.
const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Create a helper function to format a date for display.
// Show the year, abbreviated month, and day.
// Display 'No due date' if no date is provided.
const show = (d) => (d
        ? new Date(d).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        })
        : 'No due date'
);

// Define and export the TaskCard component.
// Receive task information and functions for toggling, saving, and deleting tasks.
export default function TaskCard({ task, onToggle, onSave, onDelete }) {

    // Create state to determine whether the task is being edited.
    const [editing, setEditing] = useState(false);

    // Create state to track whether a task operation is in progress.
    const [busy, setBusy] = useState(false);

    // Store the current task information in the editing form.
    // Convert the due date into a format suitable for the date input.
    const [form, setForm] = useState({
        title: task.title,
        description: task.description,
        dueDate: toInput(task.dueDate)
    });

    // Create a reusable function to update individual form fields.
    const set = (k) => (e) =>
        setForm({ ...form, [k]: e.target.value });

    // Create a reusable asynchronous function to handle task operations.
    // Set the loading state before and after executing the function.
    const wrap = async (fn) => {
        setBusy(true);
        const r = await fn();
        setBusy(false);
        return r;
    };

    // Create an asynchronous function to save edited task information.
    const save = async (e) => {

        // Prevent the browser from refreshing the page after form submission.
        e.preventDefault();

        // Check whether the task title contains valid text.
        // Stop saving if the title is empty.
        if (!form.title.trim()) return;

        // Call the onSave function with the task ID and updated information.
        // Close the editing form if the save operation succeeds.
        if (await wrap(() =>
            onSave(task._id, {
                ...form,
                title: form.title.trim()
            })
        )) {
            setEditing(false);
        }
    };

    // Check whether the task is overdue.
    // A task is overdue if it has a due date, is incomplete, and its deadline has passed.
    const overdue = task.dueDate &&
        !task.isCompleted &&
        new Date(task.dueDate) < new Date(new Date().toDateString());

    // Check whether the user is currently editing the task.
    if (editing) {
        // Display the task editing form.
        return (
            <form className="card task" onSubmit={save}>

                {/* Input field for editing the task title. */}
                <input
                    aria-label="Title"
                    value={form.title}
                    onChange={set('title')}
                    maxLength={100}
                />

                {/* Text area for editing the task description. */}
                <textarea
                    aria-label="Description"
                    rows={2}
                    value={form.description}
                    onChange={set('description')}
                />

                {/* Date input field for changing the task deadline. */}
                <input
                    aria-label="Due date"
                    type="date"
                    value={form.dueDate}
                    onChange={set('dueDate')}
                />

                {/* Display Save and Cancel buttons in a row. */}
                <div className="row">

                    {/* Submit the form to save the updated task information. */}
                    {/* Disable the button while the save operation is running. */}
                    <button className="btn primary" disabled={busy}>
                        Save
                    </button>

                    {/* Close the editing form without saving changes. */}
                    <button
                        type="button"
                        className="btn"
                        onClick={() => setEditing(false)}
                    >
                        Cancel
                    </button>

                </div>
            </form>
        );
    }

    // Display the task card when it is not being edited.
    return (
        // Create an article element to display the task information.
        // Add the done CSS class when the task is completed.
        <article className={`card task ${task.isCompleted ? 'done' : ''}`}>

            {/* Create a checkbox and title section for the task. */}
            <label className="check">

                {/* Display a checkbox to update the task completion status. */}
                {/* Disable it while another task operation is running. */}
                <input
                    type="checkbox"
                    checked={task.isCompleted}
                    disabled={busy}
                    onChange={() => wrap(() => onToggle(task))}
                />

                {/* Display the task title. */}
                <h3>{task.title}</h3>
            </label>

            {/* Display the task description. */}
            {/* Show 'No description' if the description is empty. */}
            <p className="desc">
                {task.description || (
                    <em className="muted">No description</em>
                )}
            </p>

            {/* Display the task deadline and indicate whether it is overdue. */}
            <p className={`due ${overdue ? 'overdue' : ''}`}>
                Due: {show(task.dueDate)}
                {overdue ? ' (overdue)' : ''}
            </p>

            {/* Display task action buttons. */}
            <div className="row">

                {/* Open the editing form when the Edit button is clicked. */}
                <button
                    className="btn"
                    onClick={() => setEditing(true)}
                >
                    Edit
                </button>

                {/* Delete the task when the Delete button is clicked. */}
                {/* Disable the button while an operation is running. */}
                <button
                    className="btn danger"
                    disabled={busy}
                    onClick={() => wrap(() => onDelete(task._id))}
                >
                    {busy ? 'Working…' : 'Delete'}
                </button>

            </div>
        </article>
    );
}