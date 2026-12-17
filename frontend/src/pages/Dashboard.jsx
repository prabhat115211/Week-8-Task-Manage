// Import React hooks used to manage state, run side effects, and optimize functions.
import { useCallback, useEffect, useState } from 'react';

// Import the API object that communicates with the backend server.
import { api } from '../api.js';

// Import the custom authentication hook to access the logged-in user and logout function.
import { useAuth } from '../context/AuthContext.jsx';

// Import the custom notification hook to display success and error messages.
import { useNotify } from '../context/NotifyContext.jsx';

// Import the form component used to create new tasks.
import TaskForm from '../components/TaskForm.jsx';

// Import the card component used to display individual tasks.
import TaskCard from '../components/TaskCard.jsx';

// Import the skeleton component displayed while tasks are loading.
import Skeleton from '../components/Skeleton.jsx';

// Define the Dashboard component.
export default function Dashboard() {

  // Get the logged-in user's information and logout function from AuthContext.
  const { user, logout } = useAuth();

  // Get the notification function from NotifyContext.
  const notify = useNotify();

  // Store all tasks retrieved from the backend.
  // Initially, the task list is empty.
  const [tasks, setTasks] = useState([]);

  // Track whether the application is currently loading tasks.
  // Initially true because tasks must be fetched from the server.
  const [loading, setLoading] = useState(true);

  // Store the currently selected task filter.
  // The default value 'all' displays every task.
  const [filter, setFilter] = useState('all');


  // Create a function to retrieve tasks from the backend server.
  // useCallback keeps the function reference stable unless its dependencies change.
  const load = useCallback(async () => {

    // Show the loading indicator before requesting tasks.
    setLoading(true);

    try {
      // Request the user's tasks from the backend API.
      // Store the returned tasks in the tasks state.
      setTasks(await api.getTasks());

    } catch (err) {
      // Display an error notification if the request fails.
      notify(err.message);

    } finally {
      // Stop the loading indicator whether the request succeeds or fails.
      setLoading(false);
    }

    // Recreate the load function if the notify function changes.
  }, [notify]);


  // useEffect runs the load function when the Dashboard component first loads.
  // It also runs again if the load function changes.
  useEffect(() => {
    load();
  }, [load]);


  // Create a new task using information received from TaskForm.
  const create = async (payload) => {

    try {
      // Send the new task information to the backend.
      const task = await api.createTask(payload);

      // Add the newly created task to the beginning of the existing task list.
      setTasks((t) => [task, ...t]);

      // Display a success notification.
      notify('Task added', 'success');

      // Return true to indicate that task creation succeeded.
      return true;

    } catch (err) {
      // Display an error notification if task creation fails.
      notify(err.message);

      // Return false to indicate that task creation failed.
      return false;
    }
  };


  // Update an existing task using its ID and new information.
  const save = async (id, payload) => {

    try {
      // Send the updated task information to the backend.
      const updated = await api.updateTask(id, payload);

      // Replace the old task with the updated task in the local task list.
      // map() checks every task and updates the task with the matching ID.
      setTasks((t) =>
          t.map((x) => (x._id === id ? updated : x))
      );

      // Return true when the update succeeds.
      return true;

    } catch (err) {
      // Display an error notification if the update fails.
      notify(err.message);

      // Return false when the update fails.
      return false;
    }
  };


  // Change a task's completion status.
  // If the task is completed, mark it as incomplete.
  // If it is incomplete, mark it as completed.
  // The save function sends the change to the backend.
  const toggle = (task) =>
      save(task._id, { isCompleted: !task.isCompleted });


  // Delete a task from the backend and local task list.
  const remove = async (id) => {

    try {
      // Send a delete request to the backend using the task ID.
      // Wait for the server to confirm successful deletion.
      await api.deleteTask(id);

      // Remove the deleted task from the local task list.
      // filter() keeps every task except the one with the matching ID.
      setTasks((t) => t.filter((x) => x._id !== id));

      // Display a success notification.
      notify('Task deleted', 'success');

    } catch (err) {
      // Display an error notification if deletion fails.
      notify(err.message);
    }
  };


  // Filter the task list according to the selected filter.
  // 'all' displays every task.
  // 'done' displays completed tasks.
  // 'active' displays tasks that are not completed.
  const visible = tasks.filter(
      (t) =>
          filter === 'all' ||
          (filter === 'done' ? t.isCompleted : !t.isCompleted)
  );


  // Render the Dashboard interface.
  return (
      <div className="layout">

        {/* Header section containing the application title and user information. */}
        <header className="topbar">

          {/* Display the application name. */}
          <h1>Task Manager</h1>

          <div className="row">

            {/* Display the name of the currently logged-in user. */}
            {/* Optional chaining (?) prevents an error if user is null. */}
            <span className="muted">
            Signed in as {user?.name}
          </span>

            {/* Call the logout function when the user clicks this button. */}
            <button className="btn" onClick={logout}>
              Log out
            </button>

          </div>
        </header>


        {/* Main section containing the task creation form and task list. */}
        <main className="dash">

          {/* Display the form used to create new tasks. */}
          {/* onCreate passes the create function to TaskForm. */}
          <TaskForm onCreate={create} />


          {/* Section containing the task list and filtering options. */}
          <section>

            <div className="row between">

              {/* Display the number of tasks currently visible. */}
              <h2>Your tasks ({visible.length})</h2>


              {/* Navigation buttons used to filter tasks. */}
              <div className="tabs" role="tablist">

                {/* Create three filter buttons: All, Active, and Done. */}
                {['all', 'active', 'done'].map((f) => (

                    <button
                        key={f}

                        // Identify this button as a tab for accessibility.
                        role="tab"

                        // Indicate whether this tab is currently selected.
                        aria-selected={filter === f}

                        // Apply a different CSS class to the selected tab.
                        className={filter === f ? 'tab on' : 'tab'}

                        // Update the filter state when the user clicks a tab.
                        onClick={() => setFilter(f)}
                    >

                      {/* Capitalize the first letter of the filter name. */}
                      {/* Example: 'active' becomes 'Active'. */}
                      {f[0].toUpperCase() + f.slice(1)}

                    </button>
                ))}

              </div>
            </div>


            {/* Display different content depending on the loading and task states. */}

            {
              // If tasks are loading, display the skeleton placeholder.
              loading ? (
                  <Skeleton />

                  // If loading is finished but no tasks match the filter,
                  // display an empty-state message.
              ) : visible.length === 0 ? (

                  <p className="empty card">
                    No tasks here yet.
                  </p>

                  // If tasks are available, display them as individual task cards.
              ) : (

                  <div className="grid">

                    {/* Loop through the visible tasks and create a TaskCard for each one. */}
                    {visible.map((t) => (

                        <TaskCard
                            // Use the database task ID as the unique React key.
                            key={t._id}

                            // Pass the current task information to TaskCard.
                            task={t}

                            // Pass the function used to change completion status.
                            onToggle={toggle}

                            // Pass the function used to update a task.
                            onSave={save}

                            // Pass the function used to delete a task.
                            onDelete={remove}
                        />

                    ))}

                  </div>
              )
            }

          </section>
        </main>
      </div>
  );
}