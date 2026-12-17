// Define and export the Skeleton component.
// Set the default number of loading placeholders to 6.
export default function Skeleton({ count = 6 }) {

  // Return the skeleton loading interface while tasks are being fetched.
  return (
      // Create a grid container to display the loading placeholders.
      // aria-busy indicates that the content is currently loading.
      // aria-label provides an accessible description for screen readers.
      <div className="grid" aria-busy="true" aria-label="Loading tasks">

        {/* Generate multiple skeleton loading cards based on the count value. */}
        {Array.from({ length: count }).map((_, i) => (

            // Create an individual loading card.
            // Use the array index as a unique key for each placeholder.
            <div key={i} className="card task skeleton">

              {/* Display a placeholder line representing the task title. */}
              <div className="sk line w60" />

              {/* Display a placeholder line representing the task description. */}
              <div className="sk line" />

              {/* Display a shorter placeholder line for additional task information. */}
              <div className="sk line w40" />

              {/* Display a placeholder representing a task action button. */}
              <div className="sk btn-sk" />

            </div>
        ))}
      </div>
  );
}