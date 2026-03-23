import TaskCard from './TaskCard.jsx';

function TaskSkeleton() {
  return (
    <div className="task-card skeleton">
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-short" />
    </div>
  );
}

export default function TaskList({
  tasks,
  isLoading,
  error,
  onStatusChange,
  activeTaskId,
  clientName,
}) {
  if (isLoading) {
    return (
      <div className="task-list">
        {Array.from({ length: 4 }).map((_, index) => (
          <TaskSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <p className="empty-title">Tasks could not be loaded</p>
        <p className="empty-copy">{error.message}</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-title">No tasks match the current view</p>
        <p className="empty-copy">
          Adjust the filters or search above, or add a new task for {clientName}.
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          isUpdating={activeTaskId === task.id}
        />
      ))}
    </div>
  );
}
